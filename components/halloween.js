// Halloween details (Costume Contest). No character figure. Six small details with a
// thin black outline: carved pumpkin, ghost, black cat with red eyes, bat,
// cobweb and full moon (dark mode only). Every function returns "" when the
// Halloween toggle is off, so nothing is rendered at all; CSS also hides any
// `.hw` element under data-halloween="off". Colours come from CSS (--hw-*).
// All drawings are decorative: aria-hidden, never covering content.
import { isHalloween, getTheme } from "../lib/theme.js";

// Wide drawings (bat, peeking cat and ghost) get a box as tall as the drawing,
// so the box never reaches over nearby text (spec design-audit R6.2).
const svg = (cls, box, size, body) => {
  if (!isHalloween()) return "";
  const [, , w, h] = box.split(" ").map(Number);
  const height = h < w ? Math.round((size * h) / w) : size;
  return `<svg class="hw ${cls}" viewBox="${box}" width="${size}" height="${height}" aria-hidden="true" focusable="false">${body}</svg>`;
};

// Carved jack-o'-lantern: angry slanted eyes that glow, sharp-toothed grin.
// `glow` lights the face up (success). `bounce` is the loading animation.
export const pumpkin = (size = 20, { glow = false, bounce = false, cls = "" } = {}) => svg(
  `hw-pumpkin${glow ? " glow" : ""}${bounce ? " bounce" : ""}${cls ? " " + cls : ""}`, "0 0 48 48", size,
  `<path class="stem ln" d="M22 11c0-4 1.2-7 4.4-9l2.2 2.2C26.4 5.6 25.8 8 25.8 11z"/>
<g class="body ln"><ellipse cx="14.5" cy="29" rx="10.5" ry="14"/><ellipse cx="33.5" cy="29" rx="10.5" ry="14"/><ellipse cx="24" cy="29" rx="11" ry="15"/></g>
<g class="face ln"><path d="M13 22.5l7.5 2.5-6 4.5z"/><path d="M35 22.5l-7.5 2.5 6 4.5z"/>
<path d="M11.5 32l4.5 1.6 2-1.4 2 3.4 2-2.6 2 3.6 2-3.6 2 2.6 2-3.4 2 1.4 4.5-1.6c-1.6 6.6-6.8 9.6-12.5 9.6S13.1 38.6 11.5 32z"/></g>`);

// Small ghost with an eerie face (hollow uneven eyes, small open mouth).
export const ghost = (size = 32, { cls = "" } = {}) => svg(
  `hw-ghost${cls ? " " + cls : ""}`, "0 0 40 48", size,
  `<path class="sheet ln" d="M6 44V20a14 14 0 0 1 28 0v24l-4.7-3.6-4.6 3.6-4.7-3.6-4.7 3.6-4.6-3.6z"/>
<g class="eyes"><ellipse cx="14.5" cy="20" rx="2.6" ry="4"/><ellipse cx="25.5" cy="21" rx="2.2" ry="3.4"/><ellipse cx="20" cy="30.5" rx="1.7" ry="2.6"/></g>`);

// Ghost peeking over a card's top edge: only the head and eyes.
export const peekGhost = (size = 36) => svg(
  "hw-ghost hw-peek-ghost", "0 0 40 22", size,
  `<path class="sheet ln" d="M6 22V20a14 14 0 0 1 28 0v2z"/>
<g class="eyes"><ellipse cx="14.5" cy="16" rx="2.4" ry="3.4"/><ellipse cx="25.5" cy="16.6" rx="2" ry="3"/></g>`);

// Black cat sitting, with glowing red eyes and a tail that swishes.
export const cat = (size = 44, { cls = "" } = {}) => svg(
  `hw-cat${cls ? " " + cls : ""}`, "0 0 48 56", size,
  `<path class="tail rim" d="M33 51c8 1 12-4 11-11-.5-3.2 1-5.4 3-6.6"/>
<path class="fur rim" d="M17 25c-7 9-8 19-5 29h22c3-10 2-20-5-29z"/>
<path class="fur rim" d="M12 14 13.6 3.5l6.6 6.2c2.4-.6 5.2-.6 7.6 0l6.6-6.2L36 14c1.6 7.2-3.4 12.6-12 12.6S10.4 21.2 12 14z"/>
<g class="eyes"><ellipse cx="19.4" cy="16.4" rx="2.6" ry="1.9"/><ellipse cx="28.6" cy="16.4" rx="2.6" ry="1.9"/></g>`);

// Cat peeking from a bottom edge: only the ears and the red eyes.
export const peekCat = (size = 40) => svg(
  "hw-cat hw-peek-cat", "0 0 48 20", size,
  `<path class="fur rim" d="M12 20V14L13.6 3.5l6.6 6.2c2.4-.6 5.2-.6 7.6 0l6.6-6.2L36 14v6z"/>
<g class="eyes"><ellipse cx="19.4" cy="15" rx="2.6" ry="1.9"/><ellipse cx="28.6" cy="15" rx="2.6" ry="1.9"/></g>`);

// Small bat. `hanging` turns it upside down, hanging from a top edge by its feet.
export const bat = (size = 28, { hanging = false, cls = "" } = {}) => svg(
  `hw-bat${hanging ? " hanging" : ""}${cls ? " " + cls : ""}`, "0 0 48 26", size,
  `${hanging ? '<path class="feet" d="M22 26v-4M26 26v-4"/>' : ""}
<path class="wing rim" d="M24 11.5 22.3 7l-1.2 3.4C17 8.2 11 7.4 3 10.4c4.4.8 5.8 4.4 5 8.4 3-2.4 6.6-1.8 7.8 1.6 2-3.4 5.6-3.6 8.2-.6 2.6-3 6.2-2.8 8.2.6 1.2-3.4 4.8-4 7.8-1.6-.8-4 .6-7.6 5-8.4-8-3-14-2.2-18.1 0L25.7 7z"/>`);

// Fine white cobweb with a thin black outline, for a top-left corner.
// `flip` mirrors it for a top-right corner.
export const cobweb = (size = 64, { flip = false } = {}) => {
  const d = "M0 0 62 10M0 0 54 34M0 0 34 54M0 0 10 62M16 2.6c-.6 4.2-2.2 8-4.8 10.4-2.4 2.6-6 4.2-8.6 4.6M32 5.2c-1.6 8.2-4.6 15.4-9.6 20.6-5 5-12.4 8.2-17.4 9.4M48 7.8c-2.2 12.4-7 23.2-14.4 30.4-7.2 7.2-18.2 11.8-26.2 13.8";
  return svg(`hw-web${flip ? " flip" : ""}`, "0 0 64 64", size,
    `<path class="web-under" d="${d}"/><path class="web-over" d="${d}"/>`);
};

// Small pale full moon. Dark mode only.
export const moon = (size = 28) => (getTheme() === "dark" ? svg("hw-moon", "0 0 32 32", size,
  `<circle class="disc ln" cx="16" cy="16" r="13"/><g class="crater"><circle cx="11.5" cy="12" r="2.6"/><circle cx="19.5" cy="19.5" r="3.2"/><circle cx="20" cy="10" r="1.4"/></g>`) : "");

// Rating icons, n of 5. Always the functional stars: under Halloween they used
// to turn into five pumpkins per row, which put up to 30 characters in one
// region (spec design-audit R6.2: at most 2 per region; a rating is a function,
// not a decoration).
export const ratingIcons = (n, starIcon) => starIcon(Math.max(0, Math.min(5, Math.round(n))));

// The Halloween stage for empty screens: the ghost (its empty-state home) and
// the cobweb in the corner. It drew all six details before; the placement rule
// is at most 2 characters per screen region (spec design-audit R6.2). The other
// characters keep their own homes (header pumpkin, Beranda bat and moon, Cari cat).
export const stage = () => (isHalloween() ? `<div class="hw-stage" aria-hidden="true">
<span class="s-web">${cobweb(72)}</span>
<span class="s-ghost">${ghost(56)}</span>
</div>` : "");
