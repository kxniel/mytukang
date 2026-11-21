// "Saya bisa" and "Tidak cocok" storage, and the matching context for the
// screens (spec .kiro/specs/find-tukang/ C1-C3, G2-G5). Demo only: localStorage.
// mytukang:interest = [{ postId, tukangId, at, day }]
// mytukang:notAFit  = [{ postId, tukangId, reason, at }]
// The rules are pure functions in lib/matching/; this file only stores.
import { TUKANG } from "../data/tukang.js";
import { get, set } from "./store.js";
import { getBookings, isoDay } from "./booking.js";
import { offIds } from "./availability.js";
import { interestCheck, NOT_A_FIT_REASONS, checkTukang, rankFor, jobFor } from "./matching/index.js";
import { ratingInputs, entriesOf } from "./review.js";

const list = (key) => {
  const v = get(key, []);
  return Array.isArray(v) ? v.filter((e) => e && typeof e.postId === "string" && typeof e.tukangId === "string") : [];
};

export const getInterest = () => list("interest");
export const getNotAFit = () => list("notAFit");

// The context every matching call on a screen uses.
export const matchCtx = (now = Date.now()) => ({
  today: isoDay(now), now, offIds: offIds(), bookings: getBookings(), notAFit: getNotAFit(), sanctions: get("sanctions", []) || [],
  ratings: ratingInputs(entriesOf(getBookings())),
});

// -> { ok: true } or { ok: false, reason: "duplicate" | "limit" | "unknown" }. Nothing is stored when refused.
export const sayYes = (postId, tukangId, now = Date.now()) => {
  if (!postId || !TUKANG.some((t) => t.id === tukangId)) return { ok: false, reason: "unknown" };
  const day = isoDay(now);
  const all = getInterest();
  const c = interestCheck(all, tukangId, postId, day);
  if (!c.ok) return c;
  set("interest", [...all, { postId, tukangId, at: now, day }]);
  return { ok: true, reason: null };
};

// "Tidak cocok" needs a reason from the list. Stores the feedback only: no
// ranking input is touched (lib/matching/inputs.js never reads it).
export const notAFit = (postId, tukangId, reason, now = Date.now()) => {
  if (!postId || !TUKANG.some((t) => t.id === tukangId) || !NOT_A_FIT_REASONS.includes(reason)) return false;
  const rest = getNotAFit().filter((f) => !(f.postId === postId && f.tukangId === tukangId));
  set("notAFit", [...rest, { postId, tukangId, reason, at: now }]);
  return true;
};

// Interested tukang of a job who still pass the filter, ranked (max 5).
export const candidatesFor = (post, now = Date.now()) => {
  const ctx = matchCtx(now);
  const job = jobFor(post, { today: ctx.today });
  if (!job) return { list: [], passed: 0, reasons: {}, job: null, interested: 0 };
  const ids = new Set(getInterest().filter((e) => e.postId === post.id).map((e) => e.tukangId));
  const r = rankFor(TUKANG.filter((t) => ids.has(t.id)), job, ctx);
  return { ...r, job, interested: ids.size };
};

// SIMULASI (G5): every seed tukang who passes the filter says "Saya bisa"
// (each one still obeys "once per job" and the daily limit). -> how many said it.
export const simulateReplies = (post, now = Date.now()) => {
  const ctx = matchCtx(now);
  const job = jobFor(post, { today: ctx.today });
  if (!job) return 0;
  return TUKANG.filter((t) => checkTukang(t, job, ctx).pass).filter((t) => sayYes(post.id, t.id, now).ok).length;
};
