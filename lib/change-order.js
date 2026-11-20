// Change orders (spec booking-chat G1-G5). Pure: each function takes an order
// and returns { ok, order, error }; a refused call returns the same order.
// - No effect until BOTH parties approve (the proposer approves by proposing).
// - The escrow is topped up with the full price BEFORE the extra work starts:
//   approved -> (top-up) -> funded. Only funded change orders count.
// - De minimis (price < 50.000 AND minutes < 15): the tukang notes it, the
//   homeowner approves with 1 tap (approval + top-up in one step).
// - All change orders that are not rejected stay within 50% of the deal price.
import { ORDER } from "./config.js";
import { applyMove } from "./escrow/index.js";

const OPEN_STATES = ["HELD", "IN_PROGRESS"];
const PARTIES = ["owner", "tukang"];
const other = (p) => (p === "owner" ? "tukang" : "owner");
const fail = (order, error) => ({ ok: false, order, error });

export const capOf = (deal, R = ORDER.changeOrders) => Math.floor((deal.price * R.capPct) / 100);

export const committed = (order) => (order.changeOrders || []).filter((c) => c.status !== "rejected").reduce((s, c) => s + c.price, 0);

export const fundedSum = (order) => (order.changeOrders || []).filter((c) => c.status === "funded").reduce((s, c) => s + c.price, 0);

// The deal total: the locked price + funded change orders only.
export const dealTotal = (order) => order.deal.price + fundedSum(order);

export const isDeMinimis = (price, minutes, R = ORDER.changeOrders) => price < R.deMinimisRupiah && minutes < R.deMinimisMinutes;

const withTotal = (order) => ({ ...order, total: dealTotal(order) });

const replace = (order, co) => ({ ...order, changeOrders: order.changeOrders.map((c) => (c.id === co.id ? co : c)) });

export const propose = (order, { by, description, price, minutes, now }, R = ORDER.changeOrders) => {
  if (!OPEN_STATES.includes(order?.escrow?.state)) return fail(order, "state");
  if (!PARTIES.includes(by)) return fail(order, "party");
  const text = String(description ?? "").trim().slice(0, 200);
  if (!text) return fail(order, "description");
  if (!Number.isInteger(price) || price <= 0) return fail(order, "price");
  if (!Number.isFinite(minutes) || minutes < 0) return fail(order, "minutes");
  if (committed(order) + price > capOf(order.deal, R)) return fail(order, "cap");
  const list = order.changeOrders || [];
  const deMinimis = isDeMinimis(price, minutes, R);
  const co = {
    id: `co${list.length + 1}`, description: text, price, minutes, deMinimis, by, at: now,
    status: deMinimis && by === "tukang" ? "noted" : "proposed",
    approvals: { [by]: now },
  };
  return { ok: true, order: { ...order, changeOrders: [...list, co] }, error: null };
};

// Fund (top-up) an approved change order: one idempotent money movement.
export const fund = (order, { id, now }) => {
  const co = (order.changeOrders || []).find((c) => c.id === id);
  if (!co || co.status !== "approved" || !OPEN_STATES.includes(order.escrow.state)) return fail(order, "status");
  const m = applyMove(order.escrow, { key: `${order.id}:topup:${co.id}`, kind: "topup", amount: co.price, at: now });
  if (!m.ok) return fail(order, m.error);
  return { ok: true, order: withTotal(replace({ ...order, escrow: m.escrow }, { ...co, status: "funded", fundedAt: now })), error: null };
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
  return { ok: true, order: replace(order, { ...co, status: "rejected", rejectedAt: now }), error: null };
};
