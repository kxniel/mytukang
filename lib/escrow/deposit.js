// Deposit rule (Keputusan Final; spec booking-chat D1). Pure.
// 40% of the deal total, at least Rp150.000, at most Rp1.500.000, never above
// the total. Totals up to Rp500.000 go into escrow in full (1 stage).
import { ORDER } from "../config.js";

export const depositFor = (total, R = ORDER.deposit) => {
  const t = Number.isFinite(total) && total > 0 ? Math.round(total) : 0;
  if (t === 0) return { deposit: 0, full: false };
  if (t <= R.fullEscrowMax) return { deposit: t, full: true };
  const pct = Math.round((t * R.pct) / 100);
  return { deposit: Math.min(t, Math.max(R.min, Math.min(R.max, pct))), full: false };
};
