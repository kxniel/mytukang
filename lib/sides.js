// Account sides (Keputusan §3.29; spec direction-c-implementation R6-R10).
// One account per phone number holds one or two sides: "homeowner" and
// "tukang". The worker side owns a TukangProfile id (a seed id for the demo
// account and migrated accounts, an "a-..." id for a profile created in the
// app). Pure except for the shared store keys it reads and writes.
import { ACCOUNT } from "./config.js";
import { get, set, setRole } from "./store.js";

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
// profile: an explicit assignment at migration, not a lookup fallback. (Seed
// ids are checked by shape so the login path does not load the tukang data.)
const SEED_ID = /^t\d{2}$/;
export const migrateAccount = (a, legacyProfile, R = ACCOUNT) =>
  !a || a.sides ? a : { ...a, sides: bothSides(a.createdAt ?? null, SEED_ID.test(legacyProfile || "") ? legacyProfile : R.demoProfile), schema: 2 };

export const isActive = (a, side) => Boolean(a?.sides?.[side]?.active);
export const activeSides = (a) => SIDES.filter((s) => isActive(a, s));

// The NIK verification status of the worker side (K-17; Akun dan keamanan):
// "none" without a worker side, "pending" while its profile is a draft (KTP,
// payout account and references not completed), "verified" once a NIK hash is
// stored or the demo profile carries its (sample) verification.
export const nikStatus = (a, profile = null) => {
  if (!isActive(a, "tukang")) return "none";
  if (a.sides.tukang.status === "draft") return "pending";
  return a.sides.tukang.nikHash || profile?.verification?.status === "verified" ? "verified" : "pending";
};
export const ownProfileId = (a) => (isActive(a, "tukang") ? a.sides.tukang.profileId || null : null);

// ---- Profiles created in the app (shared key ownProfiles) ------------------

const own = () => {
  const v = get("ownProfiles", {});
  return v && typeof v === "object" ? v : {};
};
export const ownProfile = (id) => own()[id] || null;
export const saveOwnProfile = (p) => set("ownProfiles", { ...own(), [p.id]: p });
// App-created profiles that are complete (a draft is never listed). The seed
// lookups that need data/tukang.js live in lib/profile.js.
export const completeOwnProfiles = () => Object.values(own()).filter((p) => p.status === "complete");

// Write one account back (shared key accounts).
export const saveAccount = (a) => set("accounts", { ...(get("accounts", {}) || {}), [a.phone]: a });

// ---- Sanction events (Keputusan §3.29), attached to the identity ----------
// Stored in the shared key `sanctions`; lib/strikes.js sanctionsOf() computes
// the standing. In the demo they come only from the demo panel simulators.
export const sanctionEvents = (identity) => (get("sanctions", []) || []).filter((e) => !identity || e.identity === identity);
export const addSanction = (e) => set("sanctions", [...(get("sanctions", []) || []), e]);
// The SIMULASI appeal of one event (B-19, §3.3): it opens; the review is not modelled.
export const appealSanction = (id, now = Date.now()) =>
  set("sanctions", (get("sanctions", []) || []).map((e) => (e.id === id && !e.appeal ? { ...e, appeal: { at: now, status: "open" } } : e)));

// ---- Arrival line (spec R9.4): after any side switch, Rumah and Beranda say
// which side you are on for the first 3 sessions after the switch. ----------
export const ARRIVAL_SESSIONS = 3;
export const recordSwitch = (side) => set("arrival", { side, fromSession: get("sessions", 0) || 0 });
// THE side switch (Akun and the arrival line, design §10.5): only to an active
// side; false means the caller shows the guard ("Mode Tukang belum aktif").
export const switchTo = (a, side) => {
  if (!isActive(a, side)) return false;
  setRole(side);
  recordSwitch(side);
  return true;
};
export const showArrival = (side) => {
  const a = get("arrival", null);
  return Boolean(a && a.side === side && (get("sessions", 0) || 0) - a.fromSession < ARRIVAL_SESSIONS);
};
