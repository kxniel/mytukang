// Strike ladder (Keputusan Final v1.1 B-18, B-19, B-20, B-27; spec
// .kiro/specs/p12-residuals/ R6). Pure.
// Strikes inside the last windowDays (90) count. The step is the number of
// counted strikes, and each step's effects start at that strike's time:
//   1st: a written warning;
//   2nd: ranking -0,10 for 30 days + no new jobs for 3 days (B-27);
//   3rd: no new jobs for 14 days + a review (B-18 stop until reviewed; the
//        review SLA is 3 working days, B-19; the tukang may appeal).
// The Final's B-27 demotion lasts 30 days (the P12 brief said 90; the Final
// wins, reported in STATUS.md). Strikes the app records are the B-10 worker
// cancellations, which is what B-27 counts.
import { STRIKES } from "./config.js";

const DAY = 86400000;

// strikes: [{ at, ... }] (any order). -> the standing at `now`.
export const ladderOf = (strikes = [], now = Date.now(), R = STRIKES) => {
  const from = now - R.windowDays * DAY;
  const list = strikes.filter((s) => s && Number.isFinite(s.at) && s.at > from && s.at <= now).sort((a, b) => a.at - b.at);
  const count = list.length;
  const step = Math.min(3, count);
  const at = (k) => list[k - 1]?.at;
  const demotion = count >= 2 && now < at(2) + R.demotionDays * DAY ? { amount: R.demotion, until: at(2) + R.demotionDays * DAY } : null;
  const bars = [2, 3].filter((k) => count >= k).map((k) => at(k) + R.barDays[k] * DAY).filter((t) => now < t);
  const barUntil = bars.length ? Math.max(...bars) : null;
  return { count, step, warning: count >= 1, demotion, barUntil, review: count >= 3, lastAt: count ? at(count) : null };
};

export const isBarred = (ladder, now) => Boolean(ladder?.barUntil) && now < ladder.barUntil;

// The ranking adjustment of the standing (0 or -demotion).
export const demotionOf = (ladder) => (ladder?.demotion ? ladder.demotion.amount : 0);

// Strikes recorded on stored orders for one tukang (B-10 cancellations).
export const strikesFor = (orders = [], tukangId) => orders.filter((o) => o?.cancel?.strike && o.cancel.strike.tukangId === tukangId).map((o) => o.cancel.strike);

// Which step a strike recorded at `at` was (1-based, within its own window).
export const stepAt = (strikes = [], at, R = STRIKES) => ladderOf(strikes, at, R).step;

// ---- Cross-side sanctions (Keputusan §3.29; spec direction-c-implementation R11) ----
// ONE place computes the standing of both sides of an account. The class of a
// code decides which sides it reaches; §1.2 / §1.15 decide the penalty (§3.29,
// owner decision Q2). The classification table was ratified by the project
// owner on 22 Nov 2026, including S-19, S-21, S-22, S-23, S-25, S-30 and S-33
// (Service, homeowner side). An event with a code outside the table is ignored
// and reported in `unknown`.
//   class: "service" (only the side that earned it) | "fraud" (both sides) |
//          "safety" (closure, of the side or of both)
//   effect: "money" (no account effect) | "strike" (`strikes` at once, default
//           1) | "warn" (a warning first, then 1 strike, see escalates) |
//           "light" (B-28) | "noshow" (B-17) | "close"
//   evidence: a "warn" code that escalates at once when the event carries
//           evidence (S-19: a report with chat evidence).
export const CODES = {
  "B-03": { class: "service", side: "tukang", effect: "money" },
  "B-04": { class: "service", side: "tukang", effect: "money" },
  "B-05": { class: "service", side: "tukang", effect: "strike" },
  "B-09": { class: "service", side: "tukang", effect: "strike" },
  "B-10": { class: "service", side: "tukang", effect: "strike" },
  "B-25": { class: "service", side: "tukang", effect: "strike" },
  "B-28": { class: "service", side: "tukang", effect: "light" },
  "B-12": { class: "service", side: "homeowner", effect: "money" },
  "B-13": { class: "service", side: "homeowner", effect: "money" },
  "B-15": { class: "service", side: "homeowner", effect: "money" },
  "S-17": { class: "service", side: "homeowner", effect: "money" },
  "B-17": { class: "service", side: "homeowner", effect: "noshow" },
  "S-11": { class: "service", side: "homeowner", effect: "strike" },
  "S-12": { class: "service", side: "homeowner", effect: "strike" },
  "S-14": { class: "service", side: "homeowner", effect: "warn" }, // owner decision 22 Nov 2026: warning first (§1.15)
  "S-16": { class: "service", side: "homeowner", effect: "strike" },
  "S-24": { class: "service", side: "homeowner", effect: "strike" },
  "S-28": { class: "service", side: "homeowner", effect: "strike" },
  "S-34": { class: "service", side: "homeowner", effect: "warn" }, // owner decision 22 Nov 2026: warning first (§1.15)
  // Ratified 22 Nov 2026 (§3.29), penalties per §1.15:
  "S-21": { class: "service", side: "homeowner", effect: "strike" }, // + the B-13 penalty (money, at the cancellation)
  "S-22": { class: "service", side: "homeowner", effect: "strike" },
  "S-33": { class: "service", side: "homeowner", effect: "strike" },
  "S-25": { class: "service", side: "homeowner", effect: "strike", strikes: 2 },
  "S-19": { class: "service", side: "homeowner", effect: "warn", evidence: true },
  "S-23": { class: "service", side: "homeowner", effect: "warn" },
  "S-30": { class: "service", side: "homeowner", effect: "warn" },
  "S-13": { class: "fraud", effect: "strike" },
  "S-15": { class: "fraud", effect: "strike" },
  "S-26": { class: "fraud", effect: "strike" },
  "S-27": { class: "fraud", effect: "strike" },
  "S-29": { class: "fraud", effect: "strike" },
  "S-32": { class: "fraud", effect: "strike" },
  "S-31": { class: "fraud", effect: "close", both: true },
  "S-20": { class: "safety", effect: "close", both: true },
};

const SIDE_NAMES = ["homeowner", "tukang"];
const other = (s) => (s === "tukang" ? "homeowner" : "tukang");

// Mon-Fri working days after `ms` (the review SLA, B-19 / S-03). Public
// holidays are not modelled here.
const addWorkdays = (ms, n) => {
  let t = ms;
  for (let k = 0; k < n; ) {
    t += DAY;
    const d = new Date(t).getUTCDay();
    if (d !== 0 && d !== 6) k++;
  }
  return t;
};

// Recovery (B-21 worker 5 clean jobs, S-05 homeowner 3): oldest strike first;
// each strike is erased by the next n clean jobs finished after it.
export const recover = (strikes, cleanJobs = [], n) => {
  const jobs = cleanJobs.filter(Number.isFinite).sort((a, b) => a - b);
  let i = 0;
  const kept = [];
  let erased = 0;
  let progress = 0;
  for (const s of [...strikes].sort((a, b) => a.at - b.at)) {
    while (i < jobs.length && jobs[i] <= s.at) i++;
    if (n > 0 && jobs.length - i >= n) { i += n; erased++; continue; }
    // Clean jobs already counted toward the oldest strike that stays.
    if (!kept.length) progress = jobs.length - i;
    kept.push(s);
  }
  return { kept, erased, progress };
};

// B-28: light strikes inside the window; every lightPerStrike of them count as
// 1 strike at the time of the light strike that completes the pair.
const lightToStrikes = (lights, from, now, R) => {
  const list = lights.filter((l) => l.at > from && l.at <= now).sort((a, b) => a.at - b.at);
  const out = [];
  for (let k = R.lightPerStrike - 1; k < list.length; k += R.lightPerStrike) out.push({ at: list[k].at, kind: "light-pair" });
  return { counted: list, converted: out };
};

// "warn" codes (§1.15): S-14 a written warning, 1 strike when repeated on the
// same job or the next job within 90 days; S-19 a warning + a record, 1 strike
// with chat evidence or for a second report within 90 days; S-23 a warning,
// 1 strike if repeated; S-30 a warning, 1 strike if it continues; S-34 a
// warning, 1 strike if repeated. "Repeated" / "continues" is read
// as an earlier event of the same code on the same side inside the 90-day
// window (the S-04 decay), so a lapsed warning starts the ladder again.
const escalates = (e, sameSide, R) => (CODES[e.code].evidence && e.evidence === true)
  || sameSide.some((p) => p !== e && p.code === e.code && p.at > e.at - R.windowDays * DAY
    && (p.at < e.at || (p.at === e.at && String(p.id) < String(e.id))));

// The strikes one event adds: [] (no strike), one, or `strikes` at once (S-25).
const strikesOfEvent = (e, sameSide, R) => {
  const c = CODES[e.code];
  if (c.effect === "strike") return Array.from({ length: c.strikes || 1 }, () => ({ at: e.at, code: e.code }));
  if (c.effect === "warn" && escalates(e, sameSide, R)) return [{ at: e.at, code: e.code }];
  return [];
};

/**
 * sanctionsOf({ orders, tukangId, events, cleanJobs, kycVerified, now }) ->
 *   { homeowner: SideState, tukang: SideState, unknown: [codes] }
 * SideState = { state: "active"|"restricted"|"suspended"|"closed", until,
 *   appealOpen, workDuringAppeal, canTakeNewWork, strikes, lights, warnings, ladder,
 *   recovery: { erased, progress, need }, kycRequired?, reasons: [...] }
 * events: [{ id, code, side, at, reason, rebuttal, appeal: { at, status }, evidence }];
 * `side` is the side that earned the event (used for service and close codes).
 */
export const sanctionsOf = ({ orders = [], tukangId = null, events = [], cleanJobs = {}, kycVerified = false, now = Date.now() } = {}, R = STRIKES) => {
  const from = now - R.windowDays * DAY;
  const known = events.filter((e) => e && CODES[e.code] && Number.isFinite(e.at) && e.at <= now);
  const unknown = events.filter((e) => e && !CODES[e.code]).map((e) => e.code);
  // Which sides an event reaches: fraud both, service its own, close as coded.
  const reaches = (e) => {
    const c = CODES[e.code];
    if (c.class === "fraud" || c.both) return SIDE_NAMES;
    return [c.side || e.side];
  };
  const on = (side) => known.filter((e) => reaches(e).includes(side));
  const out = { unknown };
  for (const side of SIDE_NAMES) {
    const mine = on(side);
    const strikeEvents = mine.flatMap((e) => strikesOfEvent(e, mine, R));
    // Warnings that did not (yet) become a strike, inside the window.
    const warnings = mine.filter((e) => CODES[e.code].effect === "warn" && e.at > from && !strikesOfEvent(e, mine, R).length).map((e) => ({ at: e.at, code: e.code }));
    const base = side === "tukang" ? [...strikesFor(orders, tukangId).map((s) => ({ ...s, code: s.rule || "B-10" })), ...strikeEvents] : strikeEvents;
    const L = lightToStrikes(mine.filter((e) => CODES[e.code].effect === "light"), from, now, R);
    const inWindow = [...base, ...L.converted].filter((s) => Number.isFinite(s.at) && s.at > from && s.at <= now);
    const rec = recover(inWindow, cleanJobs[side] || [], R.recoverJobs[side]);
    const ladder = ladderOf(rec.kept, now, R);
    let state = "active";
    let until = null;
    if (side === "tukang" && ladder.barUntil) { state = "suspended"; until = ladder.barUntil; }
    if (side === "homeowner") {
      const noShows = mine.filter((e) => CODES[e.code].effect === "noshow" && e.at > from);
      const trig = ladder.count >= R.ownerRestrictAt ? rec.kept.sort((a, b) => a.at - b.at)[R.ownerRestrictAt - 1].at
        : noShows.length >= R.noShowRestrictAt ? noShows.sort((a, b) => a.at - b.at)[R.noShowRestrictAt - 1].at : null;
      // S-02 restricted until reviewed; S-03: no review within the SLA ends it.
      if (trig !== null) {
        const end = addWorkdays(trig, R.reviewWorkingDays);
        if (now < end) { state = "restricted"; until = end; }
      }
    }
    if (mine.some((e) => CODES[e.code].effect === "close")) { state = "closed"; until = null; }
    const appealOpen = mine.some((e) => e.appeal?.status === "open");
    // B-19 / §3.3: the worker may keep working while an appeal runs (not after
    // a closure). The homeowner side has no such rule (S-03 ends it instead).
    const workDuringAppeal = side === "tukang" && state !== "closed";
    const res = {
      state, until, appealOpen, workDuringAppeal,
      canTakeNewWork: state === "active" || (appealOpen && workDuringAppeal),
      strikes: rec.kept, lights: L.counted, warnings, ladder,
      recovery: { erased: rec.erased, progress: rec.progress, need: R.recoverJobs[side] },
      reasons: mine.map((e) => ({ id: e.id, code: e.code, class: CODES[e.code].class, at: e.at, reason: e.reason || null, rebuttal: e.rebuttal || null, appeal: e.appeal || null })),
    };
    if (side === "homeowner") {
      // S-07: KTP verification after the first homeowner strike, unless the
      // identity already has a KTP verified for the worker side (§3.29).
      res.kycRequired = strikeEvents.length + mine.filter((e) => CODES[e.code].effect === "noshow").length > 0 && !kycVerified;
    }
    out[side] = res;
  }
  return out;
};

export { other as otherSide };

// The worker side's standing for matching and booking (spec direction-c-
// implementation R11; design §8.1): the B-27 ladder from orders PLUS the §3.29
// events attached to this worker's identity, with B-21 recovery and the B-19
// appeal rule. Without events or clean jobs this equals the ladder alone.
// Clean jobs (B-21) default to this worker's finished orders without a strike, so
// matching, booking and the strikes screen read the same recovery.
const DONE = ["PAID", "RETENSI_DITAHAN"]; // lib/escrow/states.js DONE_STATES
export const cleanJobsOf = (orders = [], tukangId) => orders
  .filter((o) => o && o.tukangId === tukangId && DONE.includes(o.escrow?.state) && Number.isFinite(o.completion?.doneAt) && !o.cancel?.strike)
  .map((o) => o.completion.doneAt);
export const workerStanding = ({ orders = [], tukangId, events = [], cleanJobs = cleanJobsOf(orders, tukangId), now = Date.now() } = {}) =>
  sanctionsOf({ orders, tukangId, events: events.filter((e) => e && e.identity === tukangId), cleanJobs: { tukang: cleanJobs }, now }).tukang;
