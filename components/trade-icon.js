// Final trade / nav icon, drawn inline from the geometry of the files in
// assets/icons/ (components/icon-shapes.js) so its fills follow the palette
// tokens (spec design-audit R5). Surface theme as in design.md "Variant usage
// rules": light and dark share one geometry (the mode changes the token values);
// Halloween uses the halloween/ shapes. Never a Lucide sprite for a trade.
import { isHalloween } from "../lib/theme.js";
import { BASE, HALLOWEEN_SHAPES } from "./icon-shapes.js";

// set: "trade" (category tiles, follow the surface) or "nav" (the always-dark pill).
const FILL = {
  trade: (n) => `var(--ic-${n})`,
  nav: (n) => `var(--nav-ic-${n})`,
  halloween: (n) => `var(--hw-ic-${n})`,
  // The Halloween files are drawn for dark surfaces; on a light tile the first fill
  // (the palette tint) would vanish into the tile, so tiles use --hw-tile-* (light: primary).
  tile: (n) => `var(--hw-tile-${n})`,
};

export const shapeIcon = (file, { size = 48, cls = "cat-ic", set = "trade", halloween = isHalloween() } = {}) => {
  const shapes = (halloween ? HALLOWEEN_SHAPES : BASE)[file] || [];
  const fill = FILL[halloween ? (set === "nav" ? "halloween" : "tile") : set];
  return `<svg class="${cls}" data-icon="${file}" viewBox="0 0 24 24" width="${size}" height="${size}" fill-rule="evenodd" aria-hidden="true" focusable="false">${shapes
    .map(([tag, attrs, slot]) => `<${tag} fill="${fill(slot)}" ${attrs}/>`).join("")}</svg>`;
};

export const tradeIcon = (file, size = 48) => shapeIcon(file, { size });
