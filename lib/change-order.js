// Change orders (spec booking-chat G1-G5; Keputusan Final v1.1 §2.8, D-09..D-12,
// G-13). Pure: each function takes an order and returns { ok, order, error };
// a refused call returns the same order.
// - The PRICE is calculated by the system, never typed: from an AHSP item
//   (code + volume) at the rates locked on the deal, or from extra team days x
//   the locked day wages. A material price that is stale or unlisted is left
//   out and the record says "belum terverifikasi" (D-11).
// - A photo is mandatory on every change-order record (§2.8).
// - No effect until BOTH parties approve (the proposer approves by proposing).
// - Funding tops up price + the platform fee on its wage part (10%, sharing the
//   order's Rp500.000 cap; 0% on a first job) BEFORE the extra work starts.
//   The money is released with the stage it is attached to: the labour to the
//   lead tukang minus the 10% retention, the materials, the fee to the platform.
// - De minimis (price < 50.000 AND minutes < 15): the tukang notes it, the
//   homeowner approves with 1 tap (approval + top-up in one step).
// - All change orders that are not rejected stay within 50% of the deal price.
// - Safety change order (D-12): a separate type; work pauses up to 72 hours
//   without penalty (it may also carry a priced repair).
import { ORDER, PRICING } from "./config.js";
import { AHSP } from "../data/ahsp.js";
import { PRICES } from "../data/prices.js";
import { priceAhsp } from "./pricing/engine.js";
import { isoDay } from "./booking.js";
import { applyMove, isStamped, photoOf, feeFor, currentStage, lastStageNo, markFunded } from "./escrow/index.js";

const HOUR = 3600000;
const OPEN_STATES = ["HELD", "IN_PROGRESS"];
const PARTIES = ["owner", "tukang"];
const KINDS = ["normal", "safety"];
const other = (p) => (p === "owner" ? "tukang" : "owner");
const fail = (order, error) => ({ ok: false, order, error });
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

export const capOf = (deal, R = ORDER.changeOrders) => Math.floor((deal.price * R.capPct) / 100);

export const committed = (order) => (order.changeOrders || []).filter((c) => c.status !== "rejected").reduce((s, c) => s + c.price, 0);

const funded = (order) => (order.changeOrders || []).filter((c) => c.status === "funded");
export const fundedSum = (order) => funded(order).reduce((s, c) => s + c.price, 0);

// What the homeowner pays in total: the buyer price + funded change orders (price + fee).
export const dealTotal = (order) => order.deal.buyerPrice + funded(order).reduce((s, c) => s + c.price + c.fee, 0);

export const isDeMinimis = (price, minutes, R = ORDER.changeOrders) => price < R.deMinimisRupiah && minutes < R.deMinimisMinutes;

// Locked rates of the deal as wage bands for the AHSP engine (one band: the deal).
const ratesOf = (deal) => {
  const tk = whole(deal?.rates?.tukang);
  const kn = whole(deal?.rates?.kenek) || tk;
  const band = (v) => ({ low: v, mid: v, high: v });
  return { tukang: band(tk), kenek: band(kn), kepala: band(tk), mandor: band(tk) };
};

// -> { labour, materials, price, unverified, basis } or null when the basis is invalid.
// basis: { code, volume } (an AHSP item) | { days } (extra team days).
export const priceChange = (deal, basis, { ahsp = AHSP, prices = PRICES, today } = {}) => {
  if (!basis || typeof basis !== "object") return null;
  if (Number.isFinite(basis.days)) {
    const days = basis.days;
    if (!(days > 0 && days <= 30)) return null;
    const perDay = (deal.persons || []).reduce((s, p) => s + whole(p.dayWage), 0) || whole(deal.dayWage);
    const labour = Math.round(days * perDay);
    return { labour, materials: 0, price: labour, unverified: false, basis: { days } };
  }
  const x = priceAhsp({ parts: [{ code: basis.code, volume: Number(basis.volume) }], ahsp, prices, wages: ratesOf(deal), team: 1, today, transportRate: PRICING.transportPerPersonDay });
  if (!x) return null;
  const tier = deal.tier || "standard";
  const labour = whole(x.labour.borongan.mid);
  const materials = whole(x.goodsTotal[tier]);
  return { labour, materials, price: labour + materials, unverified: x.unlisted > 0 || whole(x.excluded[tier]) > 0, basis: { code: basis.code, volume: Number(basis.volume) } };
};

const withTotal = (order) => ({ ...order, total: dealTotal(order) });

const replace = (order, co) => ({ ...order, changeOrders: order.changeOrders.map((c) => (c.id === co.id ? co : c)) });

const feeUsed = (order) => order.deal.fee + (order.changeOrders || []).filter((c) => c.status !== "rejected").reduce((s, c) => s + (c.fee || 0), 0);

// input: { by, kind, description, basis, minutes, photos, now, today }
export const propose = (order, { by, kind = "normal", description, basis, minutes, photos, now, today }, R = ORDER.changeOrders) => {
  if (!OPEN_STATES.includes(order?.escrow?.state)) return fail(order, "state");
  if (!PARTIES.includes(by)) return fail(order, "party");
  if (!KINDS.includes(kind)) return fail(order, "kind");
  const text = String(description ?? "").trim().slice(0, 200);
  if (!text) return fail(order, "description");
  if (!Array.isArray(photos) || photos.length < 1 || photos.length > 4 || !photos.every(isStamped)) return fail(order, "photo");
  if (!Number.isFinite(minutes) || minutes < 0) return fail(order, "minutes");
  const safety = kind === "safety";
  const priced = basis ? priceChange(order.deal, basis, { today: today || isoDay(now) }) : null;
  if (basis && !priced) return fail(order, "basis");
  if (!priced && !safety) return fail(order, "basis");
  const price = priced ? priced.price : 0;
  if (committed(order) + price > capOf(order.deal, R)) return fail(order, "cap");
  const fee = priced ? feeFor(priced.labour, { firstJob: order.deal.firstJob, used: feeUsed(order) }) : 0;
  const list = order.changeOrders || [];
  const deMinimis = price > 0 && isDeMinimis(price, minutes, R);
  const co = {
    id: `co${list.length + 1}`, kind, description: text, basis: priced?.basis || null,
    labour: priced?.labour || 0, materials: priced?.materials || 0, price, fee,
    retention: Math.round(((priced?.labour || 0) * ORDER.retentionPct) / 100),
    unverified: Boolean(priced?.unverified), minutes, deMinimis, by, at: now,
    photos: photos.map(photoOf),
    status: price === 0 ? "safety" : deMinimis && by === "tukang" ? "noted" : "proposed",
    approvals: { [by]: now },
  };
  const next = { ...order, changeOrders: [...list, co] };
  // A safety change order pauses the work (D-12): no stage moves, no penalty.
  const pause = safety ? { coId: co.id, from: now, until: now + R.safetyPauseHours * HOUR, endedAt: null } : order.pause;
  return { ok: true, order: { ...next, pause }, error: null };
};

// The pause of a safety change order ends after 72 hours, or once the change
// order is funded or rejected (the sweep calls this).
export const endPause = (order, now) => {
  const p = order?.pause;
  if (!p || p.endedAt) return order;
  const co = (order.changeOrders || []).find((c) => c.id === p.coId);
  const settled = co && ["funded", "rejected"].includes(co.status);
  if (!(now >= p.until) && !settled) return order;
  return { ...order, pause: { ...p, endedAt: settled ? (co.fundedAt || co.rejectedAt || now) : p.until } };
};

// Fund (top-up) an approved change order: price + fee, one idempotent movement.
// It is released with the open stage (or the last one).
export const fund = (order, { id, now }) => {
  const co = (order.changeOrders || []).find((c) => c.id === id);
  if (!co || co.status !== "approved" || !OPEN_STATES.includes(order.escrow.state)) return fail(order, "status");
  const m = applyMove(order.escrow, { key: `${order.id}:topup:${co.id}`, kind: "topup", amount: co.price + co.fee, at: now });
  if (!m.ok) return fail(order, m.error);
  const stage = currentStage(order)?.no ?? lastStageNo(order);
  return { ok: true, order: endPause(withTotal(replace(markFunded({ ...order, escrow: m.escrow }, now), { ...co, status: "funded", fundedAt: now, stage })), now), error: null };
};

// The other party approves. De minimis: the homeowner's one tap approves and funds.
export const approve = (order, { id, by, now }) => {
  const co = (order.changeOrders || []).find((c) => c.id === id);
  if (!co || !PARTIES.includes(by)) return fail(order, "status");
  if (co.status === "noted") {
    if (by !== "owner") return fail(order, "party");
    const r = fund(replace(order, { ...co, status: "approved", approvals: { ...co.approvals, owner: now } }), { id, now });
    return r.ok ? r : fail(order, r.error);
  }
  if (co.status !== "proposed" || co.approvals[by] || by !== other(co.by)) return fail(order, "party");
  return { ok: true, order: replace(order, { ...co, status: "approved", approvals: { ...co.approvals, [by]: now } }), error: null };
};

export const reject = (order, { id, by, now }) => {
  const co = (order.changeOrders || []).find((c) => c.id === id);
  if (!co || !["proposed", "noted"].includes(co.status) || !PARTIES.includes(by) || by === co.by) return fail(order, "status");
  return { ok: true, order: endPause(replace(order, { ...co, status: "rejected", rejectedAt: now }), now), error: null };
};
