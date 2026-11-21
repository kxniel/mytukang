// Midnight Violet design tokens (the approved mockup + .kiro/steering/design.md).
// Semantic tokens (spec design-audit R5): every value that carries the brand
// colour lives in PALETTE[palette][mode], so switching the palette recolours
// every surface (cards, shadows, hero, category icons, nav indicator). The
// Violet values are the original ones. SHARED holds the values that do not
// change with the palette (text, status, amber).
// css/app.css holds the same values as CSS variables; tests/gates.test.mjs
// and tests/design-audit.test.mjs check that both files agree and that every
// pair meets its contrast target.
export const MODES = ["light", "dark"];
export const PALETTES = ["violet", "navy", "contrast"];
export const DEFAULT_PALETTE = "violet";

export const SHARED = {
  light: {
    accent: "#D97706", onAccent: "#1A1D21", pumpkin: "#F59E0B",
    // warning #A04A07 (was #B45309): 4.49:1 on the tinted #F5F0FF failed 4.5:1; now 5.40:1.
    success: "#1B7A3D", warning: "#A04A07", danger: "#B3261E", onDanger: "#FFFFFF",
    text: "#111827", text2: "#374151", muted: "#4B5563",
  },
  dark: {
    accent: "#D97706", onAccent: "#1A1D21", pumpkin: "#F59E0B",
    success: "#4CAF7D", warning: "#E8A33D", danger: "#F28B82", onDanger: "#111827",
    text: "#F9FAFB", text2: "#D1D5DB", muted: "#9CA3AF",
  },
};

// surface = card, surface2 = raised card / sheet, shadowRgb = the tint of the
// soft shadows, heroA/heroB = the hero gradient, heroBlob = its round shape,
// heroSub = small text on the hero, brandInk = the brand colour on a white chip
// (hero link, photo flag), ic1/ic2 = the two fills of the final category icons.
export const PALETTE = {
  violet: {
    light: {
      primary: "#5B21B6", onPrimary: "#FFFFFF", tint: "#EDE9FE",
      surface: "#F5F0FF", surface2: "#FFFFFF", bg: "#FFFFFF", border: "#E5E7EB", shadowRgb: "91,33,182",
      heroA: "#5B21B6", heroB: "#2E1065", heroBlob: "#A78BFA", heroSub: "#EDE9FE", brandInk: "#5B21B6",
      ic1: "#A78BFA", ic2: "#5B21B6",
    },
    dark: {
      primary: "#A78BFA", onPrimary: "#030712", tint: "#2A1B4E",
      surface: "#1A1033", surface2: "#221544", bg: "#060510", border: "#3B2F5C", shadowRgb: "0,0,0",
      heroA: "#5B21B6", heroB: "#2E1065", heroBlob: "#A78BFA", heroSub: "#EDE9FE", brandInk: "#5B21B6",
      ic1: "#7C3AED", ic2: "#DDD6FE",
    },
  },
  navy: {
    light: {
      primary: "#1E3A5F", onPrimary: "#FFFFFF", tint: "#DBEAFE",
      surface: "#F0F6FF", surface2: "#FFFFFF", bg: "#FFFFFF", border: "#E5E7EB", shadowRgb: "30,58,95",
      heroA: "#1E3A5F", heroB: "#0F1F35", heroBlob: "#93C5FD", heroSub: "#DBEAFE", brandInk: "#1E3A5F",
      ic1: "#93C5FD", ic2: "#1E3A5F",
    },
    dark: {
      primary: "#93C5FD", onPrimary: "#111827", tint: "#172554",
      surface: "#0F1A2E", surface2: "#16243D", bg: "#050A14", border: "#2A3A55", shadowRgb: "0,0,0",
      heroA: "#1E3A5F", heroB: "#0F1F35", heroBlob: "#93C5FD", heroSub: "#DBEAFE", brandInk: "#1E3A5F",
      ic1: "#2563EB", ic2: "#DBEAFE",
    },
  },
  contrast: {
    light: {
      primary: "#111827", onPrimary: "#FFFFFF", tint: "#E5E7EB",
      surface: "#F3F4F6", surface2: "#FFFFFF", bg: "#FFFFFF", border: "#E5E7EB", shadowRgb: "17,24,39",
      heroA: "#111827", heroB: "#000000", heroBlob: "#6B7280", heroSub: "#E5E7EB", brandInk: "#111827",
      ic1: "#9CA3AF", ic2: "#111827",
    },
    dark: {
      primary: "#F9FAFB", onPrimary: "#111827", tint: "#374151",
      surface: "#111827", surface2: "#1F2937", bg: "#030712", border: "#4B5563", shadowRgb: "0,0,0",
      heroA: "#1F2937", heroB: "#030712", heroBlob: "#6B7280", heroSub: "#E5E7EB", brandInk: "#111827",
      ic1: "#6B7280", ic2: "#F9FAFB",
    },
  },
};

// The floating nav pill is always dark, so its colours depend on the palette
// only. pill / pillDark = rgb of the frosted pill (0.60 alpha; 0.65 in
// Halloween), indicator = the active-tab pill, onIndicator = the active label,
// ic1/ic2 = the active filled icon. Violet = the original fixed values.
export const NAV = {
  violet: { pill: "26,16,51", pillDark: "34,21,68", indicator: "#46335E", onIndicator: "#E8DEF8", ic1: "#7C3AED", ic2: "#DDD6FE" },
  navy: { pill: "15,26,46", pillDark: "22,36,61", indicator: "#1E3A5F", onIndicator: "#DBEAFE", ic1: "#2563EB", ic2: "#DBEAFE" },
  contrast: { pill: "17,24,39", pillDark: "31,41,55", indicator: "#374151", onIndicator: "#F9FAFB", ic1: "#6B7280", ic2: "#F9FAFB" },
};

// Halloween (seasonal, the fourth theme): fixed pumpkin colours; the first
// icon fill is the palette's light tint (#EDE9FE in Violet, as in the files).
export const HALLOWEEN = { indicator: "#54331A", ic2: "#F97316", ic3: "#FEF08A", glowA: "#F97316", glowB: "#FACC15" };
export const halloweenIc1 = (palette) => PALETTE[palette].light.tint;

// Browser UI colour (meta theme-color) follows the background (the header sits on it).
export const themeColor = (mode, palette = DEFAULT_PALETTE) =>
  (PALETTE[palette] || PALETTE[DEFAULT_PALETTE])[mode === "dark" ? "dark" : "light"].bg;
