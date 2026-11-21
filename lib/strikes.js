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
