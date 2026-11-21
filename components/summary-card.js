// Layered views (spec .kiro/specs/role-clarity/ B3-B6, C1-C2).
// Default view: a plain-language summary card of at most 5 short lines.
// Detail: one tap deeper, inside <details>. Technical terms (AHSP, OH,
// escrow, coefficient, Bayesian) live only inside a detail layer, and the
// layer explains each one in one plain line the first time it appears on the
// screen (explainLayers(), run by the router on every screen).
import { icon } from "./icons.js";
import { t } from "../lib/i18n.js";

export const MAX_LINES = 5;

// Term -> pattern on the visible text. "OH" is matched case-sensitively.
export const TERMS = {
  ahsp: /\bAHSP\b/i,
  oh: /\bOH\b/,
  escrow: /\bescrow\b/i,
  coefficient: /\b(coefficients?|koefisien)\b/i,
  bayesian: /\bbayes(ian)?\b/i,
};

const textOf = (html) => String(html).replace(/<[^>]*>/g, " ");
export const termsIn = (html) => Object.keys(TERMS).filter((k) => TERMS[k].test(textOf(html)));

export const plainLine = (k) => `<p class="meta plain" data-plain="${k}">${icon("info", { size: 16 })}<span>${t("plain." + k)}</span></p>`;

// Index of the </details> that closes the <details> opening at `from`.
const closeOf = (html, from) => {
  const re = /<details\b|<\/details>/g;
  re.lastIndex = from + 1;
  let depth = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0] === "</details>" ? -1 : 1;
    if (depth === 0) return m.index;
  }
  return html.length;
};

// Adds the one-line explanation of each term at its first appearance on the
// screen: right inside the first detail layer (after its <summary>) that
// contains it. screen: the whole screen is a detail layer (the money screen):
// terms of its default view are explained under its title. Run by the router
// on every screen, so no component can forget it.
export const explainLayers = (html, { screen = false } = {}) => {
  const done = new Set();
  let out = String(html);
  if (screen) {
    const add = termsIn(out).filter((k) => !done.has(k));
    add.forEach((k) => done.add(k));
    const at = out.indexOf("</h1>");
    const pos = at < 0 ? 0 : at + 5;
    out = out.slice(0, pos) + add.map(plainLine).join("") + out.slice(pos);
  }
  const re = /<details\b[^>]*>/g;
  for (let m = re.exec(out); m; m = re.exec(out)) {
    const end = closeOf(out, m.index);
    const add = termsIn(out.slice(m.index, end)).filter((k) => !done.has(k));
    if (!add.length) continue;
    add.forEach((k) => done.add(k));
    const sum = out.indexOf("</summary>", m.index);
    const pos = sum >= 0 && sum < end ? sum + 10 : m.index + m[0].length;
    out = out.slice(0, pos) + add.map(plainLine).join("") + out.slice(pos);
    re.lastIndex = pos;
  }
  return out;
};

// A detail layer: summary label + body.
export const layer = (label, body, { cls = "", open = false, key = "" } = {}) => `<details class="layer${cls ? " " + cls : ""}"${open ? " open" : ""}${key ? ` data-layer="${key}"` : ""}>
<summary>${icon("chevron-right", { size: 20, cls: "chev" })}<strong>${label}</strong></summary>
<div class="layer-body">${body}</div>
</details>`;

// lines: [[label, valueHtml], ...] (at most 5); more: detail html (optional).
export const summaryCard = ({ title = "", tag = "", lines = [], more = "", moreLabel = t("layer.more"), cls = "", attrs = "" } = {}) => `<section class="card sum-card${cls ? " " + cls : ""}"${attrs}>
${title ? `<h2>${title}${tag ? " " + tag : ""}</h2>` : ""}
<dl class="rows sum-lines">${lines.slice(0, MAX_LINES).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
${more ? layer(moreLabel, more, { key: "more" }) : ""}
</section>`;
