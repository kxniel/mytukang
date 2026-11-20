// Completion and digital handover (spec .kiro/specs/completion-review/ A-E, G3-G4).
// Pure: each step takes an order and returns { ok, order, error }; a refused
// step returns the same order. Uses only the existing escrow edges:
//   HELD -> IN_PROGRESS (start, with before photos)
//   IN_PROGRESS -> SUBMITTED (tukang hands over: after photos, checklist, note)
//   SUBMITTED -> RELEASED -> PAID (homeowner confirms, or silence for the
//   inspection window of the work class: Ringan 24 h, Sedang 48 h, Berat 72 h)
//   IN_PROGRESS / SUBMITTED -> DISPUTED (either party, before the confirmation)
// The warranty retention (10% of the team wage) stays held after PAID and is
// released when the warranty ends without a claim. SIMULATION: no money moves.
import { ORDER } from "./config.js";
import { TRADES } from "../data/trades.js";
import { checklistForTrade } from "../data/checklists.js";
import {
  transition, statusOfState, applyMove, sumOf, isPhoto, isGps, isStamped, photoOf,
  hasStages, isFunded, setStage, lastStageNo, readyForHandover, moneyOf,
} from "./escrow/index.js";
import { newReviews, entriesOf, countedEntries } from "./review.js";
import { isoDay } from "./booking.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const PARTIES = ["owner", "tukang"];
const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);
const moved = (order, res) => (res.ok ? done({ ...order, escrow: res.escrow, status: statusOfState(res.escrow.state) }) : fail(order, res.error));

export const DISPUTE_REASONS = ["not_scope", "quality", "unfinished", "damage", "payment", "other"];
export const DISPUTE_PHOTOS_MAX = 4;

// ---- Photos (time + GPS stamped; demo GPS on screen) ----------------------
// The checks live in lib/escrow/stages.js (stage proof uses them too).
export { isPhoto, isGps, isStamped };

// ---- Checklist (B2) ---------------------------------------------------------
export const tradeOfSkill = (skill) => (TRADES.find((t) => t.skills.includes(skill)) || { id: "handyman" }).id;

// From Scope part 8 (orders booked from P8 on), else derived from the skill.
export const checklistOf = (o) => {
  const c = o?.scope?.completion?.checklist;
  return Array.isArray(c) && c.length ? c : checklistForTrade(tradeOfSkill(o?.skill));
};

const allTicked = (list, checks) => Array.isArray(checks) && list.every((id) => checks.includes(id));

// ---- Team wage and retention (C4-C5) ----------------------------------------
// Labour part of the deal frozen at booking, scaled with an accepted offer,
// never above the deal price. Orders without deal.labour: day wage x days.
export const teamWageOf = (o) => {
  const d = o?.deal || {};
  const price = whole(d.price);
  const base = whole(d.base) || price;
  const labour = Number.isFinite(d.labour) ? whole(d.labour) : whole(d.dayWage) * Math.max(1, Math.floor(o?.days) || 1);
  const scaled = base > 0 ? Math.round((labour * price) / base) : labour;
  return Math.min(price, scaled);
};

export const retentionOf = (o, R = ORDER) => Math.round((teamWageOf(o) * R.retentionPct) / 100);

// Inspection + auto-release timer of the job's locked work class (Keputusan
// Final C-01), frozen on the deal at booking. Unknown class: the longest window
// (the homeowner never loses inspection time).
export const inspectionHoursOf = (o, R = ORDER) => R.inspectionHours[o?.deal?.cls] ?? Math.max(...Object.values(R.inspectionHours));

const warrantyDaysOf = (o, R = ORDER) => o?.deal?.warrantyDays || R.warrantyDays[o?.deal?.cls] || R.warrantyDays.ringan;

// Money that should be in escrow for the deal but is not: recorded as funded
// at release, once. Only for orders stored before P9 (no stage plan); orders
// with stages fund every stage before it is worked (spec leaderboard-escrow B2).
export const owedOf = (o) => (hasStages(o) ? 0 : Math.max(0, whole(o.total) - sumOf(o.escrow, "deposit") - sumOf(o.escrow, "topup") - sumOf(o.escrow, "balance")));

// The order's money view with the planned retention before completion (B8).
export const moneyView = (o, R = ORDER) => moneyOf(o, { planned: retentionOf(o, R) });

// ---- Start with before photos (A1-A2) ----------------------------------------
export const startWork = (o, { now, before } = {}, R = ORDER) => {
  if (o?.escrow?.state !== "HELD") return fail(o, "state");
  if (!Array.isArray(before) || before.length < 1 || before.length > R.beforeMax || !before.every(isStamped)) return fail(o, "before");
  // Stage 1 must be funded before it is worked (spec leaderboard-escrow B2).
  if (hasStages(o) && !isFunded(o, 1)) return fail(o, "unfunded");
  const r = moved(o, transition(o.escrow, "IN_PROGRESS", { by: "tukang", at: now, reason: "start" }));
  if (!r.ok) return r;
  const next = { ...r.order, startedAt: now, work: { startedAt: now, before: before.map((p, i) => ({ id: `b${i + 1}`, ...photoOf(p) })) } };
  return done(hasStages(next) ? setStage(next, 1, { startedAt: now }) : next);
};

// ---- Submission by the tukang (B3-B4) ----------------------------------------
// after: [{ beforeId, src, at, gps, sameAngle }] one per before photo.
export const submitCompletion = (o, { now, after, checks, note } = {}, R = ORDER) => {
  if (o?.escrow?.state !== "IN_PROGRESS") return fail(o, "state");
  // The handover is the last stage: earlier stages released, the last funded and started.
  if (!readyForHandover(o)) return fail(o, "stages");
  const before = o.work?.before || [];
  if (!before.length) return fail(o, "no_before");
  const list = Array.isArray(after) ? after : [];
  const pairs = before.map((b) => list.filter((a) => a && a.beforeId === b.id));
  if (list.length !== before.length || pairs.some((p) => p.length !== 1) || !list.every(isStamped)) return fail(o, "photos");
  if (!list.every((a) => a.sameAngle === true)) return fail(o, "angle");
  const items = checklistOf(o);
  if (!allTicked(items, checks)) return fail(o, "checklist");
  const text = String(note ?? "").trim();
  if (!text || text.length > R.text.note) return fail(o, "note");
  const r = moved(o, transition(o.escrow, "SUBMITTED", { by: "tukang", at: now, reason: "handover" }));
  if (!r.ok) return r;
  const end = o.scope?.schedule?.end || o.date;
  return done({
    ...r.order,
    handedOverAt: now,
    completion: {
      submittedAt: now,
      inspectionHours: inspectionHoursOf(o, R),
      autoReleaseAt: now + inspectionHoursOf(o, R) * HOUR,
      after: pairs.map(([a]) => ({ beforeId: a.beforeId, ...photoOf(a), sameAngle: true })),
      checks: [...items],
      note: text,
      ownerChecks: null,
      handover: {
        orderId: o.id, checklist: [...items], pairs: before.length,
        tukang: { name: o.scope?.header?.tukang || "", at: now }, owner: null, system: null,
      },
      doneAt: null,
      by: null,
      onTime: typeof end === "string" && isoDay(now) <= end,
    },
  });
};

// ---- Release (homeowner confirmation or auto-release) (C3-C4, D1) --------------
const release = (o, { at, by, checks = null }, R = ORDER) => {
  let e = o.escrow;
  const owed = owedOf(o);
  if (owed > 0) {
    const m = applyMove(e, { key: `${o.id}:balance`, kind: "balance", amount: owed, at });
    if (!m.ok) return fail(o, m.error);
    e = m.escrow;
  }
  const hold = Math.min(e.held, retentionOf(o, R));
  const payout = e.held - hold;
  if (payout > 0) {
    const m = applyMove(e, { key: `${o.id}:release`, kind: "release", amount: payout, at });
    if (!m.ok) return fail(o, m.error);
    e = m.escrow;
  }
  const a = transition(e, "RELEASED", { by, at, reason: by === "owner" ? "owner_confirmed" : "auto_release" });
  if (!a.ok) return fail(o, a.error);
  const b = transition(a.escrow, "PAID", { by: "system", at, reason: "payout" });
  if (!b.ok) return fail(o, b.error);
  const c = o.completion;
  // The last stage: proof = the handover, confirmation = the homeowner (or the class-window release).
  const staged = hasStages(o) ? setStage(o, lastStageNo(o), { proof: { at: c.submittedAt, handover: true }, confirmedAt: at, releasedAt: at, by }) : o;
  return done({
    ...staged,
    escrow: b.escrow,
    status: statusOfState(b.escrow.state),
    lock: false,
    completion: {
      ...c,
      ownerChecks: checks ? [...checks] : null,
      handover: { ...c.handover, owner: by === "owner" ? { name: o.scope?.header?.owner || "", at } : null, system: by === "system" ? { at } : null },
      doneAt: at,
      by,
    },
    retention: {
      pct: R.retentionPct, base: teamWageOf(o), amount: hold,
      until: at + warrantyDaysOf(o, R) * DAY,
      status: hold > 0 ? "held" : "released", releasedAt: hold > 0 ? null : at,
    },
    reviews: newReviews(at, R),
  });
};

// The homeowner ticks the same checklist and signs (C2). After the deadline the
// sweep has released it already ("late").
export const confirmCompletion = (o, { now, checks } = {}, R = ORDER) => {
  if (o?.escrow?.state !== "SUBMITTED" || !o.completion) return fail(o, "state");
  if (!(now < o.completion.autoReleaseAt)) return fail(o, "late");
  if (!allTicked(checklistOf(o), checks)) return fail(o, "checklist");
  return release(o, { at: now, by: "owner", checks: checklistOf(o) }, R);
};

// Homeowner silent for the class inspection window (D1, C-01): released by the
// system AT the deadline.
export const autoRelease = (o, now, R = ORDER) => {
  if (o?.escrow?.state !== "SUBMITTED" || !o.completion) return fail(o, "state");
  if (!(Number.isFinite(now) && now >= o.completion.autoReleaseAt)) return fail(o, "early");
  return release(o, { at: o.completion.autoReleaseAt, by: "system" }, R);
};

// Warranty ended without a claim: the retention goes to the team (C4).
export const releaseRetention = (o, now) => {
  const k = o?.retention;
  if (o?.escrow?.state !== "PAID" || !k || k.status !== "held" || o.claim) return fail(o, "state");
  if (!(Number.isFinite(now) && now >= k.until)) return fail(o, "early");
  const m = applyMove(o.escrow, { key: `${o.id}:retention`, kind: "retention_release", amount: k.amount, at: k.until });
  if (!m.ok) return fail(o, m.error);
  return done({ ...o, escrow: m.escrow, retention: { ...k, status: "released", releasedAt: k.until } });
};

// ---- Dispute entry (E1-E2) ------------------------------------------------------
export const canDispute = (o, now) => {
  const s = o?.escrow?.state;
  if (s === "IN_PROGRESS") return true;
  return s === "SUBMITTED" && Boolean(o.completion) && now < o.completion.autoReleaseAt;
};

export const raiseDispute = (o, { by, reason, photos, now } = {}) => {
  if (!PARTIES.includes(by)) return fail(o, "party");
  if (!canDispute(o, now)) return fail(o, "state");
  if (!DISPUTE_REASONS.includes(reason)) return fail(o, "reason");
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > DISPUTE_PHOTOS_MAX || !photos.every(isStamped)) return fail(o, "photos");
  const from = o.escrow.state;
  const r = moved(o, transition(o.escrow, "DISPUTED", { by, at: now, reason: "dispute" }));
  if (!r.ok) return r;
  return done({ ...r.order, dispute: { by, reason, photos: photos.map(photoOf), at: now, from, status: "open" } });
};

// ---- Read helpers ---------------------------------------------------------------
export const isDone = (o) => o?.escrow?.state === "PAID" && Number.isFinite(o?.completion?.doneAt);
export const handoverOf = (o) => o?.completion?.handover || null;

// ---- Leaderboard inputs for P9 (G4) ------------------------------------------------
// Completed, paid orders in the window; quality uses the collusion-capped
// revealed reviews (the cap runs over the whole history first).
export const leaderboardInputs = (orders = [], tukangId, { now, R = ORDER } = {}) => {
  const from = now - R.leaderboardDays * DAY;
  const inWin = (t) => Number.isFinite(t) && t > from && t <= now;
  const mine = orders.filter((o) => o && o.tukangId === tukangId);
  const fin = mine.filter((o) => isDone(o) && inWin(o.completion.doneAt));
  const onTime = fin.filter((o) => o.completion.onTime).length;
  const q = countedEntries(entriesOf(orders), R.collusion).filter((e) => e.tukangId === tukangId && inWin(e.at));
  return {
    completed: fin.length,
    onTime,
    onTimeRate: fin.length ? onTime / fin.length : null,
    quality: { sum: q.reduce((s, e) => s + e.stars, 0), n: q.length },
    disputes: mine.filter((o) => o.dispute && inWin(o.dispute.at)).length,
  };
};
