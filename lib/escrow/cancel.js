// Cancellation after the deposit (Keputusan Final v1.1 B-10..B-15, A-19;
// spec booking-chat H2). Pure.
// Homeowner cancels, by the time before the scheduled start (B-14):
//   more than freeHours (48 h): free, full refund (B-11);
//   more than lateHours (24 h) up to and including 48 h: midPct of one day's
//     team wage, at most midMax (B-12);
//   lateHours or less (exactly 24 h is in this tier): one day's team wage,
//     at most lateMax (B-13);
// never above the money held. EVERY tier splits the forfeit 90/10: the
// platform levy is platformPct, at most platformMax per incident; the rest is
// the team's, split proportionally between the tukang and each kenek (A-19,
// B-12, B-13, §3.6). The platform fee is refunded in full (it is part of the
// held money that is refunded). The rest of the held money is refunded.
// Tukang cancels unilaterally (B-10): full refund to the homeowner + 1 strike,
// no money penalty.
import { ORDER } from "../config.js";

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

export const cancelBand = (hoursBefore, R = ORDER.cancel) =>
  (hoursBefore > R.freeHours ? "free" : hoursBefore > R.lateHours ? "mid" : "late");

// 90/10 split of one forfeit with the platform cap (A-19). Used by every
// cancellation tier and by ghosting / arrival forfeits (B-15).
export const splitForfeit = (forfeit, R = ORDER.cancel) => {
  const f = whole(forfeit);
  const platform = Math.min(Math.round((f * R.platformPct) / 100), R.platformMax);
  return { forfeit: f, platform, team: f - platform };
};

// The team share split proportionally by each person's wage (weights:
// { tk1: wage, kn1: wage, ... }). Whole rupiah; the rounding rest goes to the
// first person (the lead tukang). -> { tk1: x, kn1: y }
export const splitTeam = (team, weights = {}) => {
  const t = whole(team);
  const ids = Object.keys(weights);
  if (!ids.length) return {};
  const sum = ids.reduce((s, k) => s + whole(weights[k]), 0);
  const out = Object.fromEntries(ids.map((k) => [k, sum > 0 ? Math.floor((t * whole(weights[k])) / sum) : 0]));
  out[ids[0]] += t - ids.reduce((s, k) => s + out[k], 0);
  return out;
};

export const cancelSplit = ({ held, dayWage, hoursBefore, weights = { tk1: 1 }, by = "owner" }, R = ORDER.cancel) => {
  const h = whole(held);
  if (by === "tukang") return { band: "tukang", forfeit: 0, platform: 0, team: 0, shares: {}, refund: h, strike: true };
  const wage = whole(dayWage);
  const band = cancelBand(hoursBefore, R);
  const raw = band === "free" ? 0 : band === "mid" ? Math.min(Math.round((wage * R.midPct) / 100), R.midMax) : Math.min(wage, R.lateMax);
  const s = splitForfeit(Math.min(h, raw), R);
  return { band, forfeit: s.forfeit, platform: s.platform, team: s.team, shares: splitTeam(s.team, weights), refund: h - s.forfeit, strike: false };
};
