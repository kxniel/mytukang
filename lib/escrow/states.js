// Escrow state machine (Keputusan Final §2.9, spec booking-chat E1-E3). Pure.
// SIMULATION: no money moves; the states only record what would happen.
export const STATES = [
  "DRAFT", "MENUNGGU_DEPOSIT", "HELD", "IN_PROGRESS", "SUBMITTED", "RELEASED", "PAID",
  "DISPUTED", "RESOLVED_RELEASE", "RESOLVED_REFUND", "RESOLVED_SPLIT",
  "CANCELLED", "REFUNDED", "EXPIRED",
];

// The ONLY allowed transitions. Anything else is rejected.
export const EDGES = Object.freeze({
  DRAFT: ["MENUNGGU_DEPOSIT", "CANCELLED"],
  MENUNGGU_DEPOSIT: ["HELD", "CANCELLED", "EXPIRED"],
  HELD: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["SUBMITTED", "DISPUTED"],
  SUBMITTED: ["RELEASED", "DISPUTED"],
  RELEASED: ["PAID"],
  PAID: [],
  DISPUTED: ["RESOLVED_RELEASE", "RESOLVED_REFUND", "RESOLVED_SPLIT"],
  RESOLVED_RELEASE: [],
  RESOLVED_REFUND: [],
  RESOLVED_SPLIT: [],
  CANCELLED: ["REFUNDED"],
  REFUNDED: [],
  EXPIRED: [],
});

export const ACTORS = ["owner", "tukang", "system"];

export const canMove = (from, to) => Object.hasOwn(EDGES, from) && EDGES[from].includes(to);

// A new escrow for an order (DRAFT, nothing held).
export const newEscrow = ({ deposit = 0, full = false } = {}) => ({ state: "DRAFT", deposit, full, held: 0, ledger: [], log: [] });

// -> { ok, escrow, error }. A refused move returns the same escrow object.
// Every accepted move appends { by, at, from, to, reason? } to the audit log.
export const transition = (escrow, to, { by, at, reason } = {}) => {
  if (!escrow || !STATES.includes(escrow.state)) return { ok: false, escrow, error: "unknown_state" };
  if (!ACTORS.includes(by) || !Number.isFinite(at)) return { ok: false, escrow, error: "no_actor" };
  if (!canMove(escrow.state, to)) return { ok: false, escrow, error: "edge" };
  const entry = { by, at, from: escrow.state, to, ...(reason ? { reason } : {}) };
  return { ok: true, escrow: { ...escrow, state: to, log: [...escrow.log, entry] }, error: null };
};

// Booking status read by matching, availability and Pesanan.
export const statusOfState = (state) => {
  if (["DRAFT", "MENUNGGU_DEPOSIT", "HELD"].includes(state)) return "active";
  if (state === "IN_PROGRESS") return "in_progress";
  if (state === "DISPUTED") return "disputed";
  if (["CANCELLED", "REFUNDED", "EXPIRED"].includes(state)) return "cancelled";
  return "done";
};

// The deposit has been recorded (money held or already moved on).
export const depositPaid = (escrow) => Boolean(escrow) && (escrow.ledger || []).some((m) => m.kind === "deposit");
