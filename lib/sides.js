// Account sides (Keputusan §3.29; spec direction-c-implementation R6-R10).
// One account per phone number holds one or two sides: "homeowner" and
// "tukang". The worker side owns a TukangProfile id (a seed id for the demo
// account and migrated accounts, an "a-..." id for a profile created in the
// app). Pure except for the shared store keys it reads and writes.
import { ACCOUNT } from "./config.js";
import { get, set } from "./store.js";
import { byId, TUKANG } from "../data/tukang.js";

export const SIDES = ["homeowner", "tukang"];

const bothSides = (now, profileId) => ({
  homeowner: { active: true, since: now },
  tukang: { active: true, since: now, profileId, status: "complete" },
});
const noSides = () => ({
  homeowner: { active: false, since: null },
  tukang: { active: false, since: null, profileId: null, status: null },
});

// The sides a NEW account starts with: the demo number and every account while
// the gate is off get both sides; with the gate on a fresh number gets none.
export const newSides = (phone, now, R = ACCOUNT) =>
  phone === R.demoPhone || !R.sideGate ? bothSides(now, R.demoProfile) : noSides();

// An account from an earlier build (no `sides`) gets both sides active. Its
// worker profile is the seed profile the device had chosen, else the demo
// profile: an explicit assignment at migration, not a lookup fallback.
export const migrateAccount = (a, legacyProfile, R = ACCOUNT) =>
  !a || a.sides ? a : { ...a, sides: bothSides(a.createdAt ?? null, byId(legacyProfile) ? legacyProfile : R.demoProfile), schema: 2 };

export const isActive = (a, side) => Boolean(a?.sides?.[side]?.active);
export const activeSides = (a) => SIDES.filter((s) => isActive(a, s));
export const ownProfileId = (a) => (isActive(a, "tukang") ? a.sides.tukang.profileId || null : null);

// ---- Profiles created in the app (shared key ownProfiles) ------------------

const own = () => {
  const v = get("ownProfiles", {});
  return v && typeof v === "object" ? v : {};
};
export const ownProfile = (id) => own()[id] || null;
export const saveOwnProfile = (p) => set("ownProfiles", { ...own(), [p.id]: p });
// Seed or app-created, by its own id. Never a substitute profile.
export const profileById = (id) => (typeof id === "string" ? ownProfile(id) || byId(id) : null);
// Profiles that may be listed in search and on the leaderboard: the seed set
// plus app-created profiles that are complete (a draft is never listed).
export const listedTukang = () => [...TUKANG, ...Object.values(own()).filter((p) => p.status === "complete")];

// Write one account back (shared key accounts).
export const saveAccount = (a) => set("accounts", { ...(get("accounts", {}) || {}), [a.phone]: a });
