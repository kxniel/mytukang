// Completion and handover building blocks (spec completion-review B1, C1-C4, E1):
// before/after pairs side by side, photo stamps, the result checklist, the
// handover record and the warranty retention. Rendering only.
import { icon } from "./icons.js";
import { checklistOf } from "../lib/completion.js";
import { line } from "./scope-card.js";
import { esc, rupiah, stampOf, formatDate, fixed } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const isoOf = (ms) => new Date(ms).toISOString().slice(0, 10);

// "20 Nov 2026, 09.00 · GPS -6.9406, 107.5776 (demo)"
export const stampText = (p) => tf("cp.stamp", { when: stampOf(p.at), lat: fixed(p.gps.lat, 4), lng: fixed(p.gps.lng, 4) });

const figure = (p, alt, cap) => `<figure class="pair-ph">
<img class="photo-preview" src="${esc(p.src)}" alt="${esc(alt)}" width="160" height="120">
<figcaption><strong>${esc(cap)}</strong><span>${esc(stampText(p))}</span></figcaption>
</figure>`;

// slot(b, i): what goes in the after column when there is no after photo yet.
// extra(b, a): shown under the pair (e.g. the same-angle confirmation).
export const pairList = (before = [], after = [], { slot = null, extra = null } = {}) => `<ol class="pairs">${before.map((b, i) => {
  const a = after.find((x) => x.beforeId === b.id);
  return `<li class="pair" data-pair="${esc(b.id)}">
<p class="pair-n">${esc(tf("cp.pairN", { n: i + 1, of: before.length }))}</p>
<div class="pair-grid">
${figure(b, tf("cp.beforeAlt", { n: i + 1 }), t("cp.before"))}
${a ? figure(a, tf("cp.afterAlt", { n: i + 1 }), t("cp.after")) : slot ? slot(b, i) : `<div class="pair-empty">${icon("image", { size: 24 })}<span>${t("cp.afterNone")}</span></div>`}
</div>
${extra ? extra(b, a) : ""}
</li>`;
}).join("")}</ol>`;

// Checkboxes (name="check"), or a read-only ticked list when checked = null.
export const checklistField = (o, checked = [], { name = "check", readOnly = false } = {}) => {
  const items = checklistOf(o);
  if (readOnly) return `<ul class="checks">${items.map((id) => `<li>${icon("circle-check", { size: 20 })}<span>${esc(t("cl." + id))}</span></li>`).join("")}</ul>`;
  return `<fieldset class="group" data-checklist>
<legend><h3>${esc(tf("cp.checkLead", { n: items.length }))}</h3></legend>
${items.map((id) => {
    const on = checked.includes(id);
    return `<label class="opt${on ? " on" : ""}"><input type="checkbox" name="${name}" value="${esc(id)}"${on ? " checked" : ""}><span class="radio box">${icon("check", { size: 18 })}</span><span class="body"><strong>${esc(t("cl." + id))}</strong></span></label>`;
  }).join("")}
</fieldset>`;
};

// Warranty retention, one line (order screen, Pesanan) or the full card.
export const retentionLine = (o) => {
  const k = o.retention;
  if (!k) return "";
  const key = k.status === "held" ? "cp.ret.line" : "cp.ret.lineDone";
  return `<p class="meta with-ic" data-retention="${esc(k.status)}">${icon("lock", { size: 16 })}${esc(tf(key, { amount: rupiah(k.amount), date: formatDate(isoOf(k.status === "held" ? k.until : k.releasedAt)) }))}</p>`;
};

// Warranty retention (Direction C .surface + ul.lines; mockup complete.html
// "Upah diteruskan"). title / rows: the PAID screen puts the wage paid now first;
// after: more lines under the rows.
export const retentionCard = (o, { title = t("cp.ret.title"), rows = "", after = "" } = {}) => {
  const k = o.retention;
  if (!k && !rows) return "";
  const held = k?.status === "held";
  return `<section class="surface sec retention"${k ? ` data-retention="${esc(k.status)}"` : ""}>
<div class="hrow"><h2 class="grow">${title}</h2><span class="sim">${t("sim")}</span></div>
<ul class="lines">
${rows}
${k ? line(esc(tf(held ? "cp.ret.rowHeld" : "cp.ret.rowDone", { date: formatDate(isoOf(held ? k.until : k.releasedAt)) })), `<span class="price">${rupiah(k.amount)}</span>`) : ""}
${k ? line(t("cp.ret.base"), `<span class="price">${rupiah(k.base)}</span>`) : ""}
</ul>
${k ? `<p class="meta">${esc(tf("cp.ret.lead", { pct: k.pct, days: o.deal?.warrantyDays || "" }))}</p>` : ""}
${after}
${k ? `<p class="meta">${t("cp.ret.both")}</p>` : ""}
</section>`;
};

// The digital handover signed by both (names + times on the order). body: more
// of the record shown above the signatures (the PAID screen: pairs + checklist).
export const handoverCard = (o, { body = "" } = {}) => {
  const h = o.completion?.handover;
  if (!h) return "";
  const sign = (p) => (p ? esc(tf("cp.ho.signed", { name: p.name, when: stampOf(p.at) })) : esc(t("cp.ho.pending")));
  return `<section class="surface sec handover" data-handover="${esc(o.id)}">
<h2>${t("cp.ho.title")}</h2>
${body}
<ul class="lines">
${line(t("cp.ho.order"), `<span class="mono">${esc(h.orderId)}</span>`)}
${line(t("cp.ho.tukang"), sign(h.tukang))}
${line(t("cp.ho.owner"), h.system ? esc(tf("cp.ho.system", { when: stampOf(h.system.at) })) : sign(h.owner))}
${line(t("cp.ho.checklist"), esc(tf("cp.ho.items", { n: h.checklist.length })))}
${line(t("cp.ho.photos"), esc(tf("cp.ho.pairs", { n: h.pairs })))}
</ul>
${o.completion.doneAt ? `<p class="with-ic ok-text">${icon("circle-check", { size: 20 })}<strong>${esc(tf("cp.ho.done", { when: stampOf(o.completion.doneAt) }))}</strong></p>` : ""}
</section>`;
};

// The ticked result checklist of the handover as rows with a "Ya" tag (mockup complete.html).
export const checklistRows = (o) => {
  const items = o.completion?.handover?.checklist || [];
  return items.length ? `<ul class="lines">${items.map((id) => line(esc(t("cl." + id)), `<span class="ctag ok">${icon("check", { size: 16 })}${t("cp.ho.yes")}</span>`)).join("")}</ul>` : "";
};
