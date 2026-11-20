// Escrow simulation (spec .kiro/specs/booking-chat/): pure state machine,
// idempotent ledger, deposit rule and cancellation split. No storage, no DOM.
export { STATES, EDGES, ACTORS, canMove, newEscrow, transition, statusOfState, depositPaid } from "./states.js";
export { MOVES, heldOf, hasKey, applyMove, sumOf } from "./ledger.js";
export { depositFor } from "./deposit.js";
export { cancelBand, cancelSplit, splitForfeit } from "./cancel.js";
export {
  isPhoto, isGps, isStamped, photoOf, stagePlan, newStages, hasStages, lastStageNo, stageOf, fundedBase, isFunded,
  nextUnfunded, currentStage, fundAmountOf, setStage, fundStage, startStage, submitStageProof, confirmStage,
  readyForHandover, moneyOf,
} from "./stages.js";
