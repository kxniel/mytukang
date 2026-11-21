// NIK anchor of the worker side (Keputusan B-23, §3.16, §3.29; spec
// direction-c-implementation R6.2-R6.3). The NIK is never stored whole: only
// its keyed hash (HMAC-SHA-256 with the demo key) is stored, and the one-NIK
// rule and the blocklist both compare hashes. The raw NIK exists only in the
// form field and in the argument of these functions.
import { IDENTITY } from "./config.js";
import { get, set } from "./store.js";

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

export const isNik = (nik) => typeof nik === "string" && new RegExp(`^\\d{${IDENTITY.nikDigits}}$`).test(nik);

export const hashNik = async (nik, key = IDENTITY.demoKey) => {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(nik)));
};

const index = () => get("nikIndex", {}) || {};
const blocklist = () => get("nikBlocklist", []) || [];

// -> { ok: true, hash } | { ok: false, error: "format" | "blocked" | "taken" }
export const claimNik = async (phone, nik) => {
  if (!isNik(nik)) return { ok: false, error: "format" };
  const hash = await hashNik(nik);
  if (blocklist().includes(hash)) return { ok: false, error: "blocked" };
  const owner = index()[hash];
  if (owner && owner !== phone) return { ok: false, error: "taken" };
  set("nikIndex", { ...index(), [hash]: phone });
  return { ok: true, hash };
};

// A closed identity (e.g. S-20, S-31): its hash can never activate a worker side again.
export const blockHash = (hash) => !blocklist().includes(hash) && set("nikBlocklist", [...blocklist(), hash]);
