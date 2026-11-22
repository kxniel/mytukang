// Minimal DOM and localStorage stub for Node tests (no dependency).
// Import this BEFORE any app module.
export const store = {};
globalThis.localStorage = {
  getItem: (k) => store[k] ?? null,
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
  key: (i) => Object.keys(store)[i] ?? null,
  get length() { return Object.keys(store).length; },
};
const mk = () => ({
  innerHTML: "", className: "", hidden: false, listeners: {}, setAttribute() {},
  querySelectorAll: () => [], querySelector: () => null,
  addEventListener(type, fn) { this.listeners[type] = fn; },
});
export const els = { main: mk(), nav: mk(), top: mk() };
export const root = { lang: "", dataset: {} };
globalThis.document = {
  getElementById: (id) => els[id] || null, title: "", documentElement: root,
  querySelector: () => ({ setAttribute() {} }),
};
globalThis.location = { hash: "" };
globalThis.window = { addEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false }) };
globalThis.matchMedia = window.matchMedia;

export const at = (p) => new URL("../" + p, import.meta.url).href;

// Seeded PRNG (mulberry32) so property tests are reproducible.
export const rng = (seed = 20261118) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
