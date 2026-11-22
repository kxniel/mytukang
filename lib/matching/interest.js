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

// The status of one sent "Saya bisa" (K-12, item F of the combined fix session
// 2): "sent" until the job ends for this tukang, then exactly one end state.
//   selected      an order for this job with this tukang exists (orderId links it)
//   not_selected  the homeowner booked another tukang who also said "Saya bisa"
//   filled        the job was booked with a tukang outside the interest list
//   closed        the job is gone, no longer open, or its start date has passed
// An order that ended (cancelled, refunded, expired) does not count. outcome:
// a recorded end state ({ state }) for jobs this device has no order of (the
// SIMULASI outcomes of the demo panel). Pure: everything comes in.
export const INTEREST_STATES = ["sent", "selected", "not_selected", "filled", "closed"];
const GONE = ["CANCELLED", "REFUNDED", "EXPIRED"];
// start: the job's start day (ISO), today: the current day (ISO).
export const interestState = (entry, { post = null, orders = [], interested = [], outcome = null, start = "", today = "" } = {}) => {
  if (!entry) return { state: "closed", orderId: null };
  const live = (orders || []).filter((o) => o && o.postId === entry.postId && !GONE.includes(o.escrow?.state));
  const mine = live.find((o) => o.tukangId === entry.tukangId);
  if (mine) return { state: "selected", orderId: mine.id };
  const other = live.find((o) => o.tukangId !== entry.tukangId);
  if (other) return { state: interested.includes(other.tukangId) ? "not_selected" : "filled", orderId: null };
  if (outcome && ["not_selected", "filled", "closed"].includes(outcome.state)) return { state: outcome.state, orderId: null };
  if (!post || post.status !== "open" || (start && today && start < today)) return { state: "closed", orderId: null };
  return { state: "sent", orderId: null };
};
