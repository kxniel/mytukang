// Materials approval (Keputusan Final v1.1 K-6, BH-08, BH-20, §2.10 step 4,
// §3.19; spec .kiro/specs/p12-residuals/ R4). Pure.
// The tukang submits a shopping list (before shopping) or a reimbursement
// receipt; the homeowner approves or rejects it; if the homeowner stays
// silent for autoApproveHours (12 hours) it is approved automatically AT the
// deadline. Approval moves NO money: Channel A the homeowner buys, Channel B
// escrow pays the store, and there is never a cash advance to the tukang
// (G-18). The Channel C reimbursement payout itself is not built here.
import { MATERIALS } from "./config.js";

const HOUR = 3600000;
const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });
const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.round(n) : 0);

export const KINDS = ["list", "receipt"];
export const OPEN_STATES = ["HELD", "IN_PROGRESS"];

export const materialsOf = (o) => (Array.isArray(o?.materialRequests) ? o.materialRequests : []);
export const waitingOf = (o) => materialsOf(o).filter((m) => m.status === "waiting");

// items: short text lines (1..maxItems); amount: the estimate (list) or the
// receipt total (receipt), whole rupiah > 0.
export const submitMaterials = (o, { kind, items, amount, now } = {}, R = MATERIALS) => {
  if (!o?.escrow || !OPEN_STATES.includes(o.escrow.state)) return fail(o, "state");
  if (!KINDS.includes(kind)) return fail(o, "kind");
  const list = (Array.isArray(items) ? items : []).map((x) => String(x ?? "").trim()).filter(Boolean);
  if (!list.length || list.length > R.maxItems || list.some((x) => x.length > R.itemChars)) return fail(o, "items");
  const a = whole(amount);
  if (!a) return fail(o, "amount");
  if (!Number.isFinite(now)) return fail(o, "time");
  const all = materialsOf(o);
  const id = `m${all.length + 1}`;
  const req = { id, kind, items: list, amount: a, at: now, dueAt: now + R.autoApproveHours * HOUR, status: "waiting", decidedAt: null, by: null };
  return done({ ...o, materialRequests: [...all, req] });
};

const setReq = (o, id, patch) => ({ ...o, materialRequests: materialsOf(o).map((m) => (m.id === id ? { ...m, ...patch } : m)) });

// The homeowner decides before the deadline (after it, the sweep approved it).
export const decideMaterials = (o, { id, approve, now } = {}) => {
  const m = materialsOf(o).find((x) => x.id === id);
  if (!m) return fail(o, "missing");
  if (m.status !== "waiting") return fail(o, "already");
  if (!(Number.isFinite(now) && now < m.dueAt)) return fail(o, "late");
  return done(setReq(o, id, { status: approve ? "approved" : "rejected", decidedAt: now, by: "owner" }));
};

// Homeowner silent for 12 hours: approved automatically at the deadline.
export const sweepMaterials = (o, now) => {
  if (!Number.isFinite(now) || !waitingOf(o).some((m) => now >= m.dueAt)) return o;
  return { ...o, materialRequests: materialsOf(o).map((m) => (m.status === "waiting" && now >= m.dueAt ? { ...m, status: "auto_approved", decidedAt: m.dueAt, by: "system" } : m)) };
};

// Milliseconds left on a waiting request (0 when due).
export const leftOf = (m, now) => Math.max(0, m.dueAt - now);
