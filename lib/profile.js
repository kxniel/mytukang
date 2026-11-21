// Profile logic for the two roles. No markup, no network.
// The tukang role shows one seeded demo tukang (picker labelled `sim`);
// simulated completed jobs live in localStorage and only affect the tukang side.
import { TUKANG, byId } from "../data/tukang.js";
import { get, set, del } from "./store.js";
import { getAccount } from "./auth.js";
import { ownProfileId, ownProfile, completeOwnProfiles } from "./sides.js";

// Seed or app-created, by its own id. Never a substitute profile.
export const profileById = (id) => (typeof id === "string" ? ownProfile(id) || byId(id) : null);
// Profiles that may be listed in search and on the leaderboard: the seed set
// plus app-created profiles that are complete (spec R7.3).
export const listedTukang = () => [...TUKANG, ...completeOwnProfiles()];

// The worker-side profile (spec direction-c-implementation R6.4): the seed
// tukang the demo panel impersonates (profileTukang), else the account's OWN
// profile, keyed by its own id. There is no substitute profile: no worker side
// means null.
export const getProfileTukangId = () => {
  if (byId(get("profileTukang"))) return get("profileTukang");
  const own = ownProfileId(getAccount());
  return own && profileById(own) ? own : null;
};
export const setProfileTukangId = (id) => byId(id) && set("profileTukang", id);
export const clearImpersonation = () => del("profileTukang");
export const getProfileTukang = () => profileById(getProfileTukangId());

// The rate is older than 30 days by the real clock (structure.md entity 6, the
// same rule as material prices; spec R14.6).
export const rateStale = (x, now = Date.now()) => {
  const at = Date.parse(x?.rateUpdatedAt || "");
  return !Number.isFinite(at) || now - at > 30 * 86400000;
};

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

// ---- Verification -----------------------------------------------------------
// There is no "beginner" label: the only labels for a new tukang are the ones
// Keputusan Final v1.1 defines ("Tukang Baru", E-25; "Job Perdana", E-18).

export const isVerified = (t) => t?.verification?.status === "verified";

// ---- Team -----------------------------------------------------------------

// The rank lives in lib/standing.js (per kabupaten/kota and per skill, spec
// leaderboard-escrow A1): there is no national rank.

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
