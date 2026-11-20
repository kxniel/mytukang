// Money movements of one escrow (spec booking-chat E4-E5). Pure, append-only.
// Every movement carries an idempotency key: replaying a key returns the
// escrow unchanged and moves nothing. A refund is a NEW row, never an edit.
// balance: the part of the deal not yet in escrow, recorded as funded at
// release; retention_release: the warranty retention paid out at the end of
// the warranty (spec completion-review C3-C4); stage_fund / stage_release:
// one stage funded before it is worked and released after proof + the
// homeowner's confirmation (spec leaderboard-escrow B2-B3, C1).
export const MOVES = Object.freeze({
  deposit: 1, topup: 1, balance: 1, stage_fund: 1,
  release: -1, refund: -1, forfeit_team: -1, forfeit_platform: -1, retention_release: -1, stage_release: -1,
});

// Balance recomputed from the rows (used as a check and by tests).
export const heldOf = (ledger = []) => ledger.reduce((s, m) => s + MOVES[m.kind] * m.amount, 0);

export const hasKey = (escrow, key) => (escrow?.ledger || []).some((m) => m.key === key);

// -> { ok, escrow, replay, error }
export const applyMove = (escrow, { key, kind, amount, at } = {}) => {
  if (!escrow) return { ok: false, escrow, replay: false, error: "no_escrow" };
  if (typeof key !== "string" || !key) return { ok: false, escrow, replay: false, error: "no_key" };
  if (hasKey(escrow, key)) return { ok: true, escrow, replay: true, error: null };
  if (!Object.hasOwn(MOVES, kind)) return { ok: false, escrow, replay: false, error: "kind" };
  if (!Number.isInteger(amount) || amount <= 0) return { ok: false, escrow, replay: false, error: "amount" };
  const held = escrow.held + MOVES[kind] * amount;
  if (held < 0) return { ok: false, escrow, replay: false, error: "negative" };
  const row = { key, kind, amount, at };
  return { ok: true, escrow: { ...escrow, held, ledger: [...escrow.ledger, row] }, replay: false, error: null };
};

// Sum of one kind of movement.
export const sumOf = (escrow, kind) => (escrow?.ledger || []).filter((m) => m.kind === kind).reduce((s, m) => s + m.amount, 0);
