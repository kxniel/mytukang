// Simulated phone + OTP login. Local only: no SMS, no WhatsApp, no network.
// Every function takes an optional `now` (ms) so tests can move time.
import { AUTH, ACCOUNT } from "./config.js";
import { get, set, del, hasRole, setRole, clearData } from "./store.js";
import { newSides, migrateAccount, activeSides, saveOwnProfile } from "./sides.js";
import { DEMO_REPUTATION } from "../data/account.js";

const MINUTE = 60 * 1000;

// Accepts 08…, 628… or +628… with spaces, dots, dashes or brackets.
// Returns the normalised "+628…" form, or null if it is not an Indonesian mobile number.
export const normalizePhone = (input) => {
  const digits = String(input ?? "").replace(/[\s.\-()]/g, "");
  const m = /^(?:\+62|62|0)(8[1-9]\d{7,10})$/.exec(digits);
  return m ? "+62" + m[1] : null;
};

// "+6281200000000" -> "+62 812 0000 0000"
export const formatPhone = (phone) => {
  const n = String(phone ?? "").replace(/^\+62/, "");
  return ["+62", n.slice(0, 3), n.slice(3, 7), n.slice(7)].filter(Boolean).join(" ");
};

// "+6281200001234" -> "+62 812-••••-1234": how Akun shows the own number
// (K-01): the first three and the last four digits, never the whole number.
export const maskedPhone = (phone) => {
  const n = String(phone ?? "").replace(/^\+62/, "").replace(/\D/g, "");
  return n.length < 8 ? "+62 ••••" : `+62 ${n.slice(0, 3)}-••••-${n.slice(-4)}`;
};

const addMonths = (ms, months) => {
  const d = new Date(ms);
  d.setMonth(d.getMonth() + months);
  return d.getTime();
};

// ---- OTP challenge ------------------------------------------------------

// Reads the challenge and lifts an expired lock (which also resets the attempt count).
export const getOtp = (now = Date.now()) => {
  const o = get("otp");
  if (!o || typeof o !== "object") return null;
  if (o.lockedUntil && now >= o.lockedUntil) {
    o.lockedUntil = null;
    o.attempts = 0;
    set("otp", o);
  }
  return o;
};

export const isLocked = (now = Date.now()) => Boolean(getOtp(now)?.lockedUntil);

// Starts a challenge for a phone number. The wrong-attempt count and any lock
// carry over, so changing the number or resending cannot bypass the lock.
export const requestOtp = (rawPhone, now = Date.now()) => {
  const phone = normalizePhone(rawPhone);
  if (!phone) return { ok: false, error: "phone" };
  const prev = getOtp(now);
  set("otp", {
    phone,
    issuedAt: now,
    expiresAt: now + AUTH.otpTtlMinutes * MINUTE,
    attempts: prev?.attempts ?? 0,
    lockedUntil: prev?.lockedUntil ?? null,
  });
  return { ok: true, phone };
};

export const resendOtp = (now = Date.now()) => {
  const o = getOtp(now);
  if (!o?.phone || o.lockedUntil) return false;
  set("otp", { ...o, issuedAt: now, expiresAt: now + AUTH.otpTtlMinutes * MINUTE });
  return true;
};

// Back to the phone step. Keeps the attempt count and lock if there are any.
export const cancelOtp = (now = Date.now()) => {
  const o = getOtp(now);
  if (!o) return;
  if (o.attempts || o.lockedUntil) set("otp", { ...o, phone: null });
  else del("otp");
};

// Returns { ok: true } or { ok: false, error: "none"|"locked"|"format"|"expired"|"wrong", ... }.
// Only a wrong 6-digit code counts as an attempt.
export const verifyOtp = (code, now = Date.now()) => {
  const o = getOtp(now);
  if (!o?.phone) return { ok: false, error: "none" };
  if (o.lockedUntil) return { ok: false, error: "locked", lockedUntil: o.lockedUntil };
  const value = String(code ?? "").trim();
  if (!/^\d{6}$/.test(value)) return { ok: false, error: "format" };
  if (now > o.expiresAt) return { ok: false, error: "expired" };
  if (value !== AUTH.demoOtpCode) {
    o.attempts = (o.attempts || 0) + 1;
    if (o.attempts >= AUTH.maxWrongAttempts) o.lockedUntil = now + AUTH.lockMinutes * MINUTE;
    set("otp", o);
    return o.lockedUntil
      ? { ok: false, error: "locked", lockedUntil: o.lockedUntil }
      : { ok: false, error: "wrong", attemptsLeft: AUTH.maxWrongAttempts - o.attempts };
  }
  del("otp");
  startSession(o.phone, now);
  return { ok: true };
};

// ---- Session and account ------------------------------------------------

const startSession = (phone, now) => {
  const accounts = get("accounts", {}) || {};
  if (!accounts[phone]) {
    accounts[phone] = { phone, createdAt: now, reputation: JSON.parse(JSON.stringify(DEMO_REPUTATION)), sides: newSides(phone, now), schema: 2 };
    // The drawn demo number enters the homeowner side on its first open (§3.29).
    if (phone === ACCOUNT.demoPhone && !hasRole()) setRole("homeowner");
  } else accounts[phone] = migrateAccount(accounts[phone], get("profileTukang"));
  set("accounts", accounts);
  set("session", { phone, createdAt: now, expiresAt: addMonths(now, AUTH.sessionMonths) });
};

// "Coba demo" on the welcome face (palette + welcome brief, 22 Nov 2026): a
// session on the drawn demo account (ACCOUNT.demoPhone, both sides active with
// ACCOUNT.demoProfile) with no form and no OTP screen, entering the homeowner
// side so it lands on Rumah. Only this fixed demo number is ever started this
// way; every other number goes through requestOtp/verifyOtp, and the OTP
// attempt count and lock are left as they are.
export const startDemo = (now = Date.now()) => {
  startSession(ACCOUNT.demoPhone, now);
  setRole("homeowner");
  return getSession(now);
};

export const getSession = (now = Date.now()) => {
  const s = get("session");
  if (!s || typeof s.phone !== "string" || !(s.expiresAt > now)) {
    if (s) del("session");
    return null;
  }
  return s;
};

export const isLoggedIn = (now = Date.now()) => getSession(now) !== null;

export const getAccount = (now = Date.now()) => {
  const s = getSession(now);
  if (!s) return null;
  const accounts = get("accounts", {}) || {};
  const a = accounts[s.phone];
  if (!a || a.sides) return a ?? null;
  // An account from an earlier build: both sides active (spec R6.5).
  accounts[s.phone] = migrateAccount(a, get("profileTukang"));
  set("accounts", accounts);
  return accounts[s.phone];
};

export const logout = () => {
  del("session");
  del("otp");
};

// The account's stable id: its first phone number. A changed number keeps it,
// so orders, the pair cap and sanctions still see the same person.
export const accountIdNow = (now = Date.now()) => {
  const a = getAccount(now);
  return a ? a.id || a.phone : null;
};

// ---- Demo data (Pengaturan > Data demo; called through lib/account.js) ----
// Restart: every order, job post, chat, interest and sanction on this phone is
// cleared and the account starts again as on its first login; the session,
// the side in use, the language and the appearance stay.
export const restartDemo = (now = Date.now()) => {
  const s = getSession(now);
  clearData({ keep: ["session", "role", "lang", "appearance", "contrast", "notifyPrefs"] });
  if (s) startSession(s.phone, now);
  return Boolean(s);
};
// ---- First login: the side choice (Keputusan §3.29; spec R7) ---------------
// A logged-in account with no active side must choose one first.
export const needsSide = (now = Date.now()) => isLoggedIn(now) && activeSides(getAccount(now)).length === 0;

// A worker profile in DRAFT: not listed in search or on the leaderboard until
// its KTP/NIK hash, payout account and references are completed through the
// add-side form (all SIMULASI). Its id is its own ("a-" + 8 hex).
export const draftProfile = (id, phone, now = Date.now()) => ({
  id, name: `Tukang ${String(phone).slice(-4)}`, role: "builder", status: "draft", skills: [], dailyRate: 140000,
  rateUpdatedAt: new Date(now).toISOString().slice(0, 10), overtimeRate: 0, hours: { start: "08:00", end: "16:00" },
  city: "kota_bandung", areas: [], rating: 0, reviewCount: 0, team: [], badge: null,
  verification: { path: "none", status: "pending" }, bpjsBpu: null, portfolio: [], references: [], jobs: [],
});

export const chooseSide = (side, now = Date.now(), rand = Math.random) => {
  const s = getSession(now);
  if (!s || !["homeowner", "tukang"].includes(side)) return null;
  const accounts = get("accounts", {}) || {};
  const a = accounts[s.phone];
  if (!a) return null;
  const sides = { ...a.sides };
  if (side === "homeowner") sides.homeowner = { active: true, since: now };
  else {
    const id = "a-" + Math.floor(rand() * 0xffffffff).toString(16).padStart(8, "0");
    saveOwnProfile(draftProfile(id, s.phone, now));
    sides.tukang = { active: true, since: now, profileId: id, status: "draft" };
  }
  accounts[s.phone] = { ...a, sides };
  set("accounts", accounts);
  setRole(side);
  return accounts[s.phone];
};
