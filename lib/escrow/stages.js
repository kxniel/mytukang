// Stages (termin) of an order (Keputusan Final v1.1 §2.1, §2.3, §2.9, §2.10,
// A-03, C-01, C-06, F-03, G-06; spec .kiro/specs/leaderboard-escrow/). Pure.
// A stage is a termin with its OWN cost composition: each person's wage, each
// person's transport, the Channel B materials and the platform fee of that
// part of the work. The plan is frozen at booking and never re-planned.
// Funding: the deposit counts TOWARD Stage 1; the homeowner tops up the
// shortfall so Stage 1 is fully funded BEFORE work starts; every later stage is
// fully funded before it is worked (a deposit larger than Stage 1 carries over
// to Stage 2, §2.3 step 2). Funding is always read from the ledger.
// Release: per person, straight to each person's own sub-escrow row (the
// kenek's money never passes through the tukang); the 10% warranty retention
// of each person's wage is carved out at EVERY stage release and stays held
// (stage PAID -> RETENSI_DITAHAN) until the warranty ends without a claim.
// Every stage runs the §2.9 machine itself (escrow isolation per stage, §3.14):
//   MENUNGGU_DEPOSIT -> HELD (funded) -> IN_PROGRESS -> SUBMITTED (proof; the
//   class inspection timer runs, C-01) -> RELEASED -> PAID -> RETENSI_DITAHAN
//   SUBMITTED -> NEGOSIASI (direct settlement, timer paused) -> SUBMITTED | DISPUTED
//   SUBMITTED -> DISPUTED: only THIS stage is frozen (and in it only the
//     tukang's part: the kenek's share still releases, §3.6); other stages go on.
//   RELEASED -> HELD: the payout transfer failed; the money comes back (F-18).
// The last stage is the handover (lib/completion.js). SIMULATION: no money moves.
import { ORDER } from "../config.js";
import { applyMove, applyMoves, sumOf } from "./ledger.js";
import { transition, path } from "./states.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);
const total = (obj = {}) => Object.values(obj).reduce((s, v) => s + whole(v), 0);

// ---- Photos (time + GPS stamped; shared with lib/completion.js) -------------
export const isPhoto = (v) => typeof v === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(v);
export const isGps = (g) => Boolean(g) && Number.isFinite(g.lat) && Number.isFinite(g.lng) && Math.abs(g.lat) <= 90 && Math.abs(g.lng) <= 180;
export const isStamped = (p) => Boolean(p) && isPhoto(p.src) && Number.isFinite(p.at) && isGps(p.gps);
export const photoOf = (p) => ({ src: p.src, at: p.at, gps: { lat: p.gps.lat, lng: p.gps.lng } });

// ---- Plan (frozen at booking) -------------------------------------------------
// n equal parts of a whole amount; the rounding rest goes on the last part.
export const splitEven = (amount, n) => {
  const a = whole(amount);
  const part = Math.floor(a / n);
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? a - part * (n - 1) : part));
};

// How many stages: held in full (A-02) = 1; otherwise 2, or 3 from
// threeFromDays work days (proposal in config, ORDER.stages).
export const stageCount = ({ full = false, days = 1 } = {}, R = ORDER.stages) => (full ? 1 : Number(days) >= R.threeFromDays ? 3 : 2);

// deal: { persons: [{ id, wage, transport }], escrowMaterials, fee, full }.
// -> [{ no, wages, transport, materials, fee, retention, amount }]; the parts of
// every component add up exactly to the deal's component.
export const stagePlan = (deal, { days = 1 } = {}, R = ORDER) => {
  const persons = deal?.persons || [];
  const n = stageCount({ full: deal?.full, days }, R.stages);
  const wages = Object.fromEntries(persons.map((p) => [p.id, splitEven(p.wage, n)]));
  const trans = Object.fromEntries(persons.map((p) => [p.id, splitEven(p.transport, n)]));
  const mats = splitEven(deal?.escrowMaterials, n);
  const fees = splitEven(deal?.fee, n);
  return Array.from({ length: n }, (_, i) => {
    const w = Object.fromEntries(persons.map((p) => [p.id, wages[p.id][i]]));
    const tr = Object.fromEntries(persons.map((p) => [p.id, trans[p.id][i]]));
    const ret = Object.fromEntries(persons.map((p) => [p.id, Math.round((w[p.id] * R.retentionPct) / 100)]));
    return { no: i + 1, wages: w, transport: tr, materials: mats[i], fee: fees[i], retention: ret, amount: total(w) + total(tr) + mats[i] + fees[i] };
  });
};

export const newStages = (plan = []) => plan.map((s) => ({
  ...s, state: "MENUNGGU_DEPOSIT", log: [], startedAt: null, proof: null, autoReleaseAt: null,
  confirmedAt: null, releasedAt: null, paidAt: null, by: null, negotiation: null, dispute: null, payoutFailedAt: null,
}));

export const hasStages = (o) => Array.isArray(o?.stages) && o.stages.length > 0;
export const lastStageNo = (o) => (hasStages(o) ? o.stages.length : 0);
export const stageOf = (o, n) => (hasStages(o) ? o.stages.find((s) => s.no === n) || null : null);
export const isLast = (o, n) => n === lastStageNo(o);

const cumulative = (o, n) => o.stages.slice(0, n).reduce((s, x) => s + x.amount, 0);

// Money that funds the stage plan: the deposit + stage funding rows.
export const fundedBase = (o) => sumOf(o?.escrow, "deposit") + sumOf(o?.escrow, "stage_fund");

export const isFunded = (o, n) => hasStages(o) && Number.isInteger(n) && n >= 1 && n <= o.stages.length && fundedBase(o) >= cumulative(o, n);

export const nextUnfunded = (o) => (hasStages(o) ? o.stages.find((s) => !isFunded(o, s.no))?.no ?? null : null);

// What funding stage n moves (0 when already funded). For Stage 1 this is the
// top-up after the deposit (the deposit counts toward it).
export const fundAmountOf = (o, n) => (hasStages(o) ? Math.max(0, cumulative(o, n) - fundedBase(o)) : 0);

export const setStage = (o, n, patch) => ({ ...o, stages: o.stages.map((s) => (s.no === n ? { ...s, ...patch } : s)) });

// Move one stage through the machine; -> { ok, order, error }.
export const moveStage = (o, n, to, meta) => {
  const s = stageOf(o, n);
  if (!s) return fail(o, "stage");
  const r = transition(s, to, meta);
  return r.ok ? done(setStage(o, n, { state: r.escrow.state, log: r.escrow.log })) : fail(o, r.error);
};

// Stages whose funding now exists move MENUNGGU_DEPOSIT -> HELD.
export const markFunded = (o, at) => {
  if (!hasStages(o)) return o;
  let x = o;
  for (const s of o.stages) {
    if (s.state !== "MENUNGGU_DEPOSIT" || !isFunded(x, s.no)) continue;
    const r = moveStage(x, s.no, "HELD", { by: "system", at, reason: "funded" });
    if (r.ok) x = { ...r.order, stages: r.order.stages.map((y) => (y.no === s.no ? { ...y, fundedAt: at } : y)) };
  }
  return x;
};

// The open stage: the first one that is not finished (released, paid, retention
// held) nor parked in a dispute / negotiation (null when none is open).
const SETTLED = ["RELEASED", "PAID", "RETENSI_DITAHAN"];
const PARKED = ["DISPUTED", "NEGOSIASI"];
export const isSettled = (s) => Boolean(s) && SETTLED.includes(s.state);
export const currentStage = (o) => (hasStages(o) ? o.stages.find((s) => !isSettled(s) && !PARKED.includes(s.state)) || null : null);

// Work paused by a safety change order (D-12): no stage moves, no penalty.
export const isPaused = (o, now) => Boolean(o?.pause) && Number.isFinite(now) && now < o.pause.until && !o.pause.endedAt;

// ---- Funding (A-03, §2.10 step 3) ---------------------------------------------------
// Funds every stage up to and including n in one movement (the homeowner may
// fund several stages at once, A-03), while the order is HELD or IN_PROGRESS.
// Stage n already funded: nothing moves (replay).
export const fundStage = (o, { n, now } = {}) => {
  if (!hasStages(o)) return fail(o, "no_stages");
  if (!Number.isInteger(n) || n < 1 || n > o.stages.length) return fail(o, "stage");
  if (isFunded(o, n)) return { ...done(o), replay: true };
  if (!["HELD", "IN_PROGRESS"].includes(o.escrow?.state)) return fail(o, "state");
  const m = applyMove(o.escrow, { key: `${o.id}:stage:${n}:fund`, kind: "stage_fund", amount: fundAmountOf(o, n), at: now });
  if (!m.ok) return fail(o, m.error);
  return done(markFunded({ ...o, escrow: m.escrow }, now));
};

// ---- Stages before the last ---------------------------------------------------------
const midStage = (o, n) => {
  if (!hasStages(o)) return "no_stages";
  if (o.escrow?.state !== "IN_PROGRESS") return "state";
  if (!Number.isInteger(n) || n < 1 || n >= o.stages.length) return "stage";
  return null;
};

// A later stage may start when the stage before it is finished, or parked in
// a dispute / negotiation (a dispute over one stage does not stop the job, §3.13).
export const previousDone = (o, n) => {
  const p = stageOf(o, n - 1);
  return Boolean(p) && (isSettled(p) || PARKED.includes(p.state));
};

export const startStage = (o, { n, now } = {}) => {
  if (!hasStages(o)) return fail(o, "no_stages");
  if (o.escrow?.state !== "IN_PROGRESS") return fail(o, "state");
  const s = stageOf(o, n);
  if (!s || n < 2) return fail(o, "stage");
  if (s.startedAt) return fail(o, "already");
  if (!previousDone(o, n)) return fail(o, "previous");
  const p = stageOf(o, n - 1);
  const since = p.releasedAt || p.dispute?.at || p.negotiation?.at || 0;
  if (!(Number.isFinite(now) && now >= since)) return fail(o, "early");
  if (isPaused(o, now)) return fail(o, "paused");
  if (!isFunded(o, n)) return fail(o, "unfunded");
  const r = moveStage(markFunded(o, now), n, "IN_PROGRESS", { by: "tukang", at: now, reason: "start" });
  return r.ok ? done(setStage(r.order, n, { startedAt: now })) : r;
};

const inspectionHoursOf = (o, R = ORDER) => R.inspectionHours[o?.deal?.cls] ?? Math.max(...Object.values(R.inspectionHours));

// The tukang's progress proof: at least one stamped photo (max ORDER.beforeMax).
// Starts this stage's inspection + auto-release timer (C-01, per class).
export const submitStageProof = (o, { n, now, photos } = {}, R = ORDER) => {
  const bad = midStage(o, n);
  if (bad) return fail(o, bad);
  const s = stageOf(o, n);
  if (!s.startedAt || s.state !== "IN_PROGRESS") return fail(o, s.proof ? "already" : "not_started");
  if (!(Number.isFinite(now) && now >= s.startedAt)) return fail(o, "early");
  if (isPaused(o, now)) return fail(o, "paused");
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > R.beforeMax || !photos.every(isStamped)) return fail(o, "photos");
  const r = moveStage(o, n, "SUBMITTED", { by: "tukang", at: now, reason: "proof" });
  if (!r.ok) return r;
  return done(setStage(r.order, n, { proof: { at: now, photos: photos.map(photoOf) }, autoReleaseAt: now + inspectionHoursOf(o, R) * HOUR }));
};

// ---- Release, payout and retention -----------------------------------------------------
// Funded change orders attached to stage n (lib/change-order.js).
const cosOf = (o, n) => (o.changeOrders || []).filter((c) => c.status === "funded" && c.stage === n);

// What stage n pays out: per person (wage - retention + transport), the store
// (Channel B materials) and the platform (fee); funded change orders of the
// stage add their labour to the lead (minus retention), materials, fee.
export const payoutOf = (o, n) => {
  const s = stageOf(o, n);
  if (!s) return null;
  const ids = Object.keys(s.wages);
  const lead = ids[0];
  const people = Object.fromEntries(ids.map((id) => [id, s.wages[id] - s.retention[id] + (s.transport[id] || 0)]));
  const retention = { ...s.retention };
  let materials = s.materials;
  let fee = s.fee;
  for (const c of cosOf(o, n)) {
    people[lead] = (people[lead] || 0) + c.labour - c.retention;
    retention[lead] = (retention[lead] || 0) + c.retention;
    materials += c.materials;
    fee += c.fee;
  }
  return { people, retention, materials, fee, retentionTotal: total(retention) };
};

// Stage n SUBMITTED -> RELEASED: one row per receiver; the retention stays held.
// A kenek share already released at a dispute (§3.6) is not paid twice.
export const releaseStage = (o, n, { at, by, reason } = {}) => {
  const s = stageOf(o, n);
  if (!s || s.state !== "SUBMITTED") return fail(o, "state");
  if (!isFunded(o, n)) return fail(o, "unfunded");
  const p = payoutOf(o, n);
  const early = s.dispute?.released || {};
  const rows = [
    ...Object.entries(p.people).map(([to, amount]) => ({ key: `${o.id}:stage:${n}:release:${to}`, kind: "stage_release", amount: amount - (early[to] || 0), at, to })),
    { key: `${o.id}:stage:${n}:release:store`, kind: "stage_release", amount: p.materials, at, to: "store" },
    { key: `${o.id}:stage:${n}:fee`, kind: "fee", amount: p.fee, at, to: "platform" },
  ];
  const m = applyMoves(o.escrow, rows);
  if (!m.ok) return fail(o, m.error);
  const r = moveStage({ ...o, escrow: m.escrow }, n, "RELEASED", { by, at, reason: reason || (by === "owner" ? "owner_confirmed" : "auto_release") });
  return r.ok ? done(setStage(r.order, n, { confirmedAt: by === "owner" ? at : null, releasedAt: at, by, retentionHeld: p.retentionTotal, retentionBy: p.retention })) : r;
};

// The Payment Partner reports the transfer: RELEASED -> PAID (-> RETENSI_DITAHAN
// when a retention is held), or the transfer failed: RELEASED -> HELD and every
// release row of the stage comes back as a payout_return row (F-18).
export const settlePayout = (o, n, { at, failed = false } = {}) => {
  const s = stageOf(o, n);
  if (!s || s.state !== "RELEASED") return fail(o, "state");
  if (failed) {
    const back = (o.escrow.ledger || []).filter((m) => m.key.startsWith(`${o.id}:stage:${n}:release:`) || m.key === `${o.id}:stage:${n}:fee`);
    const m = applyMoves(o.escrow, back.map((x) => ({ key: `${x.key}:return:${at}`, kind: "payout_return", amount: x.amount, at, to: x.to })));
    if (!m.ok) return fail(o, m.error);
    const r = moveStage({ ...o, escrow: m.escrow }, n, "HELD", { by: "system", at, reason: "payout_failed" });
    return r.ok ? done(setStage(r.order, n, { payoutFailedAt: at, releasedAt: null })) : r;
  }
  const steps = [["PAID", { by: "system", at, reason: "payout" }]];
  if (whole(s.retentionHeld) > 0) steps.push(["RETENSI_DITAHAN", { by: "system", at, reason: "retention" }]);
  const r = path(s, steps);
  return r.ok ? done(setStage(o, n, { state: r.escrow.state, log: r.escrow.log, paidAt: at })) : fail(o, r.error);
};

// Release + a successful payout in one step (the simulated Payment Partner).
export const releaseAndPay = (o, n, meta) => {
  const a = releaseStage(o, n, meta);
  return a.ok ? settlePayout(a.order, n, { at: meta.at }) : a;
};

// The homeowner confirms a stage before the last ("Cairkan sekarang", C-02).
export const confirmStage = (o, { n, now } = {}) => {
  const bad = midStage(o, n);
  if (bad) return fail(o, bad);
  const s = stageOf(o, n);
  if (s.state !== "SUBMITTED" || !s.proof) return fail(o, s.proof ? "state" : "no_proof");
  if (!(Number.isFinite(now) && now >= s.proof.at)) return fail(o, "early");
  if (!(now < s.autoReleaseAt)) return fail(o, "late");
  if (!isFunded(o, n)) return fail(o, "unfunded");
  return releaseAndPay(o, n, { at: now, by: "owner" });
};

// Homeowner silent for the class inspection window: stages before the last are
// released by the system AT their deadline (C-01; the last stage: lib/completion.js).
export const autoReleaseStages = (o, now) => {
  if (!hasStages(o)) return o;
  let x = o;
  for (const s of o.stages) {
    if (isLast(x, s.no) || s.state !== "SUBMITTED" || !(Number.isFinite(now) && now >= s.autoReleaseAt)) continue;
    const r = releaseAndPay(x, s.no, { at: s.autoReleaseAt, by: "system" });
    if (r.ok) x = r.order;
  }
  return x;
};

// Warranty ended without a claim: every stage holding a retention pays it to
// each person (RETENSI_DITAHAN -> RELEASED -> PAID).
export const releaseStageRetentions = (o, at) => {
  if (!hasStages(o)) return done(o);
  let x = o;
  for (const s of o.stages) {
    if (s.state !== "RETENSI_DITAHAN") continue;
    const rows = Object.entries(s.retentionBy || {}).map(([to, amount]) => ({ key: `${o.id}:stage:${s.no}:retention:${to}`, kind: "retention_release", amount, at, to }));
    const m = applyMoves(x.escrow, rows);
    if (!m.ok) return fail(o, m.error);
    const st = stageOf(x, s.no);
    const r = path(st, [["RELEASED", { by: "system", at, reason: "warranty_ended" }], ["PAID", { by: "system", at, reason: "payout" }]]);
    if (!r.ok) return fail(o, r.error);
    x = setStage({ ...x, escrow: m.escrow }, s.no, { state: r.escrow.state, log: r.escrow.log, retentionReleasedAt: at });
  }
  return done(x);
};

// Retention held right now (sum over stages in RETENSI_DITAHAN).
export const retentionHeld = (o) => (hasStages(o) ? o.stages.filter((s) => s.state === "RETENSI_DITAHAN").reduce((t, s) => t + whole(s.retentionHeld), 0) : 0);

// ---- Disputes and direct settlement (§2.4, §3.13) ---------------------------------------
// Only the disputed stage is frozen. Within it, the kenek's share (wage minus
// retention, plus transport) is NOT held: a complaint about the tukang's
// result never holds the kenek's sub-escrow (§3.6).
export const canDisputeStage = (o, n, now) => {
  const s = stageOf(o, n);
  if (!s) return false;
  if (s.state === "NEGOSIASI") return true;
  return s.state === "SUBMITTED" && Number.isFinite(now) && now < s.autoReleaseAt;
};

export const disputeStage = (o, { n, by, now, reason, photos = [] } = {}) => {
  if (!canDisputeStage(o, n, now)) return fail(o, "state");
  const s = stageOf(o, n);
  const r = moveStage(o, n, "DISPUTED", { by, at: now, reason: s.state === "NEGOSIASI" ? "negotiation_failed" : "dispute" });
  if (!r.ok) return r;
  const keneks = (o.deal?.persons || []).filter((p) => p.role === "kenek").map((p) => p.id);
  const released = Object.fromEntries(keneks.map((id) => [id, s.wages[id] - s.retention[id] + (s.transport[id] || 0)]).filter(([, v]) => v > 0));
  const m = applyMoves(r.order.escrow, Object.entries(released).map(([to, amount]) => ({ key: `${o.id}:stage:${n}:kenek:${to}`, kind: "stage_release", amount, at: now, to })));
  if (!m.ok) return fail(o, m.error);
  const frozen = s.amount - total(released);
  return done(setStage({ ...r.order, escrow: m.escrow }, n, { dispute: { by, at: now, reason, photos, released, frozen, status: "open" } }));
};

// Direct settlement (7 calendar days, §3.13): the inspection timer PAUSES.
export const openNegotiation = (o, { n, by, now } = {}, R = ORDER) => {
  const s = stageOf(o, n);
  if (!s || s.state !== "SUBMITTED" || !(Number.isFinite(now) && now < s.autoReleaseAt)) return fail(o, "state");
  const r = moveStage(o, n, "NEGOSIASI", { by, at: now, reason: "direct_settlement" });
  return r.ok ? done(setStage(r.order, n, { negotiation: { by, at: now, until: now + R.negotiationDays * DAY, left: s.autoReleaseAt - now } })) : r;
};

// An agreement is recorded: back to SUBMITTED, the timer resumes where it paused.
export const agreeNegotiation = (o, { n, by, now } = {}) => {
  const s = stageOf(o, n);
  if (!s || s.state !== "NEGOSIASI") return fail(o, "state");
  const r = moveStage(o, n, "SUBMITTED", { by, at: now, reason: "agreed" });
  return r.ok ? done(setStage(r.order, n, { autoReleaseAt: now + s.negotiation.left, negotiation: { ...s.negotiation, closedAt: now, result: "agreed" } })) : r;
};

// 7 days without agreement: escalates to mediation by itself.
export const sweepNegotiations = (o, now) => {
  if (!hasStages(o)) return o;
  let x = o;
  for (const s of o.stages) {
    if (s.state !== "NEGOSIASI" || !(now >= s.negotiation.until)) continue;
    const r = disputeStage(x, { n: s.no, by: "system", now: s.negotiation.until, reason: "negotiation_timeout" });
    if (r.ok) x = r.order;
  }
  return x;
};

// ---- Handover readiness --------------------------------------------------------------------
// The last stage may be handed over when every earlier stage is finished or
// parked in a dispute, and the last one is funded and started.
export const readyForHandover = (o) => {
  if (!hasStages(o)) return false;
  const N = o.stages.length;
  return o.stages.slice(0, N - 1).every((s) => isSettled(s) || PARKED.includes(s.state)) && isFunded(o, N) && Boolean(stageOf(o, N).startedAt);
};

// ---- Money view ---------------------------------------------------------------------------
// total = what the homeowner pays (buyer price + funded change orders);
// remaining = still in escrow (retention included) + not yet funded.
// people: paid out so far per receiver (each person's own rows).
const ENDED = ["CANCELLED", "REFUNDED", "EXPIRED", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"];
export const moneyOf = (o, { planned = 0 } = {}) => {
  const e = o?.escrow || { held: 0, ledger: [], state: "DRAFT" };
  const sum = (...kinds) => kinds.reduce((s, k) => s + sumOf(e, k), 0);
  const all = whole(o?.total);
  const funded = sum("deposit", "stage_fund", "topup");
  const released = sum("stage_release", "fee", "retention_release") - sum("payout_return");
  const returned = sum("refund", "forfeit_team", "forfeit_platform");
  const held = e.held;
  const retention = Math.min(held, retentionHeld(o));
  const k = o?.retention;
  const notFunded = ENDED.includes(e.state) ? 0 : Math.max(0, all - funded);
  const people = {};
  for (const m of e.ledger || []) {
    if (!m.to || !["stage_release", "retention_release", "forfeit_team", "payout_return"].includes(m.kind)) continue;
    people[m.to] = (people[m.to] || 0) + (m.kind === "payout_return" ? -m.amount : m.amount);
  }
  return {
    total: all, funded, released, returned, held, retention,
    heldNow: held - retention,
    retentionAmount: k ? k.amount : retention || whole(planned),
    retentionStatus: k ? k.status : retention ? "held" : "planned",
    retentionUntil: k ? (k.status === "held" ? k.until : k.releasedAt) : null,
    notFunded,
    remaining: held + notFunded,
    people,
  };
};
