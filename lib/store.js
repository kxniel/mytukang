import { STORAGE_PREFIX } from "./config.js";

// localStorage wrapper. Falls back to memory when storage is blocked
// (private mode, full disk) so the shell never throws.
const mem = new Map();

export const get = (key, fallback = null) => {
  try {
    const v = localStorage.getItem(STORAGE_PREFIX + key);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return mem.has(key) ? mem.get(key) : fallback;
  }
};

export const set = (key, value) => {
  mem.set(key, value);
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    /* memory fallback already set */
  }
};

export const del = (key) => {
  mem.delete(key);
  try {
    localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    /* memory entry already removed */
  }
};

// Account mode: "homeowner" (Find a tukang) or "tukang" (Work as tukang).
export const ROLES = ["homeowner", "tukang"];
export const getRole = () => (ROLES.includes(get("role")) ? get("role") : "homeowner");
export const setRole = (r) => ROLES.includes(r) && set("role", r);
