// Layered views (spec .kiro/specs/role-clarity/ B3-B6, C1-C2).
// Default view: a plain-language summary card of at most 5 short lines.
// Detail: one tap deeper, inside <details>. Technical terms (AHSP, OH,
// escrow, coefficient, Bayesian) live only inside a detail layer, and the
// layer explains each one in one plain line the first time it appears on the
// screen (explainLayers(), run by the router on every screen).
import { icon } from "./icons.js";
import { t } from "../lib/i18n.js";

export const MAX_LINES = 5;

// The surface glossary (spec flow-simplification R3). Term -> pattern on the
// visible text, id and en wording. "OH" is matched case-sensitively.
// DETAIL_TERMS (role-clarity C1) stay out of default views; SURFACE_TERMS
// (canonical skill pairs + the pairs ratified on 21 Nov 2026) may appear on a surface and
// then carry their explanation on the same screen. Text: i18n "plain.<key>".
export const DETAIL_TERMS = {
  ahsp: /\bAHSP\b/i,
  oh: /\bOH\b/,
  escrow: /\bescrow\b/i,
  coefficient: /\b(coefficients?|koefisien)\b/i,
  bayesian: /\bbayes(ian)?\b/i,
};
// The 14 canonical pairs of the project skill = AHSP, OH, escrow (above) + the
// 11 below; coefficient and Bayesian are kept as extra entries.
export const SURFACE_TERMS = {
  // Canonical pairs from the project skill (follow-up to spec flow-simplification R3).
  deposit: /\b([Dd]eposit|DEPOSIT|DP)\b/,
  scope: /\b(lingkup (pekerjaan|kerja)|scope)\b/i,
  borongan: /\b(borongan|lump sum)\b/i,
  retention: /\b(retensi|retention)\b/i,
  // Ratified by the project owner on 21 Nov 2026.
  payout: /\bpayouts?\b/i,
  strike: /\bstrikes?\b/i,
  changeOrder: /\bchange orders?\b/i,
  firstJob: /\b(job perdana|first job)\b/i,
  ownerAssessment: /\b(penilaian pemilik|homeowner assessment)\b/i,
  emergencyFund: /\b(dana darurat|emergency fund)\b/i,
  rateLight: /\b(lampu tarif|rate light)\b/i,
};
export const TERMS = { ...DETAIL_TERMS, ...SURFACE_TERMS };

const textOf = (html) => String(html).replace(/<[^>]*>/g, " ");
export const termsIn = (html) => Object.keys(TERMS).filter((k) => TERMS[k].test(textOf(html)));

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const RAW = new Set(["script", "style"]);

// Text runs of the default view (outside every <details>), each with the
// html index just after the top-level block that contains it.
const surfaceRuns = (html) => {
  const runs = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g;
  let depth = 0;
  let inDetails = 0;
  let last = 0;
  let open = [];
  const flush = (to) => {
    if (to > last && !inDetails) open.push(html.slice(last, to));
  };
  for (let m = re.exec(html); m; m = re.exec(html)) {
    flush(m.index);
    last = m.index + m[0].length;
    const name = m[2].toLowerCase();
    const closing = m[1] === "/";
    if (RAW.has(name) && !closing) {
      const end = html.indexOf(`</${name}`, last);
      re.lastIndex = last = end < 0 ? html.length : end;
      continue;
    }
    if (VOID.has(name) || m[3] === "/") continue;
    if (name === "details") inDetails += closing ? -1 : 1;
    depth += closing ? -1 : 1;
    if (depth <= 0) {
      depth = 0;
      if (open.length) runs.push({ text: open.join(" "), end: last });
      open = [];
    }
  }
  flush(html.length);
  if (open.length) runs.push({ text: open.join(" "), end: html.length });
  return runs;
};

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
// Glossary mode (K-11, combined fix session 2): a screen that carries the Scope
// of Work detail layer (data-layer="scope": the scope screen, order detail, the
// chat thread) gets every explanation in ONE block at the end of that layer,
// so the boxes no longer stack through the chat or the cards.
const SCOPE_LAYER = 'data-layer="scope"';
const glossary = (keys) => `<div class="gloss" data-gloss><h3>${t("plain.title")}</h3>${keys.map(plainLine).join("")}</div>`;

export const explainLayers = (html, { screen = false } = {}) => {
  let out = String(html);
  // Explanations a component already placed (e.g. the fixed §3.7 block).
  const done = new Set([...out.matchAll(/data-plain="([^"]+)"/g)].map((m) => m[1]));
  const g = screen ? -1 : out.indexOf(SCOPE_LAYER);
  if (g >= 0) {
    const add = termsIn(out).filter((k) => !done.has(k));
    if (!add.length) return out;
    const open = out.lastIndexOf("<details", g);
    const end = closeOf(out, open);
    const body = out.lastIndexOf("</div>", end);
    const pos = body > open ? body : end;
    return out.slice(0, pos) + glossary(add) + out.slice(pos);
  }
  if (screen) {
    const add = termsIn(out).filter((k) => !done.has(k));
    add.forEach((k) => done.add(k));
    const at = out.indexOf("</h1>");
    const pos = at < 0 ? 0 : at + 5;
    out = out.slice(0, pos) + add.map(plainLine).join("") + out.slice(pos);
  }
  // Surface (spec flow-simplification R3.2): a term in the default view is
  // explained right after the top-level block where it first appears.
  const at = [];
  for (const run of surfaceRuns(out)) {
    for (const k of Object.keys(TERMS)) {
      if (done.has(k) || !TERMS[k].test(run.text)) continue;
      done.add(k);
      at.push([run.end, k]);
    }
  }
  for (const [pos, k] of at.sort((a, b) => b[0] - a[0])) out = out.slice(0, pos) + plainLine(k) + out.slice(pos);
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

// The plain lines as C rows (ul.lines; mockup posting-estimate.html .rows).
export const summaryLinesList = (lines = []) => `<ul class="lines">${lines.slice(0, MAX_LINES).map(([k, v]) => `<li><span class="meta">${k}</span><span>${v}</span></li>`).join("")}</ul>`;

// Direction C surface (mockup posting-estimate.html): head row (lead mark,
// title, sub line, tag), lines: [[label, valueHtml], ...] (at most 5), more:
// detail html one tap deeper (optional).
export const summaryCard = ({ title = "", sub = "", lead = "", tag = "", lines = [], more = "", moreLabel = t("layer.more"), cls = "", attrs = "" } = {}) => `<section class="surface sec${cls ? " " + cls : ""}"${attrs}>
${title ? `<div class="hrow">${lead}<div class="grow"><h2>${title}</h2>${sub ? `<p class="meta">${sub}</p>` : ""}</div>${tag}</div>` : ""}
${summaryLinesList(lines)}
${more ? layer(moreLabel, more, { key: "more" }) : ""}
</section>`;
