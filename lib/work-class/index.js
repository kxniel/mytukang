// Automatic work class (spec .kiro/specs/work-class/). The ONLY source of a
// job's class: posting gates, screens and stored jobs read it from here.
export { CLASSES, SOURCES, WHOLE_HOUSE, WHOLE_HOUSE_JOBS, classify, classOfHours, difficultyFactor, sameRecord } from "./classify.js";
export { workClassInput, totalOh } from "./inputs.js";
export {
  PARTIES, WorkClassLockedError, checkSave, isSystemRecord, pendingMismatch, recalcEntry, sealPost,
} from "./lock.js";
