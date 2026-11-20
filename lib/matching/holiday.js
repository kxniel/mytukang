// Public holiday and emergency rates (spec find-tukang E1-E3). Pure.
// Shown BEFORE booking, separately, and only for the holiday day(s) of the
// job. Both surcharges are provisional; the tukang may decline without penalty.
import { MATCHING } from "../config.js";

const up = (rate, pct) => Math.round((rate * (100 + pct)) / 100);

// rate: day rate; days: ISO days of the job; holidays: Set of ISO dates or
// [{ date }]. -> null (no holiday in the job) or { dates, holiday, emergency }.
export const holidayRates = (rate, days, holidays, M = MATCHING) => {
  const set = holidays instanceof Set ? holidays : new Set((holidays || []).map((h) => (typeof h === "string" ? h : h?.date)));
  const dates = [...new Set((days || []).filter((d) => set.has(d)))];
  if (!dates.length || !Number.isFinite(rate) || rate <= 0) return null;
  return {
    dates,
    holiday: { pct: M.holidayPct, rate: up(rate, M.holidayPct) },
    emergency: { pct: M.emergencyPct, rate: up(rate, M.emergencyPct) },
  };
};
