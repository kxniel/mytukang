// "Saya bisa" rules (spec find-tukang G2, G3; Keputusan Final E-07). Pure.
// entries: [{ postId, tukangId, day }] (day = local calendar day of the tap).
import { MATCHING } from "../config.js";

export const usedOn = (entries, tukangId, day) => (entries || []).filter((e) => e && e.tukangId === tukangId && e.day === day).length;

export const hasSaid = (entries, tukangId, postId) => (entries || []).some((e) => e && e.tukangId === tukangId && e.postId === postId);

// Once per job; at most interestPerDay per tukang per day (the next one is refused).
export const interestCheck = (entries, tukangId, postId, day, M = MATCHING) => {
  if (hasSaid(entries, tukangId, postId)) return { ok: false, reason: "duplicate" };
  if (usedOn(entries, tukangId, day) >= M.interestPerDay) return { ok: false, reason: "limit" };
  return { ok: true, reason: null };
};

// "Tidak cocok" reasons (a reason is required, spec C1).
export const NOT_A_FIT_REASONS = ["schedule", "distance", "price", "skill", "other"];
