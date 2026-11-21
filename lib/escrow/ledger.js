// Money movements of one escrow (spec booking-chat E4-E5, leaderboard-escrow).
// Pure, append-only. Every movement carries an idempotency key: replaying a
// key returns the escrow unchanged and moves nothing. A refund is a NEW row,
// never an edit (Keputusan Final §2.1 points 6-7).
// In (+): deposit, stage_fund (stage funding / Stage-1 top-up), topup (a
//   change order), payout_return (a failed payout comes back, F-18).
// Out (-): stage_release (one person's or the store's part of a stage),
//   fee (the platform fee of a stage), retention_release (one person's
//   warranty retention), refund, forfeit_team (one person's share of a
//   cancellation forfeit), forfeit_platform (the 10% levy, A-19).
// `to` names who receives an out-movement: a team member id from the deal
// ("tk1", "kn1", ...), "store" (Channel B materials) or "platform". Each
// person has their own rows: kenek money never passes through the tukang (F-03).
// Only money that came in is ever recorded: there is no "balance" row that
// books unfunded money as funded.
export const MOVES = Object.freeze({
  deposit: 1, stage_fund: 1, topup: 1, payout_return: 1,
  stage_release: -1, fee: -1, retention_release: -1, refund: -1, forfeit_team: -1, forfeit_platform: -1,
});

export const IN_KINDS = Object.keys(MOVES).filter((k) => MOVES[k] > 0);
export const PAYOUT_KINDS = ["stage_release", "retention_release"];

// Balance recomputed from the rows (used as a check and by tests).
export const heldOf = (ledger = []) => ledger.reduce((s, m) => s + MOVES[m.kind] * m.amount, 0);

export const hasKey = (escrow, key) => (escrow?.ledger || []).some((m) => m.key === key);

// -> { ok, escrow, replay, error }
export const applyMove = (escrow, { key, kind, amount, at, to } = {}) => {
  if (!escrow) return { ok: false, escrow, replay: false, error: "no_escrow" };
  if (typeof key !== "string" || !key) return { ok: false, escrow, replay: false, error: "no_key" };
  if (hasKey(escrow, key)) return { ok: true, escrow, replay: true, error: null };
  if (!Object.hasOwn(MOVES, kind)) return { ok: false, escrow, replay: false, error: "kind" };
  if (!Number.isInteger(amount) || amount <= 0) return { ok: false, escrow, replay: false, error: "amount" };
  const held = escrow.held + MOVES[kind] * amount;
  if (held < 0) return { ok: false, escrow, replay: false, error: "negative" };
  const row = { key, kind, amount, at, ...(typeof to === "string" && to ? { to } : {}) };
  return { ok: true, escrow: { ...escrow, held, ledger: [...escrow.ledger, row] }, replay: false, error: null };
};

// Several movements in a row (amounts of 0 are skipped); stops at the first refusal.
export const applyMoves = (escrow, rows) => {
  let e = escrow;
  for (const row of rows) {
    if (!(row.amount > 0)) continue;
    const m = applyMove(e, row);
    if (!m.ok) return m;
    e = m.escrow;
  }
  return { ok: true, escrow: e, replay: false, error: null };
};

// Sum of one kind of movement (optionally only to one receiver).
export const sumOf = (escrow, kind, to = null) => (escrow?.ledger || [])
  .filter((m) => m.kind === kind && (to === null || m.to === to)).reduce((s, m) => s + m.amount, 0);

// Paid out to one receiver (stage parts + retention - payouts that failed and came back).
export const paidTo = (escrow, to) => PAYOUT_KINDS.reduce((s, k) => s + sumOf(escrow, k, to), 0) + sumOf(escrow, "forfeit_team", to) - sumOf(escrow, "payout_return", to);
