// Stage funding (spec .kiro/specs/leaderboard-escrow/ B1-B5, B8, C1-C4). Pure.
// Every stage is funded into escrow BEFORE it is worked and released only
// after progress proof + the homeowner's confirmation. Stage 1 = the deposit,
// so paying the deposit funds stage 1. The last stage is the P8 handover
// (lib/completion.js). Stages live inside IN_PROGRESS: the escrow state
// machine does not change. Funding is always read from the ledger, never
// from a flag. SIMULATION: no money moves.
import { ORDER } from "../config.js";
import { applyMove, sumOf } from "./ledger.js";

const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

// ---- Photos (time + GPS stamped; shared with lib/completion.js) -------------
export const isPhoto = (v) => typeof v === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(v);
export const isGps = (g) => Boolean(g) && Number.isFinite(g.lat) && Number.isFinite(g.lng) && Math.abs(g.lat) <= 90 && Math.abs(g.lng) <= 180;
export const isStamped = (p) => Boolean(p) && isPhoto(p.src) && Number.isFinite(p.at) && isGps(p.gps);
export const photoOf = (p) => ({ src: p.src, at: p.at, gps: { lat: p.gps.lat, lng: p.gps.lng } });

// ---- Plan (B1) ----------------------------------------------------------------
// -> amounts that sum to the total. Held in full: one stage. Otherwise stage 1
// = the deposit, the rest split over 1 stage (or 2 from threeFromDays days).
export const stagePlan = ({ total, deposit, full = false, days = 1 } = {}, R = ORDER.stages) => {
  const t = whole(total);
  const d = Math.min(t, whole(deposit));
  if (!t) return [];
  if (full || d <= 0 || d >= t) return [t];
  const rest = t - d;
  const n = Math.max(1, Math.min(R.maxStages - 1, Number(days) >= R.threeFromDays ? 2 : 1));
  const part = Math.floor(rest / n);
  return [d, ...Array.from({ length: n }, (_, i) => (i === n - 1 ? rest - part * (n - 1) : part))];
};

export const newStages = (amounts = []) => amounts.map((amount, i) => ({
  no: i + 1, amount, startedAt: null, proof: null, confirmedAt: null, releasedAt: null,
}));

// Orders stored before P9 have no plan and keep the P8 flow.
export const hasStages = (o) => Array.isArray(o?.stages) && o.stages.length > 0;
export const lastStageNo = (o) => (hasStages(o) ? o.stages.length : 0);
export const stageOf = (o, n) => (hasStages(o) ? o.stages.find((s) => s.no === n) || null : null);

const cumulative = (o, n) => o.stages.slice(0, n).reduce((s, x) => s + x.amount, 0);

// Money that funds the stage plan: the deposit + stage funding rows.
export const fundedBase = (o) => sumOf(o?.escrow, "deposit") + sumOf(o?.escrow, "stage_fund");

export const isFunded = (o, n) => hasStages(o) && Number.isInteger(n) && n >= 1 && n <= o.stages.length && fundedBase(o) >= cumulative(o, n);

export const nextUnfunded = (o) => (hasStages(o) ? o.stages.find((s) => !isFunded(o, s.no))?.no ?? null : null);

// The open stage: the first one not released yet (null when all are).
export const currentStage = (o) => (hasStages(o) ? o.stages.find((s) => !s.releasedAt) || null : null);

// What funding stage n moves (0 when already funded).
export const fundAmountOf = (o, n) => (hasStages(o) ? Math.max(0, cumulative(o, n) - fundedBase(o)) : 0);

export const setStage = (o, n, patch) => ({ ...o, stages: o.stages.map((s) => (s.no === n ? { ...s, ...patch } : s)) });

// ---- Funding (B2, C1) -------------------------------------------------------------
// Only the first unfunded stage, while HELD or IN_PROGRESS (a dispute freezes it).
export const fundStage = (o, { n, now } = {}) => {
  if (!hasStages(o)) return fail(o, "no_stages");
  const key = `${o.id}:stage:${n}:fund`;
  if ((o.escrow?.ledger || []).some((m) => m.key === key)) return { ...done(o), replay: true };
  if (!["HELD", "IN_PROGRESS"].includes(o.escrow?.state)) return fail(o, "state");
  if (n !== nextUnfunded(o)) return fail(o, "order");
  const m = applyMove(o.escrow, { key, kind: "stage_fund", amount: fundAmountOf(o, n), at: now });
  if (!m.ok) return fail(o, m.error);
  return done(setStage({ ...o, escrow: m.escrow }, n, { fundedAt: now }));
};

// ---- Stages before the last (B3, B5) ------------------------------------------------
const midStage = (o, n) => {
  if (!hasStages(o)) return "no_stages";
  if (o.escrow?.state !== "IN_PROGRESS") return "state";
  if (!Number.isInteger(n) || n < 1 || n >= o.stages.length) return "stage";
  return null;
};

// Stage n >= 2 starts after stage n-1 is released, and only when funded.
export const startStage = (o, { n, now } = {}) => {
  if (!hasStages(o)) return fail(o, "no_stages");
  if (o.escrow?.state !== "IN_PROGRESS") return fail(o, "state");
  const s = stageOf(o, n);
  if (!s || n < 2) return fail(o, "stage");
  if (s.startedAt) return fail(o, "already");
  if (!stageOf(o, n - 1)?.releasedAt) return fail(o, "previous");
  if (!(Number.isFinite(now) && now >= stageOf(o, n - 1).releasedAt)) return fail(o, "early");
  if (!isFunded(o, n)) return fail(o, "unfunded");
  return done(setStage(o, n, { startedAt: now }));
};

// The tukang's progress proof: at least one stamped photo (max ORDER.beforeMax).
export const submitStageProof = (o, { n, now, photos } = {}, R = ORDER) => {
  const bad = midStage(o, n);
  if (bad) return fail(o, bad);
  const s = stageOf(o, n);
  if (!s.startedAt) return fail(o, "not_started");
  if (s.proof) return fail(o, "already");
  if (!(Number.isFinite(now) && now >= s.startedAt)) return fail(o, "early");
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > R.beforeMax || !photos.every(isStamped)) return fail(o, "photos");
  return done(setStage(o, n, { proof: { at: now, photos: photos.map(photoOf) } }));
};

// The homeowner confirms: one stage_release movement of the stage amount.
export const confirmStage = (o, { n, now } = {}) => {
  const bad = midStage(o, n);
  if (bad) return fail(o, bad);
  const s = stageOf(o, n);
  if (!s.proof) return fail(o, "no_proof");
  if (s.confirmedAt) return fail(o, "already");
  if (!(Number.isFinite(now) && now >= s.proof.at)) return fail(o, "early");
  if (!isFunded(o, n)) return fail(o, "unfunded");
  const m = applyMove(o.escrow, { key: `${o.id}:stage:${n}:release`, kind: "stage_release", amount: s.amount, at: now });
  if (!m.ok) return fail(o, m.error);
  return done(setStage({ ...o, escrow: m.escrow }, n, { confirmedAt: now, releasedAt: now }));
};

// The last stage may be handed over only when every earlier stage is released
// and the last one is funded and started (checked by submitCompletion).
export const readyForHandover = (o) => {
  if (!hasStages(o)) return true;
  const N = o.stages.length;
  return o.stages.slice(0, N - 1).every((s) => s.releasedAt) && isFunded(o, N) && Boolean(stageOf(o, N).startedAt);
};

// ---- Money view (B8, C3) ------------------------------------------------------------
// total = the deal price + funded change orders (order.total); remaining =
// still in escrow (retention included) + not yet funded. planned: the retention
// that will be kept at completion (shown before it exists).
const ENDED = ["CANCELLED", "REFUNDED", "EXPIRED"];
export const moneyOf = (o, { planned = 0 } = {}) => {
  const e = o?.escrow || { held: 0, ledger: [], state: "DRAFT" };
  const sum = (...kinds) => kinds.reduce((s, k) => s + sumOf(e, k), 0);
  const total = whole(o?.total);
  const funded = sum("deposit", "stage_fund", "topup", "balance");
  const released = sum("stage_release", "release", "retention_release");
  const returned = sum("refund", "forfeit_team", "forfeit_platform");
  const held = e.held;
  const k = o?.retention;
  const retention = k?.status === "held" ? Math.min(held, k.amount) : 0;
  const notFunded = ENDED.includes(e.state) ? 0 : Math.max(0, total - funded);
  return {
    total, funded, released, returned, held, retention,
    heldNow: held - retention,
    retentionAmount: k ? k.amount : whole(planned),
    retentionStatus: k ? k.status : "planned",
    retentionUntil: k ? (k.status === "held" ? k.until : k.releasedAt) : null,
    notFunded,
    remaining: held + notFunded,
  };
};
