// Orders (spec .kiro/specs/booking-chat/, leaderboard-escrow; Keputusan Final
// v1.1 governs): booking locks the deal, the Scope gate (both parties approve
// before the deposit), deadlines, the deposit, work steps and cancellation.
// Pure functions first: each takes an order and returns { ok, order, error }
// (a refused call returns the same order). Storage wrappers sit below them.
// Money (§2.1): buyer_price (deal price + platform fee) and seller_payout (the
// deal price; the tukang pays 0%) are computed ONCE here at booking and never
// recomputed. Escrow is a SIMULATION.
import { ORDER, WORK_CLASS } from "./config.js";
import { ORDER_VERSION } from "./order-version.js";
import { byId, TUKANG } from "../data/tukang.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { jobById } from "../data/catalog.js";
import { classOfHours } from "./work-class/index.js";
import { ahspTierOf, getPost } from "./posting.js";
import { makeBooking, isoDay, getBookings, getBooking, saveBooking } from "./booking.js";
import { jobDays, lockedOn } from "./matching/calendar.js";
import { wageBands } from "./pricing/wages.js";
import { transportOf } from "./pricing/transport.js";
import { distanceKm, placeOf } from "./matching/geo.js";
import { trafficLight } from "./pricing/traffic.js";
import { buildScope, quizPassed } from "./scope.js";
import {
  newEscrow, transition, path, statusOfState, depositFor, depositBaseOf, feeFor, applyMove, applyMoves, cancelSplit,
  depositPaid, stagePlan, newStages, splitEven, markFunded, fundStage, startStage, submitStageProof, confirmStage,
  autoReleaseStages, sweepNegotiations, openNegotiation, agreeNegotiation, stageOf, lastStageNo, isLast, isSettled,
  DONE_STATES, ENDED_STATES,
} from "./escrow/index.js";
import { propose, approve as approveCo, fund as fundCo, reject as rejectCo, endPause } from "./change-order.js";
import { addSystem } from "./chat.js";
import { getSession, accountIdNow } from "./auth.js";
import { PLACES } from "../data/places.js";
import { checklistForTrade } from "../data/checklists.js";
import {
  startWork, submitCompletion, confirmCompletion, autoRelease, releaseRetention, raiseDispute, tradeOfSkill, warrantyFor,
  updatePayout, resolveDispute,
} from "./completion.js";
import { reveal, reviewTukang, reviewOwner } from "./review.js";
import { notify } from "./notify.js";
import { submitMaterials, decideMaterials, sweepMaterials, materialsOf } from "./materials.js";
import { ladderOf, isBarred, strikesFor, workerStanding } from "./strikes.js";
import { get as storeGet } from "./store.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

// v8: the per-person money model (Keputusan Final v1.1). Orders stored by an
// earlier build (v7) are not read as orders any more (demo data only).
export { ORDER_VERSION };
export { isOrder } from "./order-version.js";
import { isOrder } from "./order-version.js";

// Apply a transition result to the order (status follows the escrow state).
const moved = (order, res) => (res.ok ? done({ ...order, escrow: res.escrow, status: statusOfState(res.escrow.state) }) : fail(order, res.error));

// ---- The deal (frozen at booking) -----------------------------------------

// The team, one record per person (F-03: everyone is paid to their own
// sub-escrow). wage = the person's whole wage for the job; dayWage per day;
// transport = the person's transport for the job: the D-07 rate per working
// day (from the tukang's distance; the kenek travels with the team) x days.
// From the AHSP estimate: daily = days x the market day wage per role (the
// supervision part, if any, goes to the lead); borongan = the AHSP labour
// cost per role. A direct booking: one tukang at the day rate.
const teamOf = ({ x, pay, tukang, rate, days, perDay = 0 }) => {
  if (!x) return { persons: [{ id: "tk1", role: "tukang", ref: tukang.id, wage: whole(rate * days), dayWage: whole(rate), transport: whole(perDay) * Math.max(1, days) }], days };
  const nT = Math.max(1, x.team.tukang);
  const nK = Math.max(0, x.team.kenek);
  const d = Math.max(1, x.team.days);
  const kw = whole(x.wages?.kenek?.mid);
  let tSide;
  let kSide;
  if (pay === "borongan") {
    const role = (r) => whole(x.roles.find((z) => z.role === r)?.cost?.mid);
    tSide = role("tukang") + role("head") + role("foreman");
    kSide = nK ? role("kenek") : 0;
    if (!nK) tSide += role("kenek");
  } else {
    kSide = d * nK * kw;
    tSide = Math.max(0, whole(x.labour.daily.mid) - kSide);
  }
  if (!tSide) tSide = whole(tukang.dailyRate) * d * nT;
  const tParts = splitEven(tSide, nT).reverse();
  const kParts = splitEven(kSide, nK).reverse();
  const people = [
    ...tParts.map((w, i) => ({ id: `tk${i + 1}`, role: "tukang", ref: i === 0 ? tukang.id : null, wage: w })),
    ...kParts.map((w, i) => ({ id: `kn${i + 1}`, role: "kenek", ref: null, wage: w })),
  ];
  return { persons: people.map((p) => ({ ...p, dayWage: Math.round(p.wage / d), transport: whole(perDay) * d })), days: d };
};

// The median team wage the offer bounds and the traffic light use (D-01..D-05):
// the AHSP estimate is priced at the median band; a direct booking uses the
// seed median day wage of the skill (kenek median for a helper) x days.
const medianTeamWage = ({ x, team, tukang, skill, days }) => {
  if (x) return team.persons.reduce((s, p) => s + p.wage, 0);
  const bands = wageBands({ skills: [skill || tukang.skills[0]] }, TUKANG);
  const mid = tukang.role === "helper" ? bands.kenek?.mid : bands.tukang?.mid;
  return whole(mid) * days || null;
};

// "Tawar harga" bounds on the team wage (§3.4, G-04): never below minPct of
// the median (Red is rejected even if both agree), at most maxPct.
export const offerBounds = (deal, R = ORDER.offer) => {
  const m = whole(deal?.median);
  return m ? { min: Math.ceil((m * R.minPct) / 100), max: Math.floor((m * R.maxPct) / 100), median: m } : null;
};

// Scale every wage to an agreed team wage (the split between people stays).
const scaleTo = (persons, teamWage, days) => {
  const was = persons.reduce((s, p) => s + p.wage, 0);
  if (!was || teamWage === was) return persons;
  const out = persons.map((p) => ({ ...p, wage: Math.floor((p.wage * teamWage) / was) }));
  out[0].wage += teamWage - out.reduce((s, p) => s + p.wage, 0);
  return out.map((p) => ({ ...p, dayWage: Math.round(p.wage / Math.max(1, days)) }));
};

// The per-person split of a typed team wage (K-10; F-03 / F-27): the same
// scaling the deal applies to an agreed offer. -> [{ id, role, wage }], or
// null for an amount that is not a positive whole number.
export const teamSplit = (deal, teamWage) => {
  const w = Math.round(Number(teamWage));
  if (!deal?.persons?.length || !Number.isFinite(w) || w <= 0 || String(teamWage).trim() === "") return null;
  return scaleTo(deal.persons, w, deal.days).map((p) => ({ id: p.id, role: p.role, wage: p.wage }));
};

// Everything the deal needs, computed once.
// ctx: { firstJob, others } from storage (orderContext): the fee waiver of a
// new homeowner's first job (A-07) and the active jobs at the same address (E-21).
// offer: an agreed team wage from "Tawar harga" before booking (optional).
// place: the job kecamatan (data/places.js), for the transport distance (D-07).
export const dealFor = ({ tukang, post, days, rate, skill, offer = null, ctx = {}, place = DEMO_HOMEOWNER.place, trade: tradeIn = null }) => {
  const x = post?.ahsp?.result || null;
  const pay = post?.answers?.pay === "borongan" ? "borongan" : "daily";
  const tier = post ? (post.ahsp?.tier || ahspTierOf({ materials: post.answers?.materials })) : null;
  const km = distanceKm(placeOf(tukang), PLACES[place]);
  const way = transportOf({ km: Number.isFinite(km) ? km : null });
  const team0 = teamOf({ x, pay, tukang, rate, days, perDay: way.perDay });
  const median = medianTeamWage({ x, team: team0, tukang, skill, days: team0.days });
  const bounds = offerBounds({ median });
  const offered = Number.isInteger(offer) && offer > 0 ? offer : null;
  const offerOk = offered === null || (bounds && offered >= bounds.min && offered <= bounds.max);
  const persons = offered && offerOk ? scaleTo(team0.persons, offered, team0.days) : team0.persons;
  const teamWage = persons.reduce((s, p) => s + p.wage, 0);
  const transport = persons.reduce((s, p) => s + p.transport, 0);
  // Materials channel (BH-02): Channel A (the homeowner buys) is the daily
  // default, Channel B (escrow pays the store) the borongan default.
  const channel = ["A", "B"].includes(post?.answers?.materialsChannel) ? post.answers.materialsChannel : pay === "borongan" ? "B" : "A";
  const materialsAmount = x ? whole(x.goodsTotal?.[tier] ?? x.goodsTotal?.standard) : 0;
  const escrowMaterials = channel === "B" ? materialsAmount : 0;
  const price = teamWage + transport + escrowMaterials;
  const firstJob = ctx.firstJob === true;
  const fee = feeFor(teamWage, { firstJob });
  const buyerPrice = price + fee;
  const depositBase = depositBaseOf({ teamWage, escrowMaterials });
  const others = Array.isArray(ctx.others) ? ctx.others : [];
  const dep = depositFor({ base: depositBase, buyerPrice, others });
  const cls = post?.workClass?.class || classOfHours(team0.days * WORK_CLASS.hoursPerDay);
  const trade = tradeIn || post?.trade || tradeOfSkill(skill || tukang.skills[0]);
  const light = median ? trafficLight(teamWage, median) : null;
  const dayWage = Math.round(teamWage / Math.max(1, team0.days));
  return {
    pay, tier, cls, trade, source: x ? "ahsp" : "rate",
    team: { size: persons.length, tukang: persons.filter((p) => p.role === "tukang").length, kenek: persons.filter((p) => p.role === "kenek").length },
    persons, days: team0.days, dayWage,
    rates: { tukang: persons.find((p) => p.role === "tukang")?.dayWage || 0, kenek: persons.find((p) => p.role === "kenek")?.dayWage || 0 },
    window: post?.answers?.window || null,
    ...warrantyFor({ cls, trade }),
    inspectionHours: ORDER.inspectionHours[cls],
    labour: teamWage, teamWage, transport,
    // D-07 (provisional): the distance and the rate per person per day it gives.
    transportRule: { km: way.km, perDay: way.perDay, persons: persons.length, days: team0.days, provisional: way.provisional },
    // amount: the range midpoint (arithmetic only); range: what is shown (DB-06).
    materials: { amount: materialsAmount, range: x?.goodsRange?.[tier] || null, channel, inEscrow: escrowMaterials },
    escrowMaterials,
    base: price, price, fee, firstJob, buyerPrice,
    depositBase, deposit: dep.deposit, full: dep.full, address: { total: dep.total, packageDeposit: dep.packageDeposit, others: others.length },
    median, light: light?.band || null, offer: offered && offerOk ? offered : null,
    // Red (< 70% of the median) or an offer outside the bounds can never be booked.
    // B-27: a tukang barred by the strike ladder cannot be booked now.
    blocked: !offerOk ? "offer" : light && !light.allowed ? "red" : ctx.standing && !ctx.standing.canTakeNewWork ? "barred" : null,
    barredUntil: ctx.standing && !ctx.standing.canTakeNewWork ? ctx.standing.until : null,
    meals: post?.answers?.meals ?? null,
  };
};

export const planFor = (deal) => newStages(stagePlan(deal, { days: deal.days }));

// A new order in DRAFT. input: { tukang, now, post?, date?, days?, skill?, owner?, ownerId?, offer?, ctx? }
export const createOrder = ({ tukang, now = Date.now(), post = null, date, days, skill, owner = DEMO_HOMEOWNER.name, ownerId = "owner", offer = null, ctx = {}, trade = null, job: jobKey = null }) => {
  const b = makeBooking(tukang, { now, skill, date, days, postId: post?.id });
  const deal = { ...dealFor({ tukang, post, days: b.days, rate: b.rate, skill: b.skill, offer, ctx, trade }), frozenAt: now, place: DEMO_HOMEOWNER.place, ...(jobKey ? { job: jobKey } : {}) };
  const job = post ? jobById(post.job) : null;
  const scope = buildScope({
    id: b.id, today: isoDay(now), owner, tukang, skill: b.skill, date: b.date, days: b.days, start: b.start,
    window: deal.window, deal, post, job, checklist: checklistForTrade(post?.trade || deal.trade || tradeOfSkill(b.skill)),
  });
  return {
    ...b,
    v: ORDER_VERSION,
    ownerId,
    total: deal.buyerPrice,
    lock: false,
    deal,
    // Computed once, never recomputed (§2.1 point 4, §2.9 gate 4).
    money: Object.freeze({ buyerPrice: deal.buyerPrice, sellerPayout: deal.price, fee: deal.fee, at: now }),
    scope,
    approvals: { tukang: null, owner: null },
    due: { tukang: now + ORDER.approveHours.tukang * HOUR, owner: now + ORDER.approveHours.owner * HOUR, deposit: null },
    escrow: newEscrow({ deposit: deal.deposit, full: deal.full }),
    // Stage plan frozen at booking: each stage with its own cost composition.
    stages: planFor(deal),
    changeOrders: [],
    help: null,
  };
};

// ---- Scope gate (C1-C6) -----------------------------------------------------

export const bothApproved = (o) => Boolean(o?.approvals?.tukang && o?.approvals?.owner);

// The deposit can be paid only here (and the button is enabled only here).
export const canPayDeposit = (o) => isOrder(o) && o.escrow.state === "MENUNGGU_DEPOSIT" && bothApproved(o);

const gate = (o, by, now) => {
  if (!bothApproved(o)) return done(o);
  const r = moved(o, transition(o.escrow, "MENUNGGU_DEPOSIT", { by, at: now, reason: "scope_approved" }));
  return r.ok ? done({ ...r.order, due: { ...r.order.due, deposit: now + ORDER.depositHours * HOUR } }) : r;
};

// conflict: another locked booking or a seeded calendar entry on a job day.
export const approveTukang = (o, { now, conflict = false } = {}) => {
  if (!isOrder(o) || o.escrow.state !== "DRAFT") return fail(o, "state");
  if (o.approvals.tukang) return fail(o, "already");
  if (now > o.due.tukang) return fail(o, "late");
  if (conflict) return fail(o, "booked");
  return gate({ ...o, approvals: { ...o.approvals, tukang: { at: now } }, lock: true }, "tukang", now);
};

export const approveOwner = (o, { now, answers } = {}) => {
  if (!isOrder(o) || o.escrow.state !== "DRAFT") return fail(o, "state");
  if (o.approvals.owner) return fail(o, "already");
  if (now > o.due.owner) return fail(o, "late");
  if (!quizPassed(o.scope, answers)) return fail(o, "quiz");
  return gate({ ...o, approvals: { ...o.approvals, owner: { at: now } } }, "owner", now);
};

export const requestHelp = (o, { now } = {}) => (isOrder(o) && !o.help ? done({ ...o, help: { at: now } }) : fail(o, "state"));

// Deadlines (C6, D3, C-01, §3.13). Pure: what the order looks like at `now`.
export const sweep = (o, now) => {
  if (!isOrder(o)) return o;
  const s = o.escrow.state;
  if (s === "DRAFT") {
    const late = !o.approvals.tukang && now > o.due.tukang ? "approval_timeout_tukang" : !o.approvals.owner && now > o.due.owner ? "approval_timeout_owner" : null;
    if (!late) return o;
    const r = moved(o, transition(o.escrow, "CANCELLED", { by: "system", at: now, reason: late }));
    return r.ok ? { ...r.order, lock: false, cancel: { at: now, band: "free", forfeit: 0, platform: 0, team: 0, shares: {}, refund: 0, reason: late } } : o;
  }
  if (s === "MENUNGGU_DEPOSIT" && o.due.deposit && now > o.due.deposit) {
    const r = moved(o, transition(o.escrow, "EXPIRED", { by: "system", at: now, reason: "deposit_unpaid" }));
    return r.ok ? { ...r.order, lock: false } : o;
  }
  // K-6: a shopping list / receipt left unanswered for 12 hours is approved.
  let x = sweepMaterials(endPause(o, now), now);
  // Stages before the last: per-stage auto-release at the class window (C-01)
  // and the 7-day direct-settlement limit (§3.13).
  if (x.escrow.state === "IN_PROGRESS") x = sweepNegotiations(autoReleaseStages(x, now), now);
  // The last stage (the handover).
  if (["SUBMITTED", "NEGOSIASI"].includes(x.escrow.state)) {
    const n = lastStageNo(x);
    const y = sweepNegotiations(x, now);
    if (y !== x && stageOf(y, n)?.state === "DISPUTED") {
      const r = moved(y, transition(y.escrow, "DISPUTED", { by: "system", at: stageOf(y, n).dispute.at, reason: "negotiation_timeout" }));
      x = r.ok ? { ...r.order, dispute: { ...stageOf(y, n).dispute, stage: n } } : x;
    }
  }
  if (x.escrow.state === "SUBMITTED") {
    const r = autoRelease(x, now);
    if (r.ok) x = r.order;
  }
  // The warranty retention of every stage after the warranty (C-06).
  if (x.retention?.status === "held") {
    const r = releaseRetention(x, now);
    if (r.ok) x = r.order;
  }
  if (DONE_STATES.includes(x.escrow.state)) {
    const rv = x.reviews ? reveal(x.reviews, now) : null;
    if (rv && rv !== x.reviews) x = { ...x, reviews: rv };
  }
  return x;
};

// ---- Deposit (D1-D4) ----------------------------------------------------------
// The deposit counts toward Stage 1 (markFunded): when it covers Stage 1 the
// stage is HELD; otherwise the homeowner tops up the shortfall before work.
// A deposit of Rp0 (the address already carries the cumulative maximum, E-21)
// records no money row; Stage 1 is then funded by the top-up alone.
export const payDeposit = (o, { now } = {}) => {
  if (!isOrder(o)) return fail(o, "state");
  const key = `${o.id}:deposit`;
  if (o.escrow.ledger.some((m) => m.key === key)) return { ...done(o), replay: true };
  if (!canPayDeposit(o)) return fail(o, "gate");
  if (now > o.due.deposit) return fail(o, "late");
  let e = o.escrow;
  if (e.deposit > 0) {
    const m = applyMove(e, { key, kind: "deposit", amount: e.deposit, at: now });
    if (!m.ok) return fail(o, m.error);
    e = m.escrow;
  }
  const r = moved(o, transition(e, "HELD", { by: "owner", at: now, reason: "deposit" }));
  return r.ok ? done(markFunded(r.order, now)) : r;
};

export const remainingOf = (o) => Math.max(0, o.total - o.escrow.ledger.filter((m) => ["deposit", "stage_fund", "topup"].includes(m.kind)).reduce((s, m) => s + m.amount, 0));

export { depositPaid };

// ---- Work steps and completion (spec completion-review; lib/completion.js) -------

// Start needs at least one before photo (A1-A2) and Stage 1 fully funded.
export const startOrder = startWork;
export { submitCompletion, confirmCompletion, autoRelease, raiseDispute };

// Direct settlement on a submitted stage (§3.13, §2.9 SUBMITTED -> NEGOSIASI).
// For the last stage the order moves with it (the inspection timer pauses).
const syncLast = (before, r, n, to, meta) => {
  if (!r.ok || !isLast(before, n)) return r;
  const m = moved(r.order, transition(r.order.escrow, to, meta));
  if (!m.ok) return fail(before, m.error);
  const st = stageOf(m.order, n);
  return done({ ...m.order, completion: m.order.completion ? { ...m.order.completion, autoReleaseAt: st.autoReleaseAt } : m.order.completion });
};
export const negotiate = (o, { n = lastStageNo(o), by, now } = {}) => syncLast(o, openNegotiation(o, { n, by, now }), n, "NEGOSIASI", { by, at: now, reason: "direct_settlement" });
export const agree = (o, { n = lastStageNo(o), by, now } = {}) => syncLast(o, agreeNegotiation(o, { n, by, now }), n, "SUBMITTED", { by, at: now, reason: "agreed" });

// ---- Scope cannot be carried out (§3.1, §2.9 IN_PROGRESS -> LINGKUP_...) -------
// After a change order is rejected and the original scope cannot be done: a
// pro-rata stop without strike or penalty. Finished stages stay paid (their
// retention stays held to the warranty end); every unreleased stage's money
// is refunded; then REFUNDED. Refused while a stage waits for a decision.
export const scopeNotPossible = (o, { now, coId } = {}) => {
  if (!isOrder(o) || o.escrow.state !== "IN_PROGRESS") return fail(o, "state");
  const co = (o.changeOrders || []).find((c) => c.id === coId);
  if (!co || co.status !== "rejected") return fail(o, "no_rejected_co");
  if (o.stages.some((s) => ["SUBMITTED", "NEGOSIASI", "DISPUTED"].includes(s.state))) return fail(o, "stage_open");
  let r = moved(o, transition(o.escrow, "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN", { by: "system", at: now, reason: "co_rejected" }));
  if (!r.ok) return r;
  const keep = o.stages.reduce((t, s) => t + (s.state === "RETENSI_DITAHAN" ? whole(s.retentionHeld) : 0), 0);
  const refund = Math.max(0, r.order.escrow.held - keep);
  const m = applyMoves(r.order.escrow, [{ key: `${o.id}:refund`, kind: "refund", amount: refund, at: now }]);
  if (!m.ok) return fail(o, m.error);
  r = moved(r.order, transition(m.escrow, "REFUNDED", { by: "system", at: now, reason: "pro_rata" }));
  if (!r.ok) return fail(o, r.error);
  const retention = keep > 0 ? { pct: ORDER.retentionPct, amount: keep, until: now + o.deal.warrantyDays * DAY, status: "held", releasedAt: null } : null;
  return done({ ...r.order, lock: false, ...(retention ? { retention } : {}), cancel: { at: now, band: "scope", forfeit: 0, platform: 0, team: 0, shares: {}, refund, reason: "scope_not_possible" } });
};

// ---- Cancellation (H1-H2, B-10..B-15) -------------------------------------------

export const startMs = (o) => {
  const [y, m, d] = String(o.date).split("-").map(Number);
  const [hh, mm] = String(o.start || "08:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0).getTime();
};

const weightsOf = (o) => Object.fromEntries((o.deal?.persons || [{ id: "tk1", dayWage: 1 }]).map((p) => [p.id, p.dayWage || p.wage || 1]));

// by: "owner" (B-11..B-13) or "tukang" (B-10: full refund + 1 strike; only
// once the tukang approved the Scope, i.e. committed to the job).
export const cancelPreview = (o, now, by = "owner") => {
  if (!isOrder(o) || o.completion || o.work) return null;
  const s = o.escrow.state;
  if (by === "tukang") {
    if (!(["MENUNGGU_DEPOSIT", "HELD"].includes(s) || (s === "DRAFT" && o.approvals?.tukang))) return null;
    return { ...cancelSplit({ held: o.escrow.held, by: "tukang" }), paid: s === "HELD" };
  }
  if (s === "DRAFT" || s === "MENUNGGU_DEPOSIT") return { band: "free", forfeit: 0, platform: 0, team: 0, shares: {}, refund: 0, paid: false, strike: false };
  if (s !== "HELD") return null;
  return { ...cancelSplit({ held: o.escrow.held, dayWage: o.deal.dayWage, hoursBefore: (startMs(o) - now) / HOUR, weights: weightsOf(o) }), paid: true };
};

export const cancelOrder = (o, { now, by = "owner" } = {}) => {
  if (!["owner", "tukang"].includes(by)) return fail(o, "party");
  const p = cancelPreview(o, now, by);
  if (!p) return fail(o, "state");
  const reason = by === "tukang" ? "tukang_cancelled" : p.paid ? "owner_after_deposit" : "owner_free";
  let r = moved(o, transition(o.escrow, "CANCELLED", { by, at: now, reason }));
  if (!r.ok) return r;
  if (p.paid) {
    const rows = [
      ...Object.entries(p.shares).map(([to, amount]) => ({ key: `${o.id}:forfeit:team:${to}`, kind: "forfeit_team", amount, at: now, to })),
      { key: `${o.id}:forfeit:platform`, kind: "forfeit_platform", amount: p.platform, at: now, to: "platform" },
      { key: `${o.id}:refund`, kind: "refund", amount: p.refund, at: now, to: "owner" },
    ];
    const m = applyMoves(r.order.escrow, rows);
    if (!m.ok) return fail(o, m.error);
    r = moved(r.order, transition(m.escrow, "REFUNDED", { by: "system", at: now, reason: "refund" }));
    if (!r.ok) return fail(o, r.error);
  }
  const strike = p.strike ? { tukangId: o.tukangId, at: now, kind: "worker_cancel", rule: "B-10" } : null;
  return done({ ...r.order, lock: false, cancel: { at: now, by, band: p.band, forfeit: p.forfeit, platform: p.platform, team: p.team, shares: p.shares, refund: p.refund, reason, strike } });
};

// Strikes recorded on orders for one tukang (B-10 cancellations).
export const strikesOf = (orders = [], tukangId) => orders.filter((o) => o?.cancel?.strike && o.cancel.strike.tukangId === tukangId).map((o) => o.cancel.strike);

// ---- Change orders (G1-G5, D-09..D-12) ---------------------------------------------

export { propose as proposeChange, approveCo as approveChange, fundCo as fundChange, rejectCo as rejectChange };

// ---- Storage (demo only: mytukang:bookings, shared with P6) ----------------------

export const getOrder = (id) => {
  const b = getBooking(id);
  return isOrder(b) ? b : null;
};

export const getOrders = () => getBookings().filter(isOrder);

// Deadlines for every stored order (the router calls this before each render).
// Chat lines and notifications for what the system did by itself.
const failedNos = (o) => (o.stages || []).filter((s) => s.state === "HELD" && Number.isFinite(s.payout?.failedAt)).map((s) => `${s.no}:${s.payout.failedAt}`);
const announce = (before, after) => {
  const was = new Set(failedNos(before));
  for (const k of failedNos(after)) {
    if (was.has(k)) continue;
    const at = Number(k.split(":")[1]);
    addSystem(after.id, "chat.sys.payoutFailed", at);
    notify("tukang", "nt.payoutFailed", after.id, at);
  }
  for (const m of materialsOf(after)) {
    if (m.status !== "auto_approved" || materialsOf(before).find((b) => b.id === m.id)?.status !== "waiting") continue;
    addSystem(after.id, "chat.sys.matAuto", m.decidedAt);
    notify("owner", "nt.matAuto", after.id, m.decidedAt);
    notify("tukang", "nt.matAuto", after.id, m.decidedAt);
  }
  if (before.escrow.state === "SUBMITTED" && DONE_STATES.includes(after.escrow.state)) {
    addSystem(after.id, "chat.sys.autoReleased", after.completion.doneAt);
    notify("owner", "nt.autoReleased", after.id, after.completion.doneAt);
    notify("tukang", "nt.autoReleased", after.id, after.completion.doneAt);
  }
  if (before.reviews?.state === "hidden" && after.reviews?.state === "revealed") {
    addSystem(after.id, "chat.sys.revealed", after.reviews.revealedAt);
    notify("owner", "nt.revealed", after.id, after.reviews.revealedAt);
    notify("tukang", "nt.revealed", after.id, after.reviews.revealedAt);
  }
};

const settle = (o, now) => {
  const next = sweep(o, now);
  if (next !== o) {
    saveBooking(next);
    announce(o, next);
  }
  return next;
};

export const sweepOrders = (now = Date.now()) => {
  for (const o of getOrders()) settle(o, now);
};

// Deadlines first (an action never runs on a stale order), then the action.
const act = (id, fn, now = Date.now()) => {
  const raw = getOrder(id);
  if (!raw) return { ok: false, order: null, error: "missing" };
  const o = settle(raw, now);
  const r = fn(o);
  if (r.ok && r.order !== o) {
    saveBooking(r.order);
    announce(o, r.order);
  }
  return r;
};

// Another locked booking (or a seeded calendar entry) on one of the job days.
export const conflictFor = (o, bookings = getBookings()) => {
  const tukang = byId(o.tukangId);
  if (!tukang) return true;
  const ctx = { bookings: bookings.filter((b) => b.id !== o.id) };
  return jobDays(o.date, o.days).some((d) => lockedOn(tukang, d, ctx));
};

// What the deal needs from storage (E-21, A-07): the active jobs at the same
// address (completed + paid and ended jobs are out) and whether this is the
// homeowner's first job (no earlier order of theirs that got past the deposit
// or is still open).
const ACTIVE = (o) => !DONE_STATES.includes(o.escrow.state) && !ENDED_STATES.includes(o.escrow.state) && !String(o.escrow.state).startsWith("RESOLVED");
// tukangId (optional): the tukang's strike-ladder standing at `now` (B-27).
export const orderContext = (ownerId, { orders = getOrders(), place = DEMO_HOMEOWNER.place, tukangId = null, now = Date.now() } = {}) => {
  const mine = orders.filter((o) => o.ownerId === ownerId);
  const others = mine.filter((o) => (o.deal?.place || place) === place && ACTIVE(o)).map((o) => ({ id: o.id, base: o.deal.depositBase, deposit: o.escrow.deposit }));
  const used = mine.some((o) => depositPaid(o.escrow) || ACTIVE(o));
  return { firstJob: !used, others, ...(tukangId ? { ladder: ladderOf(strikesFor(orders, tukangId), now), standing: workerStanding({ orders, tukangId, events: storeGet("sanctions", []) || [], now }), now } : {}) };
};

// The homeowner's stable account id (the first phone of the account: a changed
// number keeps it, so the pair cap and the sanctions still see one homeowner).
export const ownerIdNow = (now = Date.now()) => (getSession(now) ? accountIdNow(now) : null) || "owner";

// Returns the saved order, or null when the deal is blocked (Red / offer out of bounds).
// post: a job object that is not stored (a sample job of a sample homeowner,
// SIMULASI selection on the worker side); owner: that job's homeowner name.
export const bookOrder = ({ tukang, postId, post: given = null, owner, date, days, skill, offer = null, now = Date.now(), trade = null, job = null }) => {
  const post = given || (postId ? getPost(postId) : null);
  if (post && !post.ahsp) return null;
  const ownerId = ownerIdNow(now);
  const o = createOrder({ tukang, now, post, date, days, skill, ...(owner ? { owner } : {}), ownerId, offer, ctx: orderContext(ownerId, { tukangId: tukang.id, now }), trade, job });
  if (o.deal.blocked) return null;
  saveBooking(o);
  addSystem(o.id, "chat.sys.opened", now);
  return o;
};

export const approveTukangNow = (id, now = Date.now()) => act(id, (o) => approveTukang(o, { now, conflict: conflictFor(o) }));
export const approveOwnerNow = (id, answers, now = Date.now()) => act(id, (o) => approveOwner(o, { now, answers }));
export const requestHelpNow = (id, now = Date.now()) => act(id, (o) => requestHelp(o, { now }));
export const payDepositNow = (id, now = Date.now()) => {
  const r = act(id, (o) => payDeposit(o, { now }));
  if (r.ok && !r.replay) addSystem(id, "chat.sys.deposit", now);
  return r;
};
// ---- Completion and review wrappers (spec completion-review) -------------------
// Demo GPS: the centre of the homeowner's kecamatan (labelled as demo on screen).
const home = PLACES[DEMO_HOMEOWNER.place] || { lat: 0, lng: 0 };
export const DEMO_GPS = Object.freeze({ lat: home.lat, lng: home.lng });
const stamp = (src, at) => ({ src, at, gps: { ...DEMO_GPS } });

// The published job's photo is the first before photo (A1).
export const jobPhotoOf = (o) => {
  const p = o?.postId ? getPost(o.postId) : null;
  return p && typeof p.photo === "string" && p.photo.startsWith("data:image/") ? { src: p.photo, at: p.createdAt } : null;
};

export const startWorkNow = (id, photos = [], now = Date.now()) => act(id, (o) => {
  const job = jobPhotoOf(o);
  const before = [...(job ? [stamp(job.src, job.at)] : []), ...photos.map((src) => stamp(src, now))];
  return startWork(o, { now, before });
}, now);

// after: [{ beforeId, src, sameAngle }]
export const submitCompletionNow = (id, { after = [], checks = [], note = "" } = {}, now = Date.now()) => {
  const r = act(id, (o) => submitCompletion(o, { now, checks, note, after: after.map((a) => ({ ...stamp(a.src, now), beforeId: a.beforeId, sameAngle: a.sameAngle === true })) }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.submitted", now);
    notify("owner", "nt.submitted", id, now);
  }
  return r;
};

export const confirmCompletionNow = (id, checks = [], now = Date.now()) => {
  const r = act(id, (o) => confirmCompletion(o, { now, checks }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.confirmed", now);
    notify("tukang", "nt.confirmed", id, now);
  }
  return r;
};

export const raiseDisputeNow = (id, { by, reason, photos = [] } = {}, now = Date.now()) => {
  const r = act(id, (o) => raiseDispute(o, { by, reason, now, photos: photos.map((src) => stamp(src, now)) }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.dispute", now);
    notify(by === "owner" ? "tukang" : "owner", "nt.dispute", id, now);
  }
  return r;
};

const mealsOf = (o) => o.deal?.meals ?? (o.postId ? getPost(o.postId)?.answers?.meals ?? null : null);

export const reviewTukangNow = (id, { stars, text } = {}, now = Date.now()) => {
  const r = act(id, (o) => reviewTukang(o, { stars, text, now }), now);
  if (r.ok && r.order.reviews.state === "hidden") notify("tukang", "nt.reviewIn", id, now);
  return r;
};

export const reviewOwnerNow = (id, { answers, text } = {}, now = Date.now()) => {
  const r = act(id, (o) => reviewOwner(o, { answers, text, now, meals: mealsOf(o) }), now);
  if (r.ok && r.order.reviews.state === "hidden") notify("owner", "nt.reviewIn", id, now);
  return r;
};
// ---- Stage funding wrappers (spec leaderboard-escrow B2-B3) ----------------------
export const fundStageNow = (id, n, now = Date.now()) => {
  const r = act(id, (o) => fundStage(o, { n, now }), now);
  if (r.ok && !r.replay) addSystem(id, "chat.sys.stageFunded", now);
  return r;
};
export const startStageNow = (id, n, now = Date.now()) => act(id, (o) => startStage(o, { n, now }), now);
export const submitStageProofNow = (id, n, photos = [], now = Date.now()) => {
  const r = act(id, (o) => submitStageProof(o, { n, now, photos: photos.map((src) => stamp(src, now)) }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.stageProof", now);
    notify("owner", "nt.stageProof", id, now);
  }
  return r;
};
export const confirmStageNow = (id, n, now = Date.now()) => {
  const r = act(id, (o) => confirmStage(o, { n, now }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.stageReleased", now);
    notify("tukang", "nt.stageReleased", id, now);
  }
  return r;
};
export const cancelOrderNow = (id, now = Date.now(), by = "owner") => act(id, (o) => cancelOrder(o, { now, by }));
export const negotiateNow = (id, n, by, now = Date.now()) => act(id, (o) => negotiate(o, { n, by, now }), now);
export const agreeNow = (id, n, by, now = Date.now()) => act(id, (o) => agree(o, { n, by, now }), now);
export const scopeNotPossibleNow = (id, coId, now = Date.now()) => act(id, (o) => scopeNotPossible(o, { now, coId }), now);
export const proposeChangeNow = (id, input, now = Date.now()) => act(id, (o) => propose(o, { ...input, now, photos: (input.photos || []).map((src) => stamp(src, now)) }), now);
export const approveChangeNow = (id, coId, by, now = Date.now()) => act(id, (o) => approveCo(o, { id: coId, by, now }));
export const fundChangeNow = (id, coId, now = Date.now()) => act(id, (o) => fundCo(o, { id: coId, now }));
export const rejectChangeNow = (id, coId, by, now = Date.now()) => act(id, (o) => rejectCo(o, { id: coId, by, now }));

// ---- Materials approval wrappers (spec p12-residuals R4, K-6) -------------------
export const submitMaterialsNow = (id, input, now = Date.now()) => {
  const r = act(id, (o) => submitMaterials(o, { ...input, now }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.matSubmitted", now);
    notify("owner", "nt.matSubmitted", id, now);
  }
  return r;
};
export const decideMaterialsNow = (id, reqId, approve, now = Date.now()) => {
  const r = act(id, (o) => decideMaterials(o, { id: reqId, approve, now }), now);
  if (r.ok) {
    addSystem(id, approve ? "chat.sys.matApproved" : "chat.sys.matRejected", now);
    notify("tukang", approve ? "nt.matApproved" : "nt.matRejected", id, now);
  }
  return r;
};

// ---- Payout failure and retry (spec p12-residuals R5, F-18) -----------------------
// SIMULASI: the simulated Payment Partner fails the next transfer.
export const simulatePayoutFailureNow = (id, on = true, now = Date.now()) => act(id, (o) => done({ ...o, sim: { ...(o.sim || {}), failNextPayout: Boolean(on) } }), now);
// The tukang updated the payout account (SIMULASI on the demo phone): one automatic retry.
export const updatePayoutNow = (id, n, now = Date.now()) => {
  const r = act(id, (o) => updatePayout(o, { n, now }), now);
  if (r.ok) {
    const s = stageOf(r.order, n);
    const again = s?.state === "HELD";
    addSystem(id, again ? "chat.sys.payoutFailedAgain" : "chat.sys.payoutRetried", now);
    notify("tukang", again ? "nt.payoutFailedAgain" : "nt.payoutRetried", id, now);
  }
  return r;
};

// ---- Mediation (spec p12-residuals R7): the mediator's decision, SIMULASI ----------
export const resolveDisputeNow = (id, n, outcome, share = 0.5, now = Date.now()) => {
  const r = act(id, (o) => resolveDispute(o, { n, outcome, share, at: now }), now);
  if (r.ok) {
    addSystem(id, "chat.sys.resolved." + outcome, now);
    notify("owner", "nt.resolved", id, now);
    notify("tukang", "nt.resolved", id, now);
  }
  return r;
};
