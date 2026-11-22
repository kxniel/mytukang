// The house menu, Direction C (mockup/directions/c-full/c.js "the cutaway
// house, 358 x 360"; spec direction-c-implementation R20, design §6). The
// drawing is decorative SVG (aria-hidden); the controls are real HTML links
// laid over it, one per trade, named exactly like the plain list under it and
// in the list's order. When text is large or pins would collide, the pins
// hide and the list remains (fitPins). Residents live only on this house:
// the cat on the front plinth by day; in Kostum Halloween the night residents
// (moon, bats over the chimney, the ghost in the attic window, the cobweb in
// the eave corner, the pumpkin on the ground), each at its one home.
import { t } from "../lib/i18n.js";
import { HOUSE_PINS } from "../data/trades.js";
import { isHalloween } from "../lib/theme.js";
import { bat, cobweb, moon, pumpkin, peekGhost, ghost } from "./halloween.js";

const cat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="var(--cat)" stroke="var(--cat-line)" stroke-width="2" stroke-linejoin="round" d="M21.6,26.5C21.4,22.6 22.2,19.4 23.8,16.8L22.6,5.8C22.5,5 23.3,4.5 24,4.9L32,11.4C33.3,11.1 34.6,11 36,11S38.7,11.1 40,11.4L48,4.9C48.7,4.5 49.5,5 49.4,5.8L48.2,16.8C49.8,19.4 50.6,22.6 50.4,26.5C50.2,30 48.8,33 46.6,35.2C52.4,40.4 55.4,48.4 55,56.8C59.4,57 62.2,53.6 61.4,48.4C61,45.8 62.6,44.2 64.4,45C66.4,46 67,49 66.6,52C65.6,59.6 59.6,64.2 51.6,63.6C49.4,64.4 45.6,64.8 36,64.8C21.4,64.8 17.4,63.6 17,58.8C16.4,49.8 19.2,40.8 25.4,35.2C23.2,33 21.8,30 21.6,26.5Z"/><g fill="var(--cat-eye)"><ellipse cx="30.2" cy="25.06" rx="2.4" ry="3.4"/><ellipse cx="41.8" cy="25.06" rx="2.4" ry="3.4"/></g></g>`;

const bricks = () => {
    let out = "";
    for (let r = 0; r < 5; r++) {
      const y = 242 + r * 12, odd = r % 2;
      const xs = odd ? [194, 209, 239, 269, 299] : [194, 224, 254, 284];
      xs.forEach((x, i) => {
        const w = odd && (i === 0 || i === xs.length - 1) ? 13 : 28;
        out += `<rect x="${x}" y="${y}" width="${w}" height="10"/>`;
      });
    }
    return out;
  };

// sky: false drops the sky rectangle and the ground band (the welcome hero).
const scene = ({ open = false, sky = true } = {}) => `${sky ? `
    <rect width="358" height="360" fill="var(--sky)"/>
    <rect x="0" y="326" width="358" height="34" fill="var(--ground)"/>` : ""}
    <rect x="262" y="60" width="24" height="60" fill="var(--roof-2)"/>
    <polygon points="14,150 196,62 344,150" fill="var(--roof)"/>
    <g stroke="var(--roof-2)" stroke-width="2" opacity=".5"><path d="M58 129H309"/><path d="M104 107H272"/><path d="M150 85H235"/></g>
    <circle cx="196" cy="96" r="10" fill="var(--glass)" stroke="var(--wood)" stroke-width="3"/><path d="M196 87v18M187 96h18" stroke="var(--wood)" stroke-width="2"/>
    <rect x="28" y="150" width="302" height="20" fill="var(--ceil)"/>
    <g stroke="var(--ceil-line)" stroke-width="1.5"><path d="M88 150v20M148 150v20M208 150v20M268 150v20"/></g>
    <rect x="36" y="170" width="286" height="140" fill="var(--wall)"/>
    <rect x="36" y="170" width="140" height="140" fill="var(--paint)"/>
    <rect x="176" y="170" width="6" height="140" fill="var(--ceil-line)"/>
    <rect x="52" y="184" width="54" height="50" rx="2" fill="var(--wood)"/>
    <rect x="58" y="190" width="19" height="38" fill="var(--glass)"/><rect x="81" y="190" width="19" height="38" fill="var(--glass)"/>
    ${open
      ? '<rect x="126" y="226" width="44" height="84" fill="var(--glass)"/><path d="M126 226l-14 6v84l14-6z" fill="var(--wood)"/>'
      : '<rect x="126" y="226" width="44" height="84" fill="var(--wood)"/><rect x="131" y="231" width="34" height="79" fill="var(--wood-2)" opacity=".6"/><circle cx="160" cy="270" r="3" fill="var(--knob)"/>'}
    <rect x="192" y="240" width="122" height="70" fill="var(--mortar)"/>
    <g fill="var(--brick)">${bricks()}</g>
    <rect x="222" y="198" width="56" height="4" fill="var(--wood)"/>
    <rect x="232" y="182" width="36" height="16" rx="2" fill="var(--tool)"/><path d="M242 182v-5h16v5" fill="none" stroke="var(--tool)" stroke-width="3"/>
    <rect x="28" y="310" width="302" height="16" fill="var(--tile)"/>
    <g stroke="var(--tile-line)" stroke-width="1.5"><path d="M28 310h302"/><path d="M58 310v16M98 310v16M138 310v16M178 310v16M218 310v16M258 310v16M298 310v16"/></g>`;

export { HOUSE_PINS };
const pct = (v, of) => `${((v / of) * 100).toFixed(2)}%`;
const at = (x, y, w) => `left:${pct(x, 358)};top:${pct(y, 360)};width:${pct(w, 358)}`;

// The accessible name shared by a pin and its list item ("Plafon, langit-langit").
export const tradeName = (id) => `${t("trade." + id)}, ${t("house.hint." + id)}`;

const residents = () => (isHalloween() ? [
  `<span class="ch" style="${at(18, 14, 40)}">${moon(40)}</span>`,
  `<span class="ch" style="${at(276, 10, 60)}">${bat(60)}</span>`,
  `<span class="ch ch-ghost" style="${at(180, 88, 32)}">${peekGhost(32)}</span>`,
  `<span class="ch" style="${at(36, 170, 32)}">${cobweb(32)}</span>`,
  `<span class="ch" style="${at(318, 318, 38)}">${pumpkin(38)}</span>`,
].join("") : "");

// The empty state (mockup c-full empty.html / empty-halloween.html; feature map
// §8.6; audit B4): the same house cropped to 358 x 316 (viewBox y 44), door open,
// the house cat waiting on the doorstep instead of on the roof. In Kostum
// Halloween the night residents gather at the open door (the standard ghost's
// home is here). Decorative only: aria-hidden, no pins, no text.
const CROP_Y = 44;
const CROP_H = 316;
const atCrop = (x, y, w) => `left:${pct(x, 358)};top:${pct(y - CROP_Y, CROP_H)};width:${pct(w, 358)}`;
const gathered = () => (isHalloween() ? [
  `<span class="ch" style="${atCrop(18, 60, 40)}">${moon(40)}</span>`,
  `<span class="ch" style="${atCrop(36, 170, 30)}">${cobweb(30)}</span>`,
  `<span class="ch" style="${atCrop(118, 178, 60)}">${bat(60)}</span>`,
  `<span class="ch" style="${atCrop(186, 252, 52)}">${ghost(52)}</span>`,
  `<span class="ch" style="${atCrop(66, 282, 48)}">${pumpkin(48)}</span>`,
].join("") : "");
export const emptyHouse = () => `<div class="house empty" aria-hidden="true">
<svg class="scene" viewBox="0 ${CROP_Y} 358 ${CROP_H}" aria-hidden="true" focusable="false">${scene({ open: true })}${cat(128, 268, 0.62)}</svg>
${gathered()}
</div>`;

// The welcome face's hero (pages/login.js; palette + welcome brief, 22 Nov 2026):
// the same house WITHOUT the sky and the ground band, so it floats on the brand
// field with transparent edges; static (no pins, no slides). The residents
// follow the appearance as on Rumah, except the cat: here it sits on the front
// plinth beside the door, painted in front of the wall (ginger by day, black in
// Kostum Halloween). Decorative only. The cat sits on the front plinth in every placement (K-18).
export const heroHouse = () => `<div class="house hero" aria-hidden="true">
<svg class="scene" viewBox="0 0 358 360" aria-hidden="true" focusable="false">${scene({ sky: false })}${cat(68, 270, 0.62)}</svg>
${residents()}
</div>`;

// The probe measures the rendered pin text size (a real trade name).
const probeText = () => t("trade.ceiling");

// href(id): where a trade leads (the same target as its list item).
export const house = (href) => `<div class="house"${href ? ` data-house role="group" aria-label="${t("house.label")}"` : ' aria-hidden="true"'}>
<svg class="scene" viewBox="0 0 358 360" aria-hidden="true" focusable="false">${scene()}${cat(68, 270, 0.62)}</svg>
${residents()}
${!href ? "" : HOUSE_PINS.map(([id, x, y]) => `<a class="pin" href="${href(id)}" style="left:${pct(x, 358)};top:${pct(y, 360)}" aria-label="${tradeName(id)}" data-pin="${id}">${t("trade." + id)}</a>`).join("")}
${href ? `<span class="pin pin-probe" aria-hidden="true">${probeText()}</span>` : ""}
</div>`;

// Hide the pins (the list stays) at large text or when two pins would touch
// or a pin leaves the drawing (design §6; WCAG 1.4.4). Runs on mount and on
// every size change of the house.
export const fitPins = (box) => {
  if (!box) return false;
  // Measure with the pins shown (hidden pins have no box and would always "collide").
  box.dataset.pins = "on";
  const probe = box.querySelector(".pin-probe");
  const big = probe ? parseFloat(getComputedStyle(probe).fontSize) >= 1.5 * 15 : false;
  const r = box.getBoundingClientRect();
  const pins = [...box.querySelectorAll(".pin[data-pin]")].map((p) => p.getBoundingClientRect());
  const gap = 2;
  const hit = pins.some((a, i) => a.left < r.left || a.right > r.right || a.top < r.top || a.bottom > r.bottom
    || pins.some((b, j) => j > i && a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom + gap && b.top < a.bottom + gap));
  const off = big || hit;
  box.dataset.pins = off ? "off" : "on";
  return off;
};

export const mountHouse = (root) => {
  const box = root.querySelector("[data-house]");
  if (!box) return;
  fitPins(box);
  if (typeof ResizeObserver !== "function") return;
  // The probe too: a text-size change resizes it without resizing the house (200% text).
  const ro = new ResizeObserver(() => fitPins(box));
  ro.observe(box);
  const probe = box.querySelector(".pin-probe");
  if (probe) ro.observe(probe);
};

