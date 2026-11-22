import { STORAGE_PREFIX } from "./config.js";

// localStorage wrapper. Falls back to memory when storage is blocked
// (private mode, full disk) so the shell never throws.
//
// Role isolation (spec .kiro/specs/role-clarity/ A1-A6): one phone = one
// account with two roles. Per-user state is stored per role, here and only
// here, so every caller is scoped without knowing it: a scoped key is kept
// under "mytukang:<role>:<key>" of the ACTIVE role. Shared keys (account
// identity, language, theme, Halloween) keep one value for both roles.
const mem = new Map();

export const ROLES = ["homeowner", "tukang"];

export const SCOPED_KEYS = ["jobPosts", "postDraft", "bookings", "chats", "interest", "notAFit", "availability", "notifications", "interestOutcomes"];
export const SHARED_KEYS = ["accounts", "session", "otp", "role", "profileTukang", "demoJobs", "lang", "appearance", "contrast",
  "ownProfiles", "nikIndex", "nikBlocklist", "sanctions", "demoWorkerThread", "sessions", "arrival", "phoneChange", "notifyPrefs"];
const SCOPED = new Set(SCOPED_KEYS);

const rawGet = (phys, fallback = null) => {
  try {
    const v = localStorage.getItem(STORAGE_PREFIX + phys);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return mem.has(phys) ? mem.get(phys) : fallback;
  }
};

const rawSet = (phys, value) => {
  mem.set(phys, value);
  try {
    localStorage.setItem(STORAGE_PREFIX + phys, JSON.stringify(value));
  } catch {
    /* memory fallback already set */
  }
};

const rawDel = (phys) => {
  mem.delete(phys);
  try {
    localStorage.removeItem(STORAGE_PREFIX + phys);
  } catch {
    /* memory entry already removed */
  }
};

// Account mode: "homeowner" (Find a tukang) or "tukang" (Work as tukang). Shared.
export const getRole = () => (ROLES.includes(rawGet("role")) ? rawGet("role") : "homeowner");
export const setRole = (r) => ROLES.includes(r) && (rawSet("role", r), true);
// Whether this device has a last-used side yet (spec direction-c-implementation R9.1).
export const hasRole = () => ROLES.includes(rawGet("role"));

const physOf = (role, key) => `${role}:${key}`;

// ---- One-time migration of unscoped (legacy) data (A6) ---------------------

// jobPosts, postDraft, bookings, chats, notifications -> homeowner (only the
// homeowner posts and books; chats and notifications belong to an order).
const TUKANG_KEYS = ["notAFit", "availability"];
const isList = Array.isArray;
const isMap = (v) => v && typeof v === "object" && !isList(v);

// Merge legacy into what the scope already holds: scoped items win.
const merge = (scoped, legacy, idOf) => {
  if (scoped == null) return legacy;
  if (isList(scoped) && isList(legacy)) {
    const seen = new Set(scoped.map(idOf));
    return [...scoped, ...legacy.filter((x) => !seen.has(idOf(x)))];
  }
  if (isMap(scoped) && isMap(legacy)) {
    if (isList(scoped.off) || isList(legacy.off)) return { ...legacy, ...scoped, off: [...new Set([...(scoped.off || []), ...(legacy.off || [])])] };
    return { ...legacy, ...scoped };
  }
  return scoped;
};

const keyOf = (x) => (x && typeof x === "object" ? x.id ?? `${x.postId}|${x.tukangId}|${x.at}` : JSON.stringify(x));

const moveTo = (role, key, value) => rawSet(physOf(role, key), merge(rawGet(physOf(role, key)), value, keyOf));

// "Saya bisa" from the tukang screen: one entry alone at its (job, time), by
// the account's tukang profile. The SIMULASI button on the homeowner's job
// page writes one batch with one time for many tukang.
export const splitInterest = (entries, profileTukang) => {
  const list = isList(entries) ? entries : [];
  const group = (e) => `${e?.postId}|${e?.at}`;
  const size = list.reduce((m, e) => m.set(group(e), (m.get(group(e)) || 0) + 1), new Map());
  const tukang = list.filter((e) => e && e.tukangId === profileTukang && size.get(group(e)) === 1);
  return { tukang, homeowner: list.filter((e) => !tukang.includes(e)) };
};

// Moves one legacy key into the role scopes, then removes it. Runs whenever a
// legacy value exists (data from before this change, or an old cached app
// version still writing it), so nothing is ever left behind or lost.
const migrateKey = (key) => {
  const legacy = rawGet(key);
  if (legacy == null) return false;
  if (key === "interest") {
    const s = splitInterest(legacy, rawGet("profileTukang") || "t03");
    if (s.tukang.length) moveTo("tukang", key, s.tukang);
    if (s.homeowner.length) moveTo("homeowner", key, s.homeowner);
  } else if (key === "postDraft") {
    if (rawGet(physOf("homeowner", key)) == null) rawSet(physOf("homeowner", key), legacy);
  } else {
    moveTo(TUKANG_KEYS.includes(key) ? "tukang" : "homeowner", key, legacy);
  }
  rawDel(key);
  return true;
};

export const migrateScopes = () => SCOPED_KEYS.map(migrateKey).some(Boolean);

// ---- One-time appearance migration (spec direction-c-implementation R22) ----
// The pre-C keys (mode, palette, Halloween switch) map to the appearance radio
// and the Kontras tinggi switch, then are deleted. Only this reader names them.
// Palette brief (22 Nov 2026): the cream/terracotta "terang" became "biru";
// "gelap" and "halloween" keep their keys. A saved "terang" is rewritten once.
const LEGACY_APPEARANCE = ["theme", "palette", "halloween"];
export const migrateAppearance = () => {
  const renamed = rawGet("appearance") === "terang";
  if (renamed) rawSet("appearance", "biru");
  const [mode, pal, hw] = LEGACY_APPEARANCE.map((k) => rawGet(k));
  if (mode === null && pal === null && hw === null) return renamed;
  if (rawGet("appearance") === null) {
    // Halloween on -> Kostum Halloween; else a saved mode wins (violet was only
    // the default palette); else the palette (violet -> Biru, navy -> Gelap).
    const a = hw === true ? "halloween" : mode === "dark" ? "gelap" : mode === "light" ? "biru" : pal === "navy" ? "gelap" : "biru";
    rawSet("appearance", a);
  }
  if (pal === "contrast" && rawGet("contrast") === null) rawSet("contrast", true);
  LEGACY_APPEARANCE.forEach(rawDel);
  return true;
};
migrateAppearance();

const phys = (key) => {
  if (!SCOPED.has(key)) return key;
  migrateKey(key);
  return physOf(getRole(), key);
};

// ---- Public API: scoped keys follow the active role ------------------------

export const get = (key, fallback = null) => rawGet(phys(key), fallback);
export const set = (key, value) => rawSet(phys(key), value);
export const del = (key) => rawDel(phys(key));

// One role's scope, explicitly (migration checks and tests only).
export const getAs = (role, key, fallback = null) => {
  if (!ROLES.includes(role) || !SCOPED.has(key)) return fallback;
  migrateKey(key);
  return rawGet(physOf(role, key), fallback);
};
export const setAs = (role, key, value) => {
  if (!ROLES.includes(role) || !SCOPED.has(key)) return false;
  migrateKey(key);
  rawSet(physOf(role, key), value);
  return true;
};

// Removes every value this app stored on the device (every role scope and the
// shared keys) except the shared keys in `keep` (Pengaturan > Data demo, Akun >
// Hapus akun). The tab's session counter goes too.
export const clearData = ({ keep = [] } = {}) => {
  const stay = new Set(keep);
  const drop = (phys) => !stay.has(phys);
  for (const k of [...mem.keys()]) if (drop(k)) mem.delete(k);
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
    for (const k of keys) if (k && k.startsWith(STORAGE_PREFIX) && drop(k.slice(STORAGE_PREFIX.length))) localStorage.removeItem(k);
  } catch {
    /* memory entries already removed */
  }
  try {
    sessionStorage.removeItem(STORAGE_PREFIX + "counted");
  } catch {
    sessionMem.delete("counted");
  }
};

// ---- Sessions (spec direction-c-implementation R9.3) ----------------------
// A session is one app load until the tab or browser is closed: counted once
// per tab through sessionStorage (memory fallback when it is unavailable).
const sessionMem = new Map();
const tabFlag = (k, v) => {
  try {
    if (v === undefined) return sessionStorage.getItem(STORAGE_PREFIX + k);
    sessionStorage.setItem(STORAGE_PREFIX + k, v);
  } catch {
    if (v === undefined) return sessionMem.get(k) ?? null;
    sessionMem.set(k, v);
  }
  return v;
};
export const countSession = () => {
  if (tabFlag("counted") !== null) return rawGet("sessions", 0);
  tabFlag("counted", "1");
  const n = (rawGet("sessions", 0) || 0) + 1;
  rawSet("sessions", n);
  return n;
};
