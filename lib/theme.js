import { get, set } from "./store.js";

export const THEMES = ["light", "dark"];
const COLORS = { light: "#ffffff", dark: "#242526" };

// Saved choice wins. Otherwise follow the phone's setting.
export const getTheme = () => {
  const saved = get("theme");
  if (THEMES.includes(saved)) return saved;
  return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const applyTheme = () => {
  const theme = getTheme();
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", COLORS[theme]);
};

export const toggleTheme = () => {
  set("theme", getTheme() === "dark" ? "light" : "dark");
  applyTheme();
};
