// Ranking score, Keputusan Final E-11 (spec find-tukang B1, B4). Pure.
// Score = 0.30 P(accept) + 0.25 P(complete) + 0.15 Quality + 0.15 Proximity
//       + 0.10 Response + 0.05 FairPrice, + 0.10 idle / - 0.05 busy, in 0..1.
import { MATCHING } from "../config.js";
import { clamp01, round6 } from "./geo.js";

export const baseScore = (i, M = MATCHING) => {
  const w = M.weights;
  return w.accept * clamp01(i.pAccept) + w.complete * clamp01(i.pComplete) + w.quality * clamp01(i.quality)
    + w.proximity * clamp01(i.proximity) + w.response * clamp01(i.response) + w.fairPrice * clamp01(i.fairPrice);
};

export const loadAdjust = (i, M = MATCHING) => (i.idle ? M.idleBoost : i.busy ? -M.busyPenalty : 0);

// Never above 1.0 (and never below 0).
// i.demotion: the strike-ladder demotion (B-27: 0,10 for 30 days), subtracted.
export const scoreOf = (i, M = MATCHING) => clamp01(round6(baseScore(i, M) + loadAdjust(i, M) - (Number(i.demotion) || 0)));
