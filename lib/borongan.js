// Borongan overrun penalty (Keputusan Final v1.1 G-11, G-12, G-16, K-7,
// §2.10 "If the work overruns"; spec .kiro/specs/p12-residuals/ R3). Pure.
// 0,5% of the borongan price per calendar day of lateness, after a grace of
// 1 day; cap 5% of the borongan price; deducted from the final termin payout
// of the LEAD tukang (never the kenek's sub-escrow, G-16); only when the
// lateness is the tukang's fault. Days the homeowner caused (a safety pause,
// D-12; extra team days of a funded change order) extend the deadline.
// Daily orders never carry this penalty.
import { BORONGAN } from "./config.js";

const DAY = 86400000;
const dayNo = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return Math.round(Date.UTC(y, (m || 1) - 1, d || 1) / DAY);
};
const isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

// Calendar days after the end date (0 when on time or early).
export const lateDaysOf = (endIso, doneIso) => (isIso(endIso) && isIso(doneIso) ? Math.max(0, dayNo(doneIso) - dayNo(endIso)) : 0);

// price: the borongan price (the deal's buyer price, §2.10 worked example).
// -> { lateDays, extraDays, graceDays, days, pctPerDay, capPct, cap, raw, amount, capped }
export const overrunOf = ({ price, endIso, doneIso, extraDays = 0 } = {}, R = BORONGAN.overrun) => {
  const p = whole(price);
  const late = Math.max(0, lateDaysOf(endIso, doneIso) - Math.max(0, Math.floor(Number(extraDays) || 0)));
  const days = Math.max(0, late - R.graceDays);
  const cap = Math.round((p * R.capPct) / 100);
  const raw = Math.round((p * R.pctPerDay * days) / 100);
  return { lateDays: late, extraDays: Math.max(0, Math.floor(Number(extraDays) || 0)), graceDays: R.graceDays, days, pctPerDay: R.pctPerDay, capPct: R.capPct, cap, raw, amount: Math.min(cap, raw), capped: raw > cap };
};

// Days the homeowner caused: a safety pause (whole days, rounded up) and the
// extra team days of funded change orders.
export const extraDaysOf = (o) => {
  const p = o?.pause;
  const pause = p && Number.isFinite(p.from) ? Math.ceil(Math.max(0, (p.endedAt || p.until) - p.from) / DAY) : 0;
  const co = (o?.changeOrders || []).filter((c) => c.status === "funded" && Number.isFinite(c.basis?.days)).reduce((s, c) => s + Math.ceil(c.basis.days), 0);
  return pause + co;
};

export const isBorongan = (o) => o?.deal?.pay === "borongan";

// The penalty of an order handed over on doneIso (null for a daily order).
export const overrunFor = (o, doneIso, R = BORONGAN.overrun) => {
  if (!isBorongan(o)) return null;
  const endIso = o.scope?.schedule?.end || o.date;
  return { ...overrunOf({ price: o.money?.buyerPrice ?? o.deal?.buyerPrice, endIso, doneIso, extraDays: extraDaysOf(o) }, R), endIso };
};
