// Platform fee and deposit (Keputusan Final v1.1 A-01, A-02, A-05..A-07,
// BH-03, E-21; spec booking-chat D1). Pure.
import { ORDER, FEES } from "../config.js";

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

// Platform fee (A-05..A-07): 10% of the total team wage (tukang + kenek), at
// most Rp500.000 per order, 0% on a new homeowner's first job. Paid by the
// homeowner on top of the wages; the tukang pays 0%. `used`: fee already
// charged on this order (a change order shares the per-order cap).
export const feeFor = (teamWage, { firstJob = false, used = 0 } = {}, F = FEES) => {
  if (firstJob) return 0;
  const room = Math.max(0, F.capRupiah - whole(used));
  return Math.min(room, Math.round((whole(teamWage) * F.platformPct) / 100));
};

// Deposit base (A-01, BH-03): team wages + materials passing through escrow.
// NOT in the base: the platform fee, transport, Channel A materials (the
// homeowner buys them; they never enter escrow).
export const depositBaseOf = ({ teamWage = 0, escrowMaterials = 0 } = {}) => whole(teamWage) + whole(escrowMaterials);

// Deposit of one order (A-01, A-02, E-21).
// base: this order's deposit base; buyerPrice: what the homeowner pays for it.
// others: ACTIVE jobs at the same address ({ base, deposit }; completed and
// paid jobs are not passed in). The address total decides:
//   total <= fullEscrowMax: this order goes into escrow in full (1 stage);
//   above: the active jobs are one package; the package deposit is pct% of
//   the total, at most max (cumulative cap); this order pays what the package
//   still lacks after the deposits the other jobs already carry.
// There is NO minimum deposit.
export const depositFor = ({ base, buyerPrice, others = [] } = {}, R = ORDER.deposit) => {
  const b = whole(base);
  const buyer = whole(buyerPrice) || b;
  const total = b + others.reduce((s, x) => s + whole(x?.base), 0);
  if (b === 0) return { deposit: 0, full: false, total, packageDeposit: 0 };
  if (total <= R.fullEscrowMax) return { deposit: buyer, full: true, total, packageDeposit: null };
  const pkg = Math.min(R.max, Math.round((total * R.pct) / 100));
  const already = others.reduce((s, x) => s + whole(x?.deposit), 0);
  return { deposit: Math.min(buyer, Math.max(0, pkg - already)), full: false, total, packageDeposit: pkg };
};

// Money preview of an AHSP estimate before booking (the booking screen is
// authoritative: it also knows the first-job waiver and the other active jobs
// at the address). x: the AHSP breakdown; pay: "daily" | "borongan".
// Materials: Channel A (daily default) stays outside escrow, Channel B
// (borongan default) passes through it (BH-02, BH-03).
export const previewMoney = (x, pay, tier = "standard", { firstJob = false, channel = null } = {}) => {
  if (!x) return null;
  const teamWage = whole(pay === "borongan" ? x.labour?.borongan?.mid : x.labour?.harian?.mid);
  const transport = whole(x.transport?.amount);
  const ch = channel || (pay === "borongan" ? "B" : "A");
  const materials = whole(x.goodsTotal?.[tier] ?? x.goodsTotal?.standard);
  const escrowMaterials = ch === "B" ? materials : 0;
  const price = teamWage + transport + escrowMaterials;
  const fee = feeFor(teamWage, { firstJob });
  const buyerPrice = price + fee;
  const base = depositBaseOf({ teamWage, escrowMaterials });
  return { teamWage, transport, channel: ch, materials, escrowMaterials, price, fee, buyerPrice, base, ...depositFor({ base, buyerPrice }) };
};
