// Profile logic for the two roles. No markup, no network.
// The tukang role shows one seeded demo tukang (picker labelled `sim`);
// simulated completed jobs live in localStorage and only affect the tukang side.
import { TUKANG, byId } from "../data/tukang.js";
import { BEGINNER } from "./config.js";
import { get, set } from "./store.js";

const DEFAULT_TUKANG = "t03";

export const getProfileTukangId = () => (byId(get("profileTukang")) ? get("profileTukang") : DEFAULT_TUKANG);
export const setProfileTukangId = (id) => byId(id) && set("profileTukang", id);
export const getProfileTukang = () => byId(getProfileTukangId());

// ---- Simulated completed jobs -------------------------------------------

const allDemoJobs = () => {
  const v = get("demoJobs", {});
  return v && typeof v === "object" ? v : {};
};

export const getDemoJobs = (id) => (Array.isArray(allDemoJobs()[id]) ? allDemoJobs()[id] : []);

export const addDemoJob = (id, rating, now = Date.now()) => {
  if (!byId(id) || !(rating >= 1 && rating <= 5)) return false;
  const all = allDemoJobs();
  all[id] = [...getDemoJobs(id), { date: new Date(now).toISOString().slice(0, 10), rating }];
  set("demoJobs", all);
  return true;
};

export const resetDemoJobs = (id) => {
  const all = allDemoJobs();
  delete all[id];
  set("demoJobs", all);
};

export const jobsFor = (t) => [...(t.jobs || []), ...getDemoJobs(t.id)];

// Seed rating combined with the ratings of simulated jobs (weighted average).
export const statsFor = (t) => {
  const extra = getDemoJobs(t.id);
  const count = (t.reviewCount || 0) + extra.length;
  if (!count) return { rating: null, reviewCount: 0 };
  const sum = (t.rating || 0) * (t.reviewCount || 0) + extra.reduce((s, j) => s + j.rating, 0);
  return { rating: Math.round((sum / count) * 10) / 10, reviewCount: count };
};

// ---- Beginner label (derived, so it disappears on its own) --------------

export const goodJobCount = (t) => jobsFor(t).filter((j) => j.rating >= BEGINNER.goodRating).length;

export const isVerified = (t) => t?.verification?.status === "verified";

export const isBeginner = (t) =>
  t?.badge === "beginner_verified" && isVerified(t) && goodJobCount(t) < BEGINNER.graduateJobs;

// ---- Leaderboard and team -----------------------------------------------

// Rank among rated tukang: higher rating first, then more reviews. null when unrated.
export const leaderboard = () =>
  TUKANG.map((t) => ({ t, s: statsFor(t) }))
    .filter((x) => x.s.rating != null)
    .sort((a, b) => b.s.rating - a.s.rating || b.s.reviewCount - a.s.reviewCount);

export const leaderboardRank = (t) => {
  const board = leaderboard();
  const i = board.findIndex((x) => x.t.id === t.id);
  return i < 0 ? null : { rank: i + 1, total: board.length };
};

// Resolves team entries to { name, registered, tukangId? }.
export const teamOf = (t) =>
  (t.team || []).map((m) => {
    const member = m.tukangId ? byId(m.tukangId) : null;
    return member
      ? { name: member.name, registered: true, tukangId: member.id, role: member.role }
      : { name: m.name, registered: false };
  });

// "0812-0000-1301" -> "0812 •••• 1301" (references are fake, still shown masked).
export const maskPhone = (phone) => {
  const d = String(phone ?? "").replace(/\D/g, "");
  return d.length < 8 ? "••••" : `${d.slice(0, 4)} •••• ${d.slice(-4)}`;
};
