// Transport (Keputusan Final v1.1 D-07, D-14, G-03; spec .kiro/specs/p12-residuals/ R1). Pure.
// Per person per working day: perKm x (km - freeKm), never below 0, at most
// maxPerPersonDay. km is the distance from the tukang's domicile to the job.
// Provisional (field verification). Transport is NOT in the deposit base and
// NOT in the platform-fee base (A-01, A-05).
import { PRICING } from "../config.js";

const r1 = (n) => Math.round(n * 10) / 10;

// -> rupiah per person per working day (0 when the distance is unknown).
export const transportPerDay = (km, R = PRICING.transport) => {
  if (!Number.isFinite(km) || km < 0) return 0;
  const charged = Math.max(0, r1(km) - R.freeKm);
  return Math.min(R.maxPerPersonDay, Math.round(charged * R.perKm));
};

// The transport of a team: { km, known, perDay, persons, days, amount, provisional }.
export const transportOf = ({ km, persons = 1, days = 1 } = {}, R = PRICING.transport) => {
  const known = Number.isFinite(km) && km >= 0;
  const p = Math.max(1, Math.floor(Number(persons) || 1));
  const d = Math.max(1, Math.floor(Number(days) || 1));
  const perDay = transportPerDay(km, R);
  return { km: known ? r1(km) : null, known, perDay, persons: p, days: d, amount: perDay * p * d, provisional: R.provisional === true };
};

// The rule as numbers, for the estimate line (no tukang chosen yet).
export const transportRule = (R = PRICING.transport) => ({ perKm: R.perKm, freeKm: R.freeKm, max: R.maxPerPersonDay, provisional: R.provisional === true });
