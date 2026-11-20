// Completion and digital handover (spec .kiro/specs/completion-review/ A-E,
// G3-G4; Keputusan Final v1.1 §2.9, C-01, C-06, C-10). Pure: each step takes
// an order and returns { ok, order, error }; a refused step returns the same
// order. The handover is the LAST stage:
//   HELD -> IN_PROGRESS (start, with before photos; Stage 1 fully funded)
//   IN_PROGRESS -> SUBMITTED (tukang hands over: after photos, checklist, note)
//   SUBMITTED -> RELEASED -> PAID -> RETENSI_DITAHAN (homeowner confirms, or
//   silence for the inspection window of the work class: 24 / 48 / 72 h)
//   SUBMITTED -> DISPUTED (either party, during the inspection period)
//   RETENSI_DITAHAN -> RELEASED -> PAID (the warranty ended without a claim)
// The warranty retention (10% of each person's wage) is carved out at every
// stage release (lib/escrow/stages.js). SIMULATION: no money moves.
import { ORDER } from "./config.js";
import { TRADES } from "../data/trades.js";
import { checklistForTrade } from "../data/checklists.js";
import {
  transition, path, statusOfState, isPhoto, isGps, isStamped, photoOf, DONE_STATES,
  hasStages, isFunded, setStage, lastStageNo, stageOf, moveStage, markFunded, readyForHandover, moneyOf,
  releaseStage, settlePayout, releaseStageRetentions, retentionHeld, canDisputeStage, disputeStage,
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

// ---- Team wage, retention and warranty (C-05, C-06, C-10) -----------------------
export const teamWageOf = (o) => whole(o?.deal?.teamWage ?? o?.deal?.labour);

// The retention that the whole order will keep (every stage's share).
export const retentionOf = (o) => (hasStages(o) ? o.stages.reduce((t, s) => t + Object.values(s.retention || {}).reduce((a, v) => a + whole(v), 0), 0) : 0);

// Inspection + auto-release timer of the job's locked work class (Keputusan
// Final C-01), frozen on the deal at booking. Unknown class: the longest window
// (the homeowner never loses inspection time).
export const inspectionHoursOf = (o, R = ORDER) => R.inspectionHours[o?.deal?.cls] ?? Math.max(...Object.values(R.inspectionHours));

// Warranty days (C-10): the per-class warranty (C-05) and the per-category
// warranty; when both apply the LONGER one wins (provisional - field verification).
export const warrantyFor = ({ cls, trade }, R = ORDER) => {
  const byClass = R.warrantyDays[cls] ?? R.warrantyDays.ringan;
  const byTrade = R.warrantyByTrade[trade] ?? 0;
  return { warrantyDays: Math.max(byClass, byTrade), warrantyClassDays: byClass, warrantyTradeDays: byTrade || null };
};

const warrantyDaysOf = (o, R = ORDER) => o?.deal?.warrantyDays || warrantyFor({ cls: o?.deal?.cls, trade: o?.deal?.trade }, R).warrantyDays;

// The order's money view with the planned retention before completion (B8).
export const moneyView = (o) => moneyOf(o, { planned: retentionOf(o) });

// ---- Start with before photos (A1-A2) ----------------------------------------
// Stage 1 must be fully funded first: the deposit counts toward it and the
// homeowner tops up the shortfall (§2.10 step 3, §3.14 preflight).
export const startWork = (o, { now, before } = {}, R = ORDER) => {
  if (o?.escrow?.state !== "HELD") return fail(o, "state");
  if (!Array.isArray(before) || before.length < 1 || before.length > R.beforeMax || !before.every(isStamped)) return fail(o, "before");
  if (!hasStages(o) || !isFunded(o, 1)) return fail(o, "unfunded");
  const r = moved(o, transition(o.escrow, "IN_PROGRESS", { by: "tukang", at: now, reason: "start" }));
  if (!r.ok) return r;
  const s1 = moveStage(markFunded(r.order, now), 1, "IN_PROGRESS", { by: "tukang", at: now, reason: "start" });
  if (!s1.ok) return fail(o, s1.error);
  return done(setStage({ ...s1.order, startedAt: now, work: { startedAt: now, before: before.map((p, i) => ({ id: `b${i + 1}`, ...photoOf(p) })) } }, 1, { startedAt: now }));
};

// ---- Submission by the tukang (B3-B4) ----------------------------------------
// after: [{ beforeId, src, at, gps, sameAngle }] one per before photo.
export const submitCompletion = (o, { now, after, checks, note } = {}, R = ORDER) => {
  if (o?.escrow?.state !== "IN_PROGRESS") return fail(o, "state");
  // The handover is the last stage: earlier stages finished, the last funded and started.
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
  const N = lastStageNo(o);
  const autoAt = now + inspectionHoursOf(o, R) * HOUR;
  const st = moveStage(r.order, N, "SUBMITTED", { by: "tukang", at: now, reason: "handover" });
  if (!st.ok) return fail(o, st.error);
  const end = o.scope?.schedule?.end || o.date;
  return done({
    ...setStage(st.order, N, { proof: { at: now, handover: true }, autoReleaseAt: autoAt }),
    handedOverAt: now,
    completion: {
      submittedAt: now,
      inspectionHours: inspectionHoursOf(o, R),
      autoReleaseAt: autoAt,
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
// The last stage is released per person minus its retention and paid; the
// order follows: SUBMITTED -> RELEASED -> PAID -> RETENSI_DITAHAN.
const release = (o, { at, by, checks = null }, R = ORDER) => {
  const N = lastStageNo(o);
  const a = releaseStage(o, N, { at, by });
  if (!a.ok) return fail(o, a.error);
  const b = settlePayout(a.order, N, { at });
  if (!b.ok) return fail(o, b.error);
  const kept = retentionHeld(b.order);
  const steps = [["RELEASED", { by, at, reason: by === "owner" ? "owner_confirmed" : "auto_release" }], ["PAID", { by: "system", at, reason: "payout" }]];
  if (kept > 0) steps.push(["RETENSI_DITAHAN", { by: "system", at, reason: "retention" }]);
  const e = path(b.order.escrow, steps);
  if (!e.ok) return fail(o, e.error);
  const c = o.completion;
  return done({
    ...b.order,
    escrow: e.escrow,
    status: statusOfState(e.escrow.state),
    lock: false,
    completion: {
      ...c,
      ownerChecks: checks ? [...checks] : null,
      handover: { ...c.handover, owner: by === "owner" ? { name: o.scope?.header?.owner || "", at } : null, system: by === "system" ? { at } : null },
      doneAt: at,
      by,
    },
    retention: {
      pct: R.retentionPct, base: teamWageOf(o), amount: kept,
      until: at + warrantyDaysOf(o, R) * DAY,
      status: kept > 0 ? "held" : "released", releasedAt: kept > 0 ? null : at,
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

// Warranty ended without a claim: every stage's retention goes to each person
// (C-06); the order moves RETENSI_DITAHAN -> RELEASED -> PAID.
export const releaseRetention = (o, now) => {
  const k = o?.retention;
  if (!k || k.status !== "held" || o.claim) return fail(o, "state");
  if (!(Number.isFinite(now) && now >= k.until)) return fail(o, "early");
  const r = releaseStageRetentions(o, k.until);
  if (!r.ok) return r;
  let e = r.order.escrow;
  if (e.state === "RETENSI_DITAHAN") {
    const m = path(e, [["RELEASED", { by: "system", at: k.until, reason: "warranty_ended" }], ["PAID", { by: "system", at: k.until, reason: "payout" }]]);
    if (!m.ok) return fail(o, m.error);
    e = m.escrow;
  }
  return done({ ...r.order, escrow: e, status: statusOfState(e.state), retention: { ...k, status: "released", releasedAt: k.until } });
};

// ---- Dispute entry (E1-E2, §2.4, §3.13) ------------------------------------------
// Disputes open from a SUBMITTED stage during its inspection period (or from
// direct settlement). Only that stage is frozen; for the last stage the order
// moves to DISPUTED too.
const disputable = (o, now) => (hasStages(o) ? o.stages.find((s) => canDisputeStage(o, s.no, now)) || null : null);
export const canDispute = (o, now) => Boolean(disputable(o, now));

export const raiseDispute = (o, { by, reason, photos, now, n } = {}) => {
  if (!PARTIES.includes(by)) return fail(o, "party");
  const s = Number.isInteger(n) ? stageOf(o, n) : disputable(o, now);
  if (!s || !canDisputeStage(o, s.no, now)) return fail(o, "state");
  if (!DISPUTE_REASONS.includes(reason)) return fail(o, "reason");
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > DISPUTE_PHOTOS_MAX || !photos.every(isStamped)) return fail(o, "photos");
  const from = o.escrow.state;
  const d = disputeStage(o, { n: s.no, by, now, reason, photos: photos.map(photoOf) });
  if (!d.ok) return d;
  const record = { by, reason, photos: photos.map(photoOf), at: now, from, stage: s.no, status: "open" };
  if (s.no !== lastStageNo(o)) return done({ ...d.order, dispute: record });
  const r = moved(d.order, transition(d.order.escrow, "DISPUTED", { by, at: now, reason: "dispute" }));
  return r.ok ? done({ ...r.order, dispute: record }) : fail(o, r.error);
};

// ---- Read helpers ---------------------------------------------------------------
export const isDone = (o) => DONE_STATES.includes(o?.escrow?.state) && Number.isFinite(o?.completion?.doneAt);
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
