// Homeowner cancellation after the deposit (Keputusan Final; spec booking-chat H2). Pure.
// Forfeited money by the time before the start:
//   more than freeHours: 0 (free, full refund);
//   lateHours..freeHours: midPct of one day's team wage, at most midMax;
//   under lateHours: one day's team wage, at most lateMax;
// never above the money held. Split (Keputusan Final v1.1):
//   mid band: 100% to the team, platform 0 (B-12);
//   late band and ghosting / arrival forfeits: platform dues platformPct, at
//   most platformMax per incident, the rest to the team (B-13, B-15, A-19).
// The rest of the held money is refunded.
import { ORDER } from "../config.js";

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

export const cancelBand = (hoursBefore, R = ORDER.cancel) =>
  (!(hoursBefore <= R.freeHours) ? "free" : hoursBefore >= R.lateHours ? "mid" : "late");

// 90/10 split of one forfeit with the platform cap (A-19). Used by the late
// band and by ghosting / arrival forfeits (B-15).
export const splitForfeit = (forfeit, R = ORDER.cancel) => {
  const f = whole(forfeit);
  const platform = Math.min(Math.round((f * R.platformPct) / 100), R.platformMax);
  return { forfeit: f, platform, team: f - platform };
};

export const cancelSplit = ({ held, dayWage, hoursBefore }, R = ORDER.cancel) => {
  const h = whole(held);
  const wage = whole(dayWage);
  const band = cancelBand(hoursBefore, R);
  const raw = band === "free" ? 0 : band === "mid" ? Math.min(Math.round((wage * R.midPct) / 100), R.midMax) : Math.min(wage, R.lateMax);
  const forfeit = Math.min(h, raw);
  const platform = band === "late" ? splitForfeit(forfeit, R).platform : 0;
  return { band, forfeit, platform, team: forfeit - platform, refund: h - forfeit };
};
