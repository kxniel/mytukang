// Appearance (spec direction-c-implementation R15, R16; owner decision 4.4;
// palette brief 22 Nov 2026), saved on the device: one choice of Biru / Hijau /
// Gelap / Kostum Halloween, plus the Kontras tinggi switch over any of them.
// Written to <html> as data-appearance and data-contrast. data-theme
// (light/dark) and data-halloween (on/off) are derived from the appearance for
// the rules that only need those two facts (logo variant, resident drawings).
import { get, set } from "./store.js";
import { APPEARANCES, DEFAULT_APPEARANCE, LIGHT, LEGACY, themeColor } from "./tokens.js";

export { APPEARANCES };

// A saved value of an earlier build reads as its new key (terang -> biru); the
// store migration rewrites it once (lib/store.js migrateAppearance).
const saved = () => LEGACY[get("appearance")] || get("appearance");
// No saved choice: Kostum Halloween (decision 4.4, deliberate and reversible).
export const getAppearance = () => (APPEARANCES.includes(saved()) ? saved() : DEFAULT_APPEARANCE);
export const setAppearance = (a) => APPEARANCES.includes(a) && (set("appearance", a), applyTheme(), true);
export const isContrast = () => get("contrast") === true;
export const setContrast = (on) => (set("contrast", Boolean(on)), applyTheme(), true);

// Picking Biru, Hijau or Gelap turns Halloween off; there is no separate key.
export const isHalloween = () => getAppearance() === "halloween";
export const getTheme = () => (LIGHT.includes(getAppearance()) ? "light" : "dark");

export const applyTheme = () => {
  const root = document.documentElement;
  const a = getAppearance();
  root.dataset.appearance = a;
  root.dataset.contrast = isContrast() ? "on" : "off";
  root.dataset.theme = getTheme();
  root.dataset.halloween = a === "halloween" ? "on" : "off";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeColor(a, isContrast()));
};
