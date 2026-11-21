// Escrow state machine (Keputusan Final v1.1 §2.9; spec booking-chat E1-E3,
// leaderboard-escrow). Pure. State names are the Final's own §2.9 names.
// The same machine runs for the order and for each stage (escrow isolation per
// stage, §3.14): a stage is funded (MENUNGGU_DEPOSIT -> HELD), worked
// (IN_PROGRESS), submitted (SUBMITTED), released and paid, and keeps its
// warranty retention (PAID -> RETENSI_DITAHAN) until the warranty ends.
// SIMULATION: no money moves; the states only record what would happen.
export const STATES = [
  "DRAFT", "MENUNGGU_DEPOSIT", "HELD", "IN_PROGRESS", "SUBMITTED", "RELEASED", "PAID", "RETENSI_DITAHAN",
  "NEGOSIASI", "DISPUTED", "RESOLVED_RELEASE", "RESOLVED_REFUND", "RESOLVED_SPLIT",
  "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN", "CANCELLED", "REFUNDED", "EXPIRED",
];

// The ONLY allowed transitions (§2.9 table). Anything else is rejected.
// Disputes open from SUBMITTED only (during the inspection period), or from
// NEGOSIASI when direct settlement fails. There is no IN_PROGRESS -> DISPUTED.
// HELD -> RELEASED (spec p12-residuals R5, F-18): the ONE automatic payout
// retry after a failed transfer and an updated payout account. §2.9 lists
// RELEASED -> HELD but no way back; F-18's "1x automatic retry" needs it.
// It is guarded: accepted only with the reason RETRY_REASON (lib/escrow/stages.js
// checks the failure, the account update and the single retry).
export const RETRY_REASON = "payout_retry";
export const EDGES = Object.freeze({
  DRAFT: ["MENUNGGU_DEPOSIT", "CANCELLED"],
  MENUNGGU_DEPOSIT: ["HELD", "CANCELLED", "EXPIRED"],
  HELD: ["IN_PROGRESS", "CANCELLED", "RELEASED"],
  IN_PROGRESS: ["SUBMITTED", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"],
  SUBMITTED: ["RELEASED", "DISPUTED", "NEGOSIASI"],
  NEGOSIASI: ["SUBMITTED", "DISPUTED"],
  RELEASED: ["PAID", "HELD"],
  PAID: ["RETENSI_DITAHAN"],
  RETENSI_DITAHAN: ["RELEASED"],
  DISPUTED: ["RESOLVED_RELEASE", "RESOLVED_REFUND", "RESOLVED_SPLIT"],
  RESOLVED_RELEASE: [],
  RESOLVED_REFUND: [],
  RESOLVED_SPLIT: [],
  LINGKUP_TIDAK_DAPAT_DILAKSANAKAN: ["REFUNDED"],
  CANCELLED: ["REFUNDED"],
  REFUNDED: [],
  EXPIRED: [],
});

// mediator: the platform's internal mediation team decides a dispute (§2.9, §3.13).
export const ACTORS = ["owner", "tukang", "system", "mediator"];

export const canMove = (from, to) => Object.hasOwn(EDGES, from) && EDGES[from].includes(to);

// A new escrow for an order (DRAFT, nothing held).
export const newEscrow = ({ deposit = 0, full = false } = {}) => ({ state: "DRAFT", deposit, full, held: 0, ledger: [], log: [] });

// -> { ok, escrow, error }. A refused move returns the same escrow object.
// Works on any { state, log } record (the order escrow or one stage).
// Every accepted move appends { by, at, from, to, reason? } to the audit log.
export const transition = (escrow, to, { by, at, reason } = {}) => {
  if (!escrow || !STATES.includes(escrow.state)) return { ok: false, escrow, error: "unknown_state" };
  if (!ACTORS.includes(by) || !Number.isFinite(at)) return { ok: false, escrow, error: "no_actor" };
  if (!canMove(escrow.state, to)) return { ok: false, escrow, error: "edge" };
  if (escrow.state === "HELD" && to === "RELEASED" && reason !== RETRY_REASON) return { ok: false, escrow, error: "edge" };
  // Only the mediator decides a dispute; only a dispute is decided by the mediator.
  if ((escrow.state === "DISPUTED" && String(to).startsWith("RESOLVED_")) !== (by === "mediator")) return { ok: false, escrow, error: "no_actor" };
  const entry = { by, at, from: escrow.state, to, ...(reason ? { reason } : {}) };
  return { ok: true, escrow: { ...escrow, state: to, log: [...(escrow.log || []), entry] }, error: null };
};

// Several moves in a row; stops at the first refusal.
export const path = (escrow, steps) => {
  let e = escrow;
  for (const [to, meta] of steps) {
    const r = transition(e, to, meta);
    if (!r.ok) return r;
    e = r.escrow;
  }
  return { ok: true, escrow: e, error: null };
};

// Work finished and paid (the warranty retention may still be held).
export const DONE_STATES = ["PAID", "RETENSI_DITAHAN"];
export const ENDED_STATES = ["CANCELLED", "REFUNDED", "EXPIRED", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"];

// Booking status read by matching, availability and Pesanan.
export const statusOfState = (state) => {
  if (["DRAFT", "MENUNGGU_DEPOSIT", "HELD"].includes(state)) return "active";
  if (state === "IN_PROGRESS") return "in_progress";
  if (state === "DISPUTED" || state === "NEGOSIASI") return "disputed";
  if (ENDED_STATES.includes(state)) return "cancelled";
  return "done";
};

// The deposit step is done (money held or already moved on). A deposit of
// Rp0 (the cumulative cap of the address is reached, E-21) records no row.
export const depositPaid = (escrow) => Boolean(escrow) && ((escrow.ledger || []).some((m) => m.kind === "deposit") || (escrow.log || []).some((l) => l.reason === "deposit"));
