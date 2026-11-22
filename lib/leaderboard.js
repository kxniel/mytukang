// Leaderboard per kabupaten/kota and per skill (spec .kiro/specs/leaderboard-escrow/ A1-A8).
// Pure: no storage, no DOM, no clock (now comes in). Never a national rank:
// every board is one city AND one skill.
// A job fact: { id, tukangId, skill, doneAt, completed, paid, stars|null,
//   onTime, honest, clean, responseHours }
// Only completed AND paid facts are inputs. Each component starts at the start
// score (50) and is smoothed towards it by priorJobs pseudo-jobs, so a tukang
// without counted jobs scores exactly 50, never 0.
// Gate (Keputusan Final v1.1 E-22): a tukang is RANKED only with >= 5 counted
// jobs from >= 3 different homeowners in the window. Jobs of one
// homeowner-tukang pair beyond the collusion cap (3 per pair per 90 days, the
// review module's capPairs) count for nothing: not the gate, not any score part.
// Below the gate a tukang is not on the board; their own view shows progress.
import { LEADERBOARD, ORDER, MATCHING } from "./config.js";
import { isDone } from "./completion.js";
import { DONE_STATES } from "./escrow/index.js";
import { isRevealed, capPairs } from "./review.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;

export const COMPONENTS = ["quality", "punctuality", "honesty", "warranty", "response"];

// A job counts only when it is completed AND paid (A4).
export const eligible = (f) => Boolean(f) && f.completed === true && f.paid === true && Number.isFinite(f.doneAt);

// ---- Facts from a stored order (P8 inputs) ----------------------------------
// counted: ids of orders whose review counts after the collusion cap (P8);
// a review outside it gives no quality input (the job still counts otherwise).
export const factOf = (o, { counted = null } = {}) => {
  if (!o || !o.tukangId) return null;
  const doneAt = o.completion?.doneAt;
  const done = isDone(o);
  const ledger = o.escrow?.ledger || [];
  const paidOut = ledger.filter((m) => ["stage_release", "retention_release"].includes(m.kind)).reduce((s, m) => s + m.amount, 0);
  const agreed = Number(o.total) || 0;
  const openCo = (o.changeOrders || []).some((c) => ["proposed", "noted", "approved"].includes(c.status));
  const review = isRevealed(o) && o.reviews?.tukang && (!counted || counted.has(o.id)) ? o.reviews.tukang.stars : null;
  const approved = o.approvals?.tukang?.at;
  return {
    id: o.id,
    tukangId: o.tukangId,
    ownerId: o.ownerId || o.scope?.header?.owner || null,
    skill: o.skill,
    doneAt: Number.isFinite(doneAt) ? doneAt : null,
    completed: done,
    paid: done && DONE_STATES.includes(o.escrow.state),
    stars: Number.isInteger(review) ? review : null,
    onTime: Boolean(o.completion?.onTime),
    honest: paidOut <= agreed && !openCo,
    clean: !o.dispute && !o.claim,
    responseHours: Number.isFinite(approved) && Number.isFinite(o.createdAt) ? Math.max(0, (approved - o.createdAt) / HOUR) : null,
  };
};

// ---- Pair cap (E-22) ------------------------------------------------------------
// Eligible facts minus the jobs of one pair beyond the cap. The cap runs over
// the whole history of the pair (as for ratings, P8), across skills: it is about
// the homeowner-tukang pair, not the trade. A fact without an owner is one
// unknown pair (capped together) and never counts as a different homeowner.
export const cappedFacts = (facts = [], C = ORDER.collusion) => {
  const entries = facts.filter(eligible).map((f) => ({ id: f.id, ownerId: f.ownerId ?? null, tukangId: f.tukangId, at: f.doneAt, fact: f }));
  return capPairs(entries, C).map((e) => e.fact);
};

// ---- Inputs (A3, A4, E-22) -------------------------------------------------------
export const inputsFor = (facts = [], tukangId, skill, now, L = LEADERBOARD, C = ORDER.collusion) => {
  const from = now - L.windowDays * DAY;
  return cappedFacts(facts, C).filter((f) => f.tukangId === tukangId && f.skill === skill && f.doneAt > from && f.doneAt <= now);
};

// Progress toward the gate, on the capped inputs of one board.
export const gateOf = (inputs = [], L = LEADERBOARD) => {
  const jobs = inputs.length;
  const owners = new Set(inputs.map((f) => f.ownerId).filter((x) => typeof x === "string" && x)).size;
  return { jobs, owners, needJobs: L.gate.minJobs, needOwners: L.gate.minOwners, ranked: jobs >= L.gate.minJobs && owners >= L.gate.minOwners };
};

const clamp01 = (x) => Math.max(0, Math.min(1, x));

// How far a tukang is toward the E-22 gate, 0..1 (the leaderboard's own-row
// progress bar, K-14): the mean of the two parts, each capped at its need.
export const gateShare = (g) => {
  if (!g || !(g.needJobs > 0) || !(g.needOwners > 0)) return 0;
  return (Math.min(g.jobs, g.needJobs) / g.needJobs + Math.min(g.owners, g.needOwners) / g.needOwners) / 2;
};

// Value of one fact for one component, 0..1 (null = no input for it).
export const valueOf = (f, c, L = LEADERBOARD) => {
  if (c === "quality") return Number.isInteger(f.stars) && f.stars >= 1 && f.stars <= 5 ? (f.stars - 1) / 4 : null;
  if (c === "punctuality") return f.onTime ? 1 : 0;
  if (c === "honesty") return f.honest ? 1 : 0;
  if (c === "warranty") return f.clean ? 1 : 0;
  if (c === "response") return Number.isFinite(f.responseHours) ? clamp01(1 - f.responseHours / L.responseHours) : null;
  return null;
};

// One component, 0..100 (no input = the start score 50, E-25).
// Quality uses the E-14 Bayesian rating (sum of stars + 3.5 x 5) / (reviews + 5),
// scaled (rating - 1) / 4 like the ranking (E-11); the other components are
// smoothed towards the start score by priorJobs pseudo-jobs (proposal).
export const componentOf = (inputs, c, L = LEADERBOARD, M = MATCHING) => {
  if (c === "quality") {
    const stars = inputs.map((f) => f.stars).filter((x) => Number.isInteger(x) && x >= 1 && x <= 5);
    if (!stars.length) return L.startScore;
    const bayes = (stars.reduce((t, x) => t + x, 0) + M.priors.stars * M.bayesReviews) / (stars.length + M.bayesReviews);
    return (100 * (bayes - 1)) / 4;
  }
  const vals = inputs.map((f) => valueOf(f, c, L)).filter((v) => v !== null);
  const k = L.priorJobs;
  return (100 * vals.reduce((s, v) => s + v, 0) + L.startScore * k) / (vals.length + k);
};

export const scoreOf = (inputs, L = LEADERBOARD) => {
  const components = Object.fromEntries(COMPONENTS.map((c) => [c, componentOf(inputs, c, L)]));
  const score = COMPONENTS.reduce((s, c) => s + L.weights[c] * components[c], 0);
  return { score: Math.min(100, Math.max(0, score)), components, jobs: inputs.length };
};

// "Tukang Baru": never a completed, paid job (any skill, any time) (A6).
export const isNew = (facts = [], tukangId) => !facts.some((f) => eligible(f) && f.tukangId === tukangId);

export const standingOf = (tukang, skill, facts, now, L = LEADERBOARD) => {
  const inputs = inputsFor(facts, tukang.id, skill, now, L);
  const gate = gateOf(inputs, L);
  return { tukang, skill, ...scoreOf(inputs, L), isNew: isNew(facts, tukang.id), ranked: gate.ranked, gate };
};

// ---- Boards (A1) -----------------------------------------------------------------
// The domicile is the tukang's kabupaten/kota (`city`).
export const cities = (tukang = []) => [...new Set(tukang.map((t) => t.city).filter(Boolean))];

export const skillsIn = (city, tukang = []) => [...new Set(tukang.filter((t) => t.city === city).flatMap((t) => t.skills || []))];

export const board = ({ city, skill, tukang = [], facts = [], now }, L = LEADERBOARD) => {
  if (!city || !skill) return [];
  return tukang
    .filter((t) => t.city === city && (t.skills || []).includes(skill))
    .map((t) => standingOf(t, skill, facts, now, L))
    .filter((row) => row.ranked)
    .sort((a, b) => b.score - a.score || b.jobs - a.jobs || a.tukang.name.localeCompare(b.tukang.name))
    .map((row, i) => ({ ...row, rank: i + 1 }));
};

// The standing of one tukang on the board of its city and its first skill:
// its rank when it passes the gate, else its progress toward it.
export const rankOf = (t, { tukang = [], facts = [], now, skill = t?.skills?.[0] } = {}, L = LEADERBOARD) => {
  if (!t?.city || !skill) return null;
  const own = standingOf(t, skill, facts, now, L);
  const rows = board({ city: t.city, skill, tukang, facts, now }, L);
  const row = rows.find((r) => r.tukang.id === t.id);
  return {
    ranked: Boolean(row), rank: row ? row.rank : null, total: rows.length,
    city: t.city, skill, score: own.score, isNew: own.isNew, progress: own.gate,
  };
};
