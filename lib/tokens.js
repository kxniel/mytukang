// Midnight Violet design tokens (see .kiro/steering/design.md section 2).
// css/app.css holds the same values as CSS variables; tests/gates.test.mjs
// checks that both files agree and that every pair meets its contrast target.
export const MODES = ["light", "dark"];
export const PALETTES = ["violet", "navy", "contrast"];
export const DEFAULT_PALETTE = "violet";

export const SHARED = {
  light: {
    accent: "#D97706", onAccent: "#1A1D21", pumpkin: "#F59E0B",
    success: "#1B7A3D", warning: "#B45309", danger: "#B3261E", onDanger: "#FFFFFF",
    surface: "#FFFFFF", bg: "#F6F7F9", text: "#111827", text2: "#374151", muted: "#4B5563", border: "#E5E7EB",
  },
  dark: {
    accent: "#D97706", onAccent: "#1A1D21", pumpkin: "#F59E0B",
    success: "#4CAF7D", warning: "#E8A33D", danger: "#F28B82", onDanger: "#111827",
    surface: "#1F2937", bg: "#111827", text: "#F9FAFB", text2: "#D1D5DB", muted: "#9CA3AF", border: "#374151",
  },
};

export const PALETTE = {
  violet: {
    light: { primary: "#5B21B6", onPrimary: "#FFFFFF", tint: "#EDE9FE" },
    dark: { primary: "#A78BFA", onPrimary: "#030712", tint: "#2E1065" },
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

// Browser UI colour (meta theme-color) follows the surface of the mode.
export const themeColor = (mode) => SHARED[mode === "dark" ? "dark" : "light"].surface;
