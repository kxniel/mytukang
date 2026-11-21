// Escrow simulation (spec .kiro/specs/booking-chat/, leaderboard-escrow):
// pure state machine, idempotent per-person ledger, fee and deposit rules,
// stage plan and cancellation split. No storage, no DOM.
export { STATES, EDGES, ACTORS, RETRY_REASON, DONE_STATES, ENDED_STATES, canMove, newEscrow, transition, path, statusOfState, depositPaid } from "./states.js";
export { MOVES, IN_KINDS, PAYOUT_KINDS, heldOf, hasKey, applyMove, applyMoves, sumOf, paidTo } from "./ledger.js";
export { feeFor, depositBaseOf, depositFor } from "./deposit.js";
export { cancelBand, cancelSplit, splitForfeit, splitTeam } from "./cancel.js";
export {
  isPhoto, isGps, isStamped, photoOf, splitEven, stageCount, stagePlan, newStages, hasStages, lastStageNo, stageOf, isLast,
  fundedBase, isFunded, nextUnfunded, fundAmountOf, setStage, moveStage, markFunded, isSettled, currentStage, isPaused,
  fundStage, previousDone, startStage, submitStageProof, payoutOf, releaseStage, settlePayout, releaseAndPay, confirmStage,
  autoReleaseStages, releaseStageRetentions, retentionHeld, canDisputeStage, disputeStage, openNegotiation,
  agreeNegotiation, sweepNegotiations, readyForHandover, moneyOf,
  takeFailure, awaitingPayout, payoutFailedStages, updatePayoutAccount, retryPayout,
  OUTCOMES, SPLIT_SHARES, resolveStage,
} from "./stages.js";
