// Orders (spec .kiro/specs/booking-chat/): booking locks the deal, the Scope
// gate (both parties approve before the deposit), deadlines, the deposit, the
// "Tawar harga" offer, work steps and cancellation. Pure functions first: each
// takes an order and returns { ok, order, error } (a refused call returns the
// same order). Storage wrappers sit below them. Escrow is a SIMULATION.
import { ORDER, WORK_CLASS } from "./config.js";
import { byId } from "../data/tukang.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { jobById } from "../data/catalog.js";
import { classOfHours } from "./work-class/index.js";
import { postTotal, ahspTierOf, getPost } from "./posting.js";
import { makeBooking, isoDay, getBookings, getBooking, saveBooking } from "./booking.js";
import { jobDays, lockedOn } from "./matching/calendar.js";
import { buildScope, withPrice, quizPassed } from "./scope.js";
import {
  newEscrow, transition, statusOfState, depositFor, applyMove, cancelSplit, depositPaid,
  stagePlan, newStages, fundStage, startStage, submitStageProof, confirmStage,
} from "./escrow/index.js";
import { propose, approve as approveCo, fund as fundCo, reject as rejectCo } from "./change-order.js";
import { addSystem } from "./chat.js";
import { getSession } from "./auth.js";
import { PLACES } from "../data/places.js";
import { checklistForTrade } from "../data/checklists.js";
import {
  startWork, submitCompletion, confirmCompletion, autoRelease, releaseRetention, raiseDispute, tradeOfSkill,
} from "./completion.js";
import { reveal, reviewTukang, reviewOwner } from "./review.js";
import { notify } from "./notify.js";

const HOUR = 3600000;
const PARTIES = ["owner", "tukang"];
const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });

export const isOrder = (b) => Boolean(b) && b.v === 7 && Boolean(b.escrow?.state);

// Apply a transition result to the order (status follows the escrow state).
const moved = (order, res) => (res.ok ? done({ ...order, escrow: res.escrow, status: statusOfState(res.escrow.state) }) : fail(order, res.error));

// ---- The deal (frozen at booking) -----------------------------------------

// Everything the deal needs from the job (or the day rate for a direct booking).
export const dealFor = ({ tukang, post, days, rate }) => {
  const x = post?.ahsp?.result || null;
  const e = post?.estimate || null;
  const pay = post?.answers?.pay === "borongan" ? "borongan" : "daily";
  const price = Math.round((post && postTotal(post)) || rate * days);
  const size = x ? x.team.size : e ? e.team : 1;
  const team = x ? { size, tukang: x.team.tukang, kenek: x.team.kenek } : { size, tukang: 1, kenek: Math.max(0, size - 1) };
  const labourDays = x ? x.team.days : e ? e.days : days;
  const labour = x ? x.labour[pay === "borongan" ? "borongan" : "harian"].mid : e ? e.wageMid : rate * days;
  const cls = post?.workClass?.class || classOfHours(days * WORK_CLASS.hoursPerDay);
  const { deposit, full } = depositFor(price);
  return {
    base: price, price, pay,
    tier: post ? (post.ahsp?.tier || ahspTierOf({ materials: post.answers?.materials })) : null,
    cls, source: x ? "ahsp" : post ? "demo" : "rate",
    team, dayWage: Math.round(labour / Math.max(1, labourDays)) || tukang.dailyRate,
    window: post?.answers?.window || null,
    warrantyDays: ORDER.warrantyDays[cls], inspectionHours: ORDER.inspectionHours[cls],
    // Team wage (labour part of the price) and the meals term (spec completion-review C5, F3).
    labour: Math.min(price, Math.round(labour) || 0), meals: post?.answers?.meals ?? null,
    deposit, full,
  };
};

export const planFor = (deal, days) => newStages(stagePlan({ total: deal.price, deposit: deal.deposit, full: deal.full, days }));

// A new order in DRAFT. input: { tukang, now, post?, date?, days?, skill?, owner? }
export const createOrder = ({ tukang, now = Date.now(), post = null, date, days, skill, owner = DEMO_HOMEOWNER.name, ownerId = "owner" }) => {
  const b = makeBooking(tukang, { now, skill, date, days, postId: post?.id });
  const deal = { ...dealFor({ tukang, post, days: b.days, rate: b.rate }), frozenAt: now };
  const job = post ? jobById(post.job) : null;
  const scope = buildScope({
    id: b.id, today: isoDay(now), owner, tukang, skill: b.skill, date: b.date, days: b.days, start: b.start,
    window: deal.window, deal, post, job, checklist: checklistForTrade(post?.trade || tradeOfSkill(b.skill)),
  });
  return {
    ...b,
    v: 7,
    ownerId,
    total: deal.price,
    lock: false,
    deal,
    money: { buyerPrice: deal.price, sellerPayout: deal.price },
    scope,
    approvals: { tukang: null, owner: null },
    due: { tukang: now + ORDER.approveHours.tukang * HOUR, owner: now + ORDER.approveHours.owner * HOUR, deposit: null },
    escrow: newEscrow({ deposit: deal.deposit, full: deal.full }),
    // Stage plan frozen at booking (spec leaderboard-escrow B1): stage 1 = the deposit.
    stages: planFor(deal, b.days),
    offers: [],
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

// Deadlines (C6, D3). Pure: what the order looks like at `now`.
export const sweep = (o, now) => {
  if (!isOrder(o)) return o;
  const s = o.escrow.state;
  if (s === "DRAFT") {
    const late = !o.approvals.tukang && now > o.due.tukang ? "approval_timeout_tukang" : !o.approvals.owner && now > o.due.owner ? "approval_timeout_owner" : null;
    if (!late) return o;
    const r = moved(o, transition(o.escrow, "CANCELLED", { by: "system", at: now, reason: late }));
    return r.ok ? { ...r.order, lock: false, cancel: { at: now, band: "free", forfeit: 0, platform: 0, team: 0, refund: 0, reason: late } } : o;
  }
  if (s === "MENUNGGU_DEPOSIT" && o.due.deposit && now > o.due.deposit) {
    const r = moved(o, transition(o.escrow, "EXPIRED", { by: "system", at: now, reason: "deposit_unpaid" }));
    return r.ok ? { ...r.order, lock: false } : o;
  }
  // Completion (spec completion-review D1, C4, F4): auto-release after the
  // class inspection window (C-01), retention after the warranty, double-blind reveal after 48 h.
  let x = o;
  if (s === "SUBMITTED") {
    const r = autoRelease(x, now);
    if (r.ok) x = r.order;
  }
  if (x.escrow.state === "PAID") {
    const r = releaseRetention(x, now);
    if (r.ok) x = r.order;
    const rv = x.reviews ? reveal(x.reviews, now) : null;
    if (rv && rv !== x.reviews) x = { ...x, reviews: rv };
  }
  return x;
};

// ---- Deposit (D1-D4) ----------------------------------------------------------

export const payDeposit = (o, { now } = {}) => {
  if (!isOrder(o)) return fail(o, "state");
  const key = `${o.id}:deposit`;
  if (o.escrow.ledger.some((m) => m.key === key)) return { ...done(o), replay: true };
  if (!canPayDeposit(o)) return fail(o, "gate");
  if (now > o.due.deposit) return fail(o, "late");
  const m = applyMove(o.escrow, { key, kind: "deposit", amount: o.escrow.deposit, at: now });
  if (!m.ok) return fail(o, m.error);
  return moved(o, transition(m.escrow, "HELD", { by: "owner", at: now, reason: "deposit" }));
};

export const remainingOf = (o) => Math.max(0, o.total - o.escrow.ledger.filter((m) => ["deposit", "stage_fund", "topup", "balance"].includes(m.kind)).reduce((s, m) => s + m.amount, 0));

export { depositPaid };

// ---- "Tawar harga" (A3-A5): formal offers before the gate closes ------------

export const offerBounds = (o) => ({
  min: Math.ceil((o.deal.base * ORDER.offer.minPct) / 100),
  max: Math.floor((o.deal.base * ORDER.offer.maxPct) / 100),
});

export const makeOffer = (o, { by, amount, now } = {}) => {
  if (!isOrder(o) || o.escrow.state !== "DRAFT") return fail(o, "state");
  if (!PARTIES.includes(by)) return fail(o, "party");
  if (o.offers.some((x) => x.status === "open")) return fail(o, "open");
  const b = offerBounds(o);
  if (!Number.isInteger(amount) || amount < b.min || amount > b.max) return fail(o, "bounds");
  return done({ ...o, offers: [...o.offers, { id: `of${o.offers.length + 1}`, by, amount, at: now, status: "open" }] });
};

export const answerOffer = (o, { id, by, accept, now } = {}) => {
  const offer = o?.offers?.find((x) => x.id === id);
  if (!isOrder(o) || o.escrow.state !== "DRAFT" || !offer || offer.status !== "open") return fail(o, "state");
  if (!PARTIES.includes(by) || by === offer.by) return fail(o, "party");
  const offers = o.offers.map((x) => (x.id === id ? { ...x, status: accept ? "accepted" : "declined", answeredAt: now } : x));
  if (!accept) return done({ ...o, offers });
  const { deposit, full } = depositFor(offer.amount);
  const deal = { ...o.deal, price: offer.amount, deposit, full };
  return done({
    ...o, offers, deal, total: offer.amount, lock: false,
    money: { buyerPrice: offer.amount, sellerPayout: offer.amount },
    scope: withPrice(o.scope, deal),
    approvals: { tukang: null, owner: null },
    escrow: { ...o.escrow, deposit, full },
    ...(Array.isArray(o.stages) ? { stages: planFor(deal, o.days) } : {}),
  });
};

// ---- Work steps and completion (spec completion-review; lib/completion.js) -------

// Start needs at least one before photo (A1-A2).
export const startOrder = startWork;
export { submitCompletion, confirmCompletion, autoRelease, raiseDispute };

// ---- Cancellation (H1-H2) ---------------------------------------------------------

export const startMs = (o) => {
  const [y, m, d] = String(o.date).split("-").map(Number);
  const [hh, mm] = String(o.start || "08:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0).getTime();
};

export const cancelPreview = (o, now) => {
  if (!isOrder(o)) return null;
  const s = o.escrow.state;
  if (s === "DRAFT" || s === "MENUNGGU_DEPOSIT") return { band: "free", forfeit: 0, platform: 0, team: 0, refund: 0, paid: false };
  if (s !== "HELD") return null;
  return { ...cancelSplit({ held: o.escrow.held, dayWage: o.deal.dayWage, hoursBefore: (startMs(o) - now) / HOUR }), paid: true };
};

export const cancelOrder = (o, { now, by = "owner" } = {}) => {
  const p = cancelPreview(o, now);
  if (!p) return fail(o, "state");
  if (by !== "owner") return fail(o, "party");
  let r = moved(o, transition(o.escrow, "CANCELLED", { by, at: now, reason: p.paid ? "owner_after_deposit" : "owner_free" }));
  if (!r.ok) return r;
  let e = r.order.escrow;
  if (p.paid) {
    for (const [kind, amount, key] of [["forfeit_team", p.team, "forfeit:team"], ["forfeit_platform", p.platform, "forfeit:platform"], ["refund", p.refund, "refund"]]) {
      if (amount <= 0) continue;
      const m = applyMove(e, { key: `${o.id}:${key}`, kind, amount, at: now });
      if (!m.ok) return fail(o, m.error);
      e = m.escrow;
    }
    r = moved(r.order, transition(e, "REFUNDED", { by: "system", at: now, reason: "refund" }));
    if (!r.ok) return fail(o, r.error);
  }
  return done({ ...r.order, lock: false, cancel: { at: now, band: p.band, forfeit: p.forfeit, platform: p.platform, team: p.team, refund: p.refund } });
};

// ---- Change orders (G1-G5) ------------------------------------------------------

export { propose as proposeChange, approveCo as approveChange, fundCo as fundChange, rejectCo as rejectChange };

// ---- Storage (demo only: mytukang:bookings, shared with P6) ----------------------

export const getOrder = (id) => {
  const b = getBooking(id);
  return isOrder(b) ? b : null;
};

export const getOrders = () => getBookings().filter(isOrder);

// Deadlines for every stored order (the router calls this before each render).
// Chat lines and notifications for what the system did by itself.
const announce = (before, after) => {
  if (before.escrow.state === "SUBMITTED" && after.escrow.state === "PAID") {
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

export const bookOrder = ({ tukang, postId, date, days, skill, now = Date.now() }) => {
  const post = postId ? getPost(postId) : null;
  const o = createOrder({ tukang, now, post, date, days, skill, ownerId: getSession(now)?.phone || "owner" });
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
export const makeOfferNow = (id, by, amount, now = Date.now()) => act(id, (o) => makeOffer(o, { by, amount, now }));
export const answerOfferNow = (id, offerId, by, accept, now = Date.now()) => {
  const r = act(id, (o) => answerOffer(o, { id: offerId, by, accept, now }));
  if (r.ok) addSystem(id, accept ? "chat.sys.offerAccepted" : "chat.sys.offerDeclined", now);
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
export const cancelOrderNow = (id, now = Date.now()) => act(id, (o) => cancelOrder(o, { now }));
export const proposeChangeNow = (id, input, now = Date.now()) => act(id, (o) => propose(o, { ...input, now }));
export const approveChangeNow = (id, coId, by, now = Date.now()) => act(id, (o) => approveCo(o, { id: coId, by, now }));
export const fundChangeNow = (id, coId, now = Date.now()) => act(id, (o) => fundCo(o, { id: coId, now }));
export const rejectChangeNow = (id, coId, by, now = Date.now()) => act(id, (o) => rejectCo(o, { id: coId, by, now }));
