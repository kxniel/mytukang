// Account management on Akun dan keamanan and Pengaturan (combined fix session 2,
// K-01 / K-15 / K-17): change the number with the demo OTP, delete the account,
// restart the demo data, delete this phone's data. Kept out of lib/auth.js so the
// login and Rumah routes do not load it. SIMULASI: local only, no SMS.
import { AUTH } from "./config.js";
import { get, set, del, clearData } from "./store.js";
import { blockHash } from "./identity.js";
import { normalizePhone, getSession, getAccount } from "./auth.js";

const MINUTE = 60 * 1000;

// ---- Change number (Akun > Keamanan, K-01): a new number, then the demo OTP --
// mytukang:phoneChange = { from, phone, issuedAt, expiresAt, attempts, lockedUntil }.
// The same code, validity and lock as the login OTP (AUTH); SIMULASI, no SMS.
export const getPhoneChange = (now = Date.now()) => {
  const c = get("phoneChange");
  const s = getSession(now);
  if (!c || typeof c !== "object" || !s || c.from !== s.phone) return null;
  if (c.lockedUntil && now >= c.lockedUntil) {
    c.lockedUntil = null;
    c.attempts = 0;
    set("phoneChange", c);
  }
  return c;
};

// -> { ok: true, phone } | { ok: false, error: "session" | "phone" | "same" | "taken" | "locked" }
export const requestPhoneChange = (raw, now = Date.now()) => {
  const s = getSession(now);
  if (!s) return { ok: false, error: "session" };
  const phone = normalizePhone(raw);
  if (!phone) return { ok: false, error: "phone" };
  if (phone === s.phone) return { ok: false, error: "same" };
  // One phone number = one account (Keputusan §3.16).
  if ((get("accounts", {}) || {})[phone]) return { ok: false, error: "taken" };
  const prev = getPhoneChange(now);
  if (prev?.lockedUntil) return { ok: false, error: "locked", lockedUntil: prev.lockedUntil };
  set("phoneChange", { from: s.phone, phone, issuedAt: now, expiresAt: now + AUTH.otpTtlMinutes * MINUTE, attempts: prev?.attempts ?? 0, lockedUntil: null });
  return { ok: true, phone };
};

// Back to the number field; a wrong-attempt count or lock is kept.
export const cancelPhoneChange = (now = Date.now()) => {
  const c = getPhoneChange(now);
  if (!c) return;
  if (c.attempts || c.lockedUntil) set("phoneChange", { ...c, phone: null });
  else del("phoneChange");
};

// -> { ok: true, phone } | { ok: false, error: "none" | "locked" | "format" | "expired" | "wrong" | "taken", ... }
export const verifyPhoneChange = (code, now = Date.now()) => {
  const c = getPhoneChange(now);
  if (!c?.phone) return { ok: false, error: "none" };
  if (c.lockedUntil) return { ok: false, error: "locked", lockedUntil: c.lockedUntil };
  const value = String(code ?? "").trim();
  if (!/^\d{6}$/.test(value)) return { ok: false, error: "format" };
  if (now > c.expiresAt) return { ok: false, error: "expired" };
  if (value !== AUTH.demoOtpCode) {
    c.attempts = (c.attempts || 0) + 1;
    if (c.attempts >= AUTH.maxWrongAttempts) c.lockedUntil = now + AUTH.lockMinutes * MINUTE;
    set("phoneChange", c);
    return c.lockedUntil ? { ok: false, error: "locked", lockedUntil: c.lockedUntil } : { ok: false, error: "wrong", attemptsLeft: AUTH.maxWrongAttempts - c.attempts };
  }
  const accounts = get("accounts", {}) || {};
  if (accounts[c.phone]) return { ok: false, error: "taken" };
  const a = accounts[c.from];
  if (!a) return { ok: false, error: "none" };
  delete accounts[c.from];
  accounts[c.phone] = { ...a, id: a.id || a.phone, phone: c.phone, phoneChangedAt: now };
  set("accounts", accounts);
  // The NIK index points at the account's number.
  const idx = get("nikIndex", {}) || {};
  set("nikIndex", Object.fromEntries(Object.entries(idx).map(([h, ph]) => [h, ph === c.from ? c.phone : ph])));
  set("session", { ...getSession(now), phone: c.phone });
  del("phoneChange");
  return { ok: true, phone: c.phone };
};

// ---- Delete the account (Akun > Keamanan, Keputusan §3.16) -----------------
// The account, its own worker profiles and every role's data leave this
// phone; a worker NIK is kept only as its keyed hash on the blocklist, so it
// cannot open a worker side again. Language and appearance stay (device settings).
export const deleteAccount = (now = Date.now()) => {
  const s = getSession(now);
  const a = getAccount(now);
  if (!s || !a) return false;
  if (a.sides?.tukang?.nikHash) blockHash(a.sides.tukang.nikHash);
  const blocked = get("nikBlocklist", []) || [];
  const accounts = get("accounts", {}) || {};
  const own = get("ownProfiles", {}) || {};
  const idx = get("nikIndex", {}) || {};
  const sanctions = get("sanctions", []) || [];
  delete accounts[s.phone];
  delete own[a.sides?.tukang?.profileId];
  clearData({ keep: ["lang", "appearance", "contrast", "notifyPrefs", "accounts", "ownProfiles", "nikIndex", "nikBlocklist", "sanctions"] });
  set("accounts", accounts);
  set("ownProfiles", own);
  set("nikIndex", Object.fromEntries(Object.entries(idx).filter(([, ph]) => ph !== s.phone)));
  set("nikBlocklist", blocked);
  // Sanctions stay attached to the identity (§3.29): deleting never clears them.
  set("sanctions", sanctions);
  return true;
};

// ---- Demo data (Pengaturan > Data demo) ------------------------------------
// Restart lives in lib/auth.js (it re-opens the session without an OTP, so that
// stays private there); deleting this phone's data is plain storage.
export { restartDemo } from "./auth.js";
// Delete everything this app stored on this phone (logs out).
export const deleteDeviceData = () => clearData({ keep: [] });

