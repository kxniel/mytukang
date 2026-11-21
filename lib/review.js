// Double-blind reviews (spec .kiro/specs/completion-review/ F1-F5, G1-G2). Pure:
// no storage, no DOM, no clock (now comes in). Each submit takes an order and
// returns { ok, order, error }; a refused call returns the same order.
// - Only a completed, paid order takes reviews (escrow PAID + completion).
// - The homeowner rates the tukang: 1-5 stars + text.
// - The tukang fills in "Penilaian Pemilik": automatic facts + 2 yes/no answers
//   + at most 140 characters of moderated text. NO stars, NO average.
// - Both stay hidden until both are in or the window closes; then both are
//   revealed at once. hidden -> revealed only, never back.
import { ORDER } from "./config.js";
import { maskPhones, scan } from "./chat/filter.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const fail = (order, error) => ({ ok: false, order, error });
const done = (order) => ({ ok: true, order, error: null });

export const OWNER_QUESTIONS = ["ready", "again"];
export const ANSWERS = ["yes", "no"];

// A completed, paid order (D1 auto-release included).
export const canReview = (o) => Boolean(o?.escrow) && ["PAID", "RETENSI_DITAHAN"].includes(o.escrow.state) && Number.isFinite(o?.completion?.doneAt);

// The review record opened at completion (window from doneAt).
export const newReviews = (doneAt, R = ORDER) => ({
  opensAt: doneAt, closesAt: doneAt + R.reviewHours * HOUR, state: "hidden", revealedAt: null, tukang: null, owner: null,
});

// ---- Moderation (SIMULATION of the real moderator) ------------------------
const LINK = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|id|net|org|co|me|ly)(?![\p{L}\p{N}])(?:\/\S*)?/giu;

// -> { text, flags: [] } ; flags: "phone" | "link" | "offapp"
export const moderate = (raw, max) => {
  const cut = String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const flags = [];
  if (scan(cut).phones.length) flags.push("phone");
  if (LINK.test(cut)) flags.push("link");
  LINK.lastIndex = 0;
  if (scan(cut).keywords.length) flags.push("offapp");
  const text = maskPhones(cut).replace(LINK, "•••");
  LINK.lastIndex = 0;
  return { text, flags };
};

// ---- Reveal (one way) -----------------------------------------------------

export const bothIn = (rv) => Boolean(rv?.tukang && rv?.owner);

// hidden -> revealed when both are in (at now) or the window closed (at closesAt).
// A revealed record is returned as it is: nothing here ever hides it again.
export const reveal = (rv, now) => {
  if (!rv || rv.state === "revealed") return rv;
  if (bothIn(rv)) return { ...rv, state: "revealed", revealedAt: now };
  if (Number.isFinite(now) && now >= rv.closesAt) return { ...rv, state: "revealed", revealedAt: rv.closesAt };
  return rv;
};

export const isRevealed = (o) => o?.reviews?.state === "revealed";

// What one party may see: everything once revealed; before that only its own.
// viewer: "owner" (homeowner) | "tukang".
export const visibleTo = (o, viewer) => {
  const rv = o?.reviews;
  if (!rv) return { tukang: null, owner: null, revealed: false };
  if (rv.state === "revealed") return { tukang: rv.tukang, owner: rv.owner, revealed: true };
  return { tukang: viewer === "owner" ? rv.tukang : null, owner: viewer === "tukang" ? rv.owner : null, revealed: false };
};

const windowOpen = (o, now) => canReview(o) && o.reviews && o.reviews.state === "hidden" && Number.isFinite(now) && now < o.reviews.closesAt;

const withReview = (o, side, record, now) => done({ ...o, reviews: reveal({ ...o.reviews, [side]: record }, now) });

// ---- The homeowner reviews the tukang (F2) ---------------------------------
export const reviewTukang = (o, { stars, text = "", now } = {}, R = ORDER) => {
  if (!canReview(o)) return fail(o, "not_paid");
  if (o.reviews?.tukang) return fail(o, "already");
  if (!windowOpen(o, now)) return fail(o, "closed");
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return fail(o, "stars");
  const m = moderate(text, R.text.review);
  return withReview(o, "tukang", { stars, text: m.text, flags: m.flags, at: now }, now);
};

// ---- Penilaian Pemilik: the tukang assesses the homeowner (F3) ------------
// Automatic facts, frozen when the assessment is sent.
// meals: the meals answer of the job ("owner" | "self" | "unknown" | null).
export const ownerFacts = (o, meals = o?.deal?.meals ?? null) => {
  const dep = (o?.escrow?.ledger || []).find((m) => m.kind === "deposit");
  const due = o?.due?.deposit;
  return {
    paidOnTime: Boolean(dep) && Number.isFinite(due) && dep.at <= due,
    scopeRespected: !(o?.changeOrders || []).some((c) => c.status === "proposed" || c.status === "noted" || c.status === "approved"),
    suguhan: ["owner", "self", "unknown"].includes(meals) ? meals : "none",
  };
};

// Built field by field: no star, rating or average field can ever be stored.
export const reviewOwner = (o, { answers = {}, text = "", now, meals } = {}, R = ORDER) => {
  if (!canReview(o)) return fail(o, "not_paid");
  if (o.reviews?.owner) return fail(o, "already");
  if (!windowOpen(o, now)) return fail(o, "closed");
  if (!OWNER_QUESTIONS.every((q) => ANSWERS.includes(answers?.[q]))) return fail(o, "answers");
  if (String(text ?? "").trim().length > R.text.owner) return fail(o, "long");
  const m = moderate(text, R.text.owner);
  const record = {
    facts: ownerFacts(o, meals),
    answers: Object.fromEntries(OWNER_QUESTIONS.map((q) => [q, answers[q]])),
    text: m.text,
    flags: m.flags,
    at: now,
  };
  return withReview(o, "owner", record, now);
};

// ---- The homeowner's fact record (AD-12, F-23; owner decision A2, 22 Nov 2026) ----
// There is no star score or numeric average for homeowners (AD-12). What the
// record shows are counts of neutral facts: paid on time and meals provided over
// the last jobs (at most lastJobs), and cancellations inside windowDays.
// h: { jobs: [{ date, paidOnTime, meals }], cancellations: [isoDate] }.
export const OWNER_RECORD = { lastJobs: 10, windowDays: 90 };
export const ownerRecord = (h = {}, now = Date.now(), R = OWNER_RECORD) => {
  const last = (h.jobs || []).filter((j) => j && j.date).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, R.lastJobs);
  const from = now - R.windowDays * DAY;
  const cancels = (h.cancellations || []).map((d) => Date.parse(d)).filter((x) => Number.isFinite(x) && x > from && x <= now);
  return {
    jobs: last.length,
    paidOnTime: last.filter((j) => j.paidOnTime === true).length,
    meals: last.filter((j) => j.meals === true).length,
    cancellations: cancels.length,
  };
};

// ---- Rating inputs with the collusion cap (G1-G2) --------------------------
// entry: { id, ownerId, tukangId, at, stars }
const pairOf = (e) => `${e.ownerId}|${e.tukangId}`;

// Greedy, in time order: an entry counts when fewer than maxJobs COUNTED
// entries of the same pair fall in the windowDays before it. So any window of
// windowDays holds at most maxJobs counted jobs of one pair.
// capPairs works on any entry { id, ownerId, tukangId, at } (the leaderboard
// gate uses it on jobs, spec leaderboard-escrow E-22); the entries kept are the
// same objects that came in.
export const capPairs = (entries = [], C = ORDER.collusion) => {
  const list = entries.filter((e) => e && Number.isFinite(e.at))
    .slice().sort((a, b) => a.at - b.at || String(a.id).localeCompare(String(b.id)));
  const kept = new Map();
  const out = [];
  for (const e of list) {
    const k = pairOf(e);
    const prior = (kept.get(k) || []).filter((t) => t > e.at - C.windowDays * DAY);
    if (prior.length < C.maxJobs) {
      out.push(e);
      kept.set(k, [...prior, e.at]);
    } else kept.set(k, prior);
  }
  return out;
};

// Rating entries: only valid stars, then the pair cap.
export const countedEntries = (entries = [], C = ORDER.collusion) =>
  capPairs(entries.filter((e) => e && Number.isInteger(e.stars) && e.stars >= 1 && e.stars <= 5), C);

// -> { [tukangId]: { sum, n } } over counted entries only.
export const ratingInputs = (entries = [], C = ORDER.collusion) => {
  const out = {};
  for (const e of countedEntries(entries, C)) {
    const r = out[e.tukangId] || (out[e.tukangId] = { sum: 0, n: 0 });
    r.sum += e.stars;
    r.n += 1;
  }
  return out;
};

// Entries from orders: revealed homeowner reviews of completed, paid orders.
export const entriesOf = (orders = []) => orders
  .filter((o) => canReview(o) && isRevealed(o) && o.reviews.tukang)
  .map((o) => ({ id: o.id, ownerId: o.ownerId || o.scope?.header?.owner || "owner", tukangId: o.tukangId, at: o.completion.doneAt, stars: o.reviews.tukang.stars }));
