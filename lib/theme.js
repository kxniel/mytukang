// Display preferences, all saved on the device (localStorage):
// mode (light/dark), theme palette (violet/navy/contrast) and the Halloween toggle.
// They are written to <html> as data-theme, data-palette and data-halloween.
import { get, set } from "./store.js";
import { MODES, PALETTES, DEFAULT_PALETTE, themeColor } from "./tokens.js";

export const THEMES = MODES;
export { PALETTES };

// Saved mode wins. Otherwise follow the phone's setting.
export const getTheme = () => {
  const saved = get("theme");
  if (MODES.includes(saved)) return saved;
  return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const setTheme = (mode) => MODES.includes(mode) && (set("theme", mode), applyTheme(), true);

export const toggleTheme = () => setTheme(getTheme() === "dark" ? "light" : "dark");

export const getPalette = () => (PALETTES.includes(get("palette")) ? get("palette") : DEFAULT_PALETTE);

export const setPalette = (p) => PALETTES.includes(p) && (set("palette", p), applyTheme(), true);

// Halloween is on unless the user turned it off.
export const isHalloween = () => get("halloween") !== false;

export const setHalloween = (on) => {
  set("halloween", Boolean(on));
  applyTheme();
};

export const applyTheme = () => {
  const root = document.documentElement;
  const mode = getTheme();
  root.dataset.theme = mode;
  root.dataset.palette = getPalette();
  root.dataset.halloween = isHalloween() ? "on" : "off";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", themeColor(mode, getPalette()));
};
