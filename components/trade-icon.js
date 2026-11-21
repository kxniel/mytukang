// Final trade / nav icon, drawn inline from the geometry of the files in
// assets/icons/ (components/icon-shapes.js) so its fills follow the palette
// tokens (spec design-audit R5). Surface theme as in design.md "Variant usage
// rules": light and dark share one geometry (the mode changes the token values);
// Halloween uses the halloween/ shapes. Never a Lucide sprite for a trade.
import { isHalloween } from "../lib/theme.js";
import { BASE, HALLOWEEN_SHAPES } from "./icon-shapes.js";

// Light and dark: the C illustration tokens --ic-1 / --ic-2. Halloween: the
// halloween/ files are drawn for dark surfaces; on a light tile their first fill
// would vanish, so slots 1-2 use --ic-2 and slot 3 the Halloween yellow.
const FILL = {
  trade: (n) => `var(--ic-${n})`,
  tile: (n) => (n === 3 ? "var(--hw-yellow)" : "var(--ic-2)"),
};

export const shapeIcon = (file, { size = 48, cls = "cat-ic", halloween = isHalloween() } = {}) => {
  const shapes = (halloween ? HALLOWEEN_SHAPES : BASE)[file] || [];
  const fill = FILL[halloween ? "tile" : "trade"];
  return `<svg class="${cls}" data-icon="${file}" viewBox="0 0 24 24" width="${size}" height="${size}" fill-rule="evenodd" aria-hidden="true" focusable="false">${shapes
    .map(([tag, attrs, slot]) => `<${tag} fill="${fill(slot)}" ${attrs}/>`).join("")}</svg>`;
};

export const tradeIcon = (file, size = 48) => shapeIcon(file, { size });
