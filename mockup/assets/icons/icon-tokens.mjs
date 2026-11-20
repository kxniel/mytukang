// Icon colour tokens for the Bold Hierarchical set, per theme and mode.
// build-icons.mjs reads this map and the role templates in src/ and writes
// every variant. Role names used in src/*.svg:
//   @primary  ridge cap (the darker layer in light mode, the lighter in dark)
//   @body     the overlapped body layer
//   @glow     Halloween highlight on the primary (removed outside Halloween)
//   @sheet / @tile / @plus   posting only: back sheet, front tile, plus sign
//   @inactive outline nav icons (inactive tab)
// Primaries follow lib/tokens.js PALETTE; outline tones follow SHARED.muted.

export const THEMES = ["violet", "navy", "contrast"];

// Background each mode is measured against (mockup and app surfaces).
export const BACKGROUNDS = {
  light: ["#FFFFFF"],
  dark: ["#111827", "#060510"],
  halloween: ["#0B0716"],
};

export const ICON_TOKENS = {
  violet: {
    light: { primary: "#5B21B6", body: "#A78BFA", sheet: "#A78BFA", tile: "#5B21B6", plus: "#FFFFFF", inactive: "#4B5563" },
    dark: { primary: "#DDD6FE", body: "#7C3AED", sheet: "#DDD6FE", tile: "#6D28D9", plus: "#FFFFFF", inactive: "#9CA3AF" },
    halloween: { primary: "#F97316", body: "#EDE9FE", sheet: "#EDE9FE", tile: "#C2410C", plus: "#FFFFFF", glow: "#FEF08A" },
  },
  navy: {
    light: { primary: "#1E3A5F", body: "#93C5FD", sheet: "#93C5FD", tile: "#1E3A5F", plus: "#FFFFFF", inactive: "#4B5563" },
    dark: { primary: "#BFDBFE", body: "#2563EB", sheet: "#BFDBFE", tile: "#2563EB", plus: "#FFFFFF", inactive: "#9CA3AF" },
    halloween: { primary: "#F97316", body: "#DBEAFE", sheet: "#DBEAFE", tile: "#C2410C", plus: "#FFFFFF", glow: "#FEF08A" },
  },
  contrast: {
    light: { primary: "#111827", body: "#9CA3AF", sheet: "#9CA3AF", tile: "#111827", plus: "#FFFFFF", inactive: "#4B5563" },
    dark: { primary: "#F9FAFB", body: "#6B7280", sheet: "#F9FAFB", tile: "#4B5563", plus: "#FFFFFF", inactive: "#9CA3AF" },
    halloween: { primary: "#F97316", body: "#F9FAFB", sheet: "#F9FAFB", tile: "#C2410C", plus: "#FFFFFF", glow: "#FEF08A" },
  },
};

// Output folder per theme and mode, relative to mockup/assets/icons/.
// Violet keeps the original v3 paths so existing references stay valid.
export const outDir = (theme, mode) =>
  theme === "violet" ? (mode === "light" ? "." : mode) : `${theme}/${mode}`;
