// Design tokens, Direction C "Rumah" (spec direction-c-implementation R15;
// mockup/directions/c-full/c.css; docs/direction-c-feature-map.md §8). The
// source of truth for colour: css/app.css mirrors these values exactly
// (design-audit R5). Six appearance states: Terang, Gelap, Kostum Halloween,
// each with Kontras tinggi off ("base") or on ("hc"). Every pair is measured
// with lib/contrast.js (tests/direction-c.test.mjs, design.md token table).

export const APPEARANCES = ["terang", "gelap", "halloween"];
// A first run with no saved choice (owner decision 4.4).
export const DEFAULT_APPEARANCE = "halloween";

// Token name -> CSS custom property.
export const VARS = {
  bg: "--bg", sheet: "--sheet", sunk: "--sunk", line: "--line", edge: "--edge",
  text: "--text", meta: "--meta",
  brand: "--brand", brandText: "--brand-text", onBrand: "--on-brand", brandSoft: "--brand-soft",
  ok: "--ok", okBg: "--ok-bg", warn: "--warn", warnBg: "--warn-bg", bad: "--bad", badBg: "--bad-bg",
  focus: "--focus", ic1: "--ic-1", ic2: "--ic-2",
};

const STATUS_DAY = { ok: "#14532D", okBg: "#DCFCE7", warn: "#78350F", warnBg: "#FEF3C7", bad: "#7F1D1D", badBg: "#FEE2E2" };
const STATUS_NIGHT = { ok: "#86EFAC", okBg: "#0F2E1C", warn: "#FCD34D", warnBg: "#3A2A06", bad: "#FCA5A5", badBg: "#3B1111" };
const STATUS_NIGHT_HC = { ok: "#A7F3C0", okBg: "#0F2E1C", warn: "#FDE68A", warnBg: "#3A2A06", bad: "#FECACA", badBg: "#3B1111" };

export const TOKENS = {
  terang: {
    base: { bg: "#F6EEE1", sheet: "#FFFFFF", sunk: "#EDE2D1", line: "#D3C2A9", edge: "#927E62", text: "#1F1A17", meta: "#4E4741",
      brand: "#A3461F", brandText: "#8A3A18", onBrand: "#FFFFFF", brandSoft: "#F6E3D6", ...STATUS_DAY, focus: "#A3461F", ic1: "#E9A47E", ic2: "#A3461F" },
    hc: { bg: "#FBF6EE", sheet: "#FFFFFF", sunk: "#F1E8DA", line: "#6B5B47", edge: "#5A4A38", text: "#000000", meta: "#2B2520",
      brand: "#8A3A18", brandText: "#6E2E12", onBrand: "#FFFFFF", brandSoft: "#F6E3D6", ok: "#0B3B1F", okBg: "#DCFCE7", warn: "#5C2808", warnBg: "#FEF3C7", bad: "#5F1414", badBg: "#FEE2E2", focus: "#6E2E12", ic1: "#E9A47E", ic2: "#8A3A18" },
  },
  gelap: {
    base: { bg: "#17120F", sheet: "#211A16", sunk: "#2A221D", line: "#3D322A", edge: "#8A7764", text: "#F6EEE1", meta: "#D5C9BA",
      brand: "#E8875A", brandText: "#EE9A70", onBrand: "#1F1A17", brandSoft: "#3A2519", ...STATUS_NIGHT, focus: "#EE9A70", ic1: "#5A3A28", ic2: "#E8875A" },
    hc: { bg: "#000000", sheet: "#120E0C", sunk: "#1C1613", line: "#8F7D69", edge: "#B8A58F", text: "#FFFFFF", meta: "#EDE4D8",
      brand: "#F4A37C", brandText: "#F7B796", onBrand: "#000000", brandSoft: "#3A2519", ...STATUS_NIGHT_HC, focus: "#F7B796", ic1: "#5A3A28", ic2: "#F4A37C" },
  },
  halloween: {
    base: { bg: "#130E0C", sheet: "#1E1714", sunk: "#271E1A", line: "#3A2E26", edge: "#7A6858", text: "#F8F1E7", meta: "#CFC3B4",
      brand: "#F97316", brandText: "#FB923C", onBrand: "#1A0D03", brandSoft: "#3A2414", ...STATUS_NIGHT, focus: "#FB923C", ic1: "#FED7AA", ic2: "#F97316" },
    hc: { bg: "#0A0706", sheet: "#15100E", sunk: "#1E1714", line: "#8A7866", edge: "#A8957F", text: "#FFFFFF", meta: "#E9E0D4",
      brand: "#FB923C", brandText: "#FDBA74", onBrand: "#000000", brandSoft: "#3A2414", ...STATUS_NIGHT_HC, focus: "#FDBA74", ic1: "#FED7AA", ic2: "#FB923C" },
  },
};

// Nav and order badges: white on red (6.47:1), every appearance (feature map §4.1).
export const BADGE = { bg: "#B91C1C", text: "#FFFFFF" };

// The CSS selector of one state (css/app.css uses exactly these).
export const selectorOf = (a, hc) =>
  a === "terang" && !hc ? ":root" : `:root[data-appearance="${a}"]${hc ? '[data-contrast="on"]' : ""}`;

// The browser chrome colour (<meta name="theme-color">) = the page background.
export const themeColor = (a, hc = false) => (TOKENS[a] || TOKENS.terang)[hc ? "hc" : "base"].bg;
