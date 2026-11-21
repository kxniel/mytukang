// Midnight Violet design tokens (the approved mockup + .kiro/steering/design.md;
// spec p12-residuals R9: the app follows the mockup's background, tinted card
// surface, raised surface and dark palette).
// css/app.css holds the same values as CSS variables; tests/gates.test.mjs
// checks that both files agree and that every pair meets its contrast target.
export const MODES = ["light", "dark"];
export const PALETTES = ["violet", "navy", "contrast"];
export const DEFAULT_PALETTE = "violet";

export const SHARED = {
  light: {
    accent: "#D97706", onAccent: "#1A1D21", pumpkin: "#F59E0B",
    // warning #A04A07 (was #B45309): 4.49:1 on the tinted #F5F0FF failed 4.5:1; now 5.40:1.
    success: "#1B7A3D", warning: "#A04A07", danger: "#B3261E", onDanger: "#FFFFFF",
    surface: "#F5F0FF", surface2: "#FFFFFF", bg: "#FFFFFF", text: "#111827", text2: "#374151", muted: "#4B5563", border: "#E5E7EB",
  },
  dark: {
    accent: "#D97706", onAccent: "#1A1D21", pumpkin: "#F59E0B",
    success: "#4CAF7D", warning: "#E8A33D", danger: "#F28B82", onDanger: "#111827",
    surface: "#1A1033", surface2: "#221544", bg: "#060510", text: "#F9FAFB", text2: "#D1D5DB", muted: "#9CA3AF", border: "#3B2F5C",
  },
};

export const PALETTE = {
  violet: {
    light: { primary: "#5B21B6", onPrimary: "#FFFFFF", tint: "#EDE9FE" },
    dark: { primary: "#A78BFA", onPrimary: "#030712", tint: "#2A1B4E" },
  },
  navy: {
    light: { primary: "#1E3A5F", onPrimary: "#FFFFFF", tint: "#DBEAFE" },
    dark: { primary: "#93C5FD", onPrimary: "#111827", tint: "#172554" },
  },
  contrast: {
    light: { primary: "#111827", onPrimary: "#FFFFFF", tint: "#E5E7EB" },
    dark: { primary: "#F9FAFB", onPrimary: "#111827", tint: "#374151" },
  },
};

// Browser UI colour (meta theme-color) follows the background of the mode (the header sits on it).
export const themeColor = (mode) => SHARED[mode === "dark" ? "dark" : "light"].bg;
