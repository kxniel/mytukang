// Design tokens, Direction C "Rumah" (spec direction-c-implementation R15;
// palette brief 22 Nov 2026). The source of truth for colour: css/app.css
// mirrors these values exactly (design-audit R5). Eight appearance states:
// Biru, Hijau, Gelap, Kostum Halloween, each with Kontras tinggi off ("base")
// or on ("hc"). Every pair is measured with lib/contrast.js
// (tests/direction-c.test.mjs, design.md token table).

// Settings order: Biru (the standard colour) first.
export const APPEARANCES = ["biru", "hijau", "gelap", "halloween"];
// A first run with no saved choice (owner decision 4.4, unchanged): the contest costume.
export const DEFAULT_APPEARANCE = "halloween";
// Light appearances; the others are dark.
export const LIGHT = ["biru", "hijau"];
// Saved values of an earlier build -> the current key ("terang" was cream/terracotta).
export const LEGACY = { terang: "biru" };

// The pure accent of each appearance, shown as its Settings swatch. Hijau's
// pure green #00AA13 is too light for white button text, so its interactive
// --brand is the darker #00850E (the old Terang brand / brand-text split).
export const SWATCH = { biru: "#005BAA", hijau: "#00AA13", gelap: "#5EB1EF", halloween: "#8B5CF6" };

// The welcome face's brand field (pages/login.js): top -> bottom of the gradient.
export const FIELD = {
  biru: ["#0063B8", "#005BAA"], hijau: ["#00B815", "#00850E"], gelap: ["#17344E", "#0D1622"], halloween: ["#6D28D9", "#3B1473"],
};

// Token name -> CSS custom property.
export const VARS = {
  bg: "--bg", sheet: "--sheet", sunk: "--sunk", line: "--line", edge: "--edge",
  text: "--text", meta: "--meta",
  brand: "--brand", brandText: "--brand-text", onBrand: "--on-brand", brandSoft: "--brand-soft",
  ok: "--ok", okBg: "--ok-bg", warn: "--warn", warnBg: "--warn-bg", bad: "--bad", badBg: "--bad-bg",
  focus: "--focus", ic1: "--ic-1", ic2: "--ic-2",
};

const STATUS_DAY = { ok: "#14532D", okBg: "#DCFCE7", warn: "#78350F", warnBg: "#FEF3C7", bad: "#7F1D1D", badBg: "#FEE2E2" };
const STATUS_DAY_HC = { ok: "#0B3B1F", okBg: "#DCFCE7", warn: "#5C2808", warnBg: "#FEF3C7", bad: "#5F1414", badBg: "#FEE2E2" };
const STATUS_NIGHT = { ok: "#86EFAC", okBg: "#0F2E1C", warn: "#FCD34D", warnBg: "#3A2A06", bad: "#FCA5A5", badBg: "#3B1111" };
// Night + Kontras tinggi. The palette brief lists the light washes #FEF3C7 /
// #FEE2E2 here; with the light #FDE68A / #FECACA text on them that is 1.1:1, so
// the dark washes stay (accessibility floors outrank the brief, design.md).
const STATUS_NIGHT_HC = { ok: "#A7F3C0", okBg: "#0F2E1C", warn: "#FDE68A", warnBg: "#3A2A06", bad: "#FECACA", badBg: "#3B1111" };

// Six values differ from the palette brief by the smallest darkening that
// meets the accessibility floors (design.md: floors outrank drawn values):
// Biru --meta #46586A -> #3E4E5E (6.23:1 on --sunk, 6.03:1 on --brand-soft) and --edge #7A97B0 ->
// #708BA2 (2.59:1 on --sunk); Hijau --meta #43544A -> #425349 (6.92:1) and
// --edge #75997A -> #6F9174 (2.73:1) and --brand-text / --focus #00700C ->
// #00680B (white step numbers 6.32:1 on it, body floor 7); Kostum Halloween --on-brand #170B33 ->
// #13092A (button label 4.38:1 on #8B5CF6).
export const TOKENS = {
  biru: {
    base: { bg: "#F2F7FC", sheet: "#FFFFFF", sunk: "#E3EEF7", line: "#C3D5E6", edge: "#708BA2", text: "#0F2233", meta: "#3E4E5E",
      brand: "#005BAA", brandText: "#00509A", onBrand: "#FFFFFF", brandSoft: "#DCEBF7", ...STATUS_DAY, focus: "#005BAA", ic1: "#9CC8EC", ic2: "#005BAA" },
    hc: { bg: "#F7FBFE", sheet: "#FFFFFF", sunk: "#EAF2F9", line: "#54687C", edge: "#43586C", text: "#000000", meta: "#22303E",
      brand: "#00509A", brandText: "#003E78", onBrand: "#FFFFFF", brandSoft: "#DCEBF7", ...STATUS_DAY_HC, focus: "#003E78", ic1: "#9CC8EC", ic2: "#00509A" },
  },
  hijau: {
    base: { bg: "#F3FAF3", sheet: "#FFFFFF", sunk: "#E2F2E2", line: "#BFDDBF", edge: "#6F9174", text: "#14231A", meta: "#425349",
      brand: "#00850E", brandText: "#00680B", onBrand: "#FFFFFF", brandSoft: "#DFF5E2", ...STATUS_DAY, focus: "#00680B", ic1: "#8FD694", ic2: "#00AA13" },
    hc: { bg: "#F8FCF8", sheet: "#FFFFFF", sunk: "#EAF4EA", line: "#4E6853", edge: "#3D5542", text: "#000000", meta: "#1E2B21",
      brand: "#00770D", brandText: "#005C0A", onBrand: "#FFFFFF", brandSoft: "#DFF5E2", ...STATUS_DAY_HC, focus: "#005C0A", ic1: "#8FD694", ic2: "#00770D" },
  },
  gelap: {
    base: { bg: "#0D1622", sheet: "#152232", sunk: "#1C2C40", line: "#2C405A", edge: "#64809E", text: "#EAF3FB", meta: "#B9CCDE",
      brand: "#5EB1EF", brandText: "#8CC6F5", onBrand: "#0A141F", brandSoft: "#17344E", ...STATUS_NIGHT, focus: "#8CC6F5", ic1: "#2A4A6B", ic2: "#5EB1EF" },
    hc: { bg: "#060B12", sheet: "#0D1622", sunk: "#152232", line: "#64809E", edge: "#8FA9C4", text: "#FFFFFF", meta: "#DCE9F5",
      brand: "#8CC6F5", brandText: "#A9D4F8", onBrand: "#000000", brandSoft: "#17344E", ...STATUS_NIGHT_HC, focus: "#A9D4F8", ic1: "#2A4A6B", ic2: "#8CC6F5" },
  },
  // Dark violet (Kiro purple). Pumpkin orange lives only in the house and costume artwork.
  halloween: {
    base: { bg: "#120E1C", sheet: "#1E1833", sunk: "#292040", line: "#3E3160", edge: "#7E6CA8", text: "#F4F1FA", meta: "#CFC6E6",
      brand: "#8B5CF6", brandText: "#C4B5FD", onBrand: "#13092A", brandSoft: "#2E2450", ...STATUS_NIGHT, focus: "#C4B5FD", ic1: "#DDD0FA", ic2: "#8B5CF6" },
    hc: { bg: "#0A0714", sheet: "#150F24", sunk: "#1E1833", line: "#7E6CA8", edge: "#A08CC4", text: "#FFFFFF", meta: "#E6DFF5",
      brand: "#A78BFA", brandText: "#C4B5FD", onBrand: "#000000", brandSoft: "#2E2450", ...STATUS_NIGHT_HC, focus: "#C4B5FD", ic1: "#DDD0FA", ic2: "#A78BFA" },
  },
};

// Nav and order badges: white on red (6.47:1), every appearance (feature map §4.1).
export const BADGE = { bg: "#B91C1C", text: "#FFFFFF" };

// The CSS selector of one state (css/app.css uses exactly these). Biru is the
// plain :root block, so a page without a data-appearance attribute is Biru.
export const selectorOf = (a, hc) =>
  a === "biru" && !hc ? ":root" : `:root[data-appearance="${a}"]${hc ? '[data-contrast="on"]' : ""}`;

// The browser chrome colour (<meta name="theme-color">) = the page background.
export const themeColor = (a, hc = false) => (TOKENS[a] || TOKENS.biru)[hc ? "hc" : "base"].bg;
