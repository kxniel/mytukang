// Homeowner cancellation after the deposit (Keputusan Final; spec booking-chat H2). Pure.
// Forfeited money by the time before the start:
//   more than freeHours: 0 (free, full refund);
//   lateHours..freeHours: midPct of one day's team wage, at most midMax;
//   under lateHours: one day's team wage, at most lateMax;
// never above the money held. Split: platform platformPct, at most
// platformMax; the rest to the team. The rest of the held money is refunded.
import { ORDER } from "../config.js";

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

export const cancelBand = (hoursBefore, R = ORDER.cancel) =>
  (!(hoursBefore <= R.freeHours) ? "free" : hoursBefore >= R.lateHours ? "mid" : "late");

export const cancelSplit = ({ held, dayWage, hoursBefore }, R = ORDER.cancel) => {
  const h = whole(held);
  const wage = whole(dayWage);
  const band = cancelBand(hoursBefore, R);
  const raw = band === "free" ? 0 : band === "mid" ? Math.min(Math.round((wage * R.midPct) / 100), R.midMax) : Math.min(wage, R.lateMax);
  const forfeit = Math.min(h, raw);
  const platform = Math.min(Math.round((forfeit * R.platformPct) / 100), R.platformMax);
  return { band, forfeit, platform, team: forfeit - platform, refund: h - forfeit };
};
