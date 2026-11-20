// Completion and handover building blocks (spec completion-review B1, C1-C4, E1):
// before/after pairs side by side, photo stamps, the result checklist, the
// handover record and the warranty retention. Rendering only.
import { icon } from "./icons.js";
import { checklistOf } from "../lib/completion.js";
import { esc, rupiah, stampOf, formatDate, fixed } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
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

export const retentionCard = (o, { sim = "" } = {}) => {
  const k = o.retention;
  if (!k) return "";
  return `<section class="card retention" data-retention="${esc(k.status)}">
<h2>${icon("lock", { size: 24 })}${t("cp.ret.title")} ${sim}</h2>
<p class="meta">${esc(tf("cp.ret.lead", { pct: k.pct, days: o.deal?.warrantyDays || "" }))}</p>
<dl class="rows">
${row(t("cp.ret.base"), `<span class="nowrap">${rupiah(k.base)}</span>`)}
<div class="total"><dt><strong>${esc(tf("cp.ret.amount", { pct: k.pct }))}</strong></dt><dd><strong class="price nowrap">${rupiah(k.amount)}</strong></dd></div>
${row(t(k.status === "held" ? "cp.ret.until" : "cp.ret.releasedOn"), `<span class="nowrap">${esc(formatDate(isoOf(k.status === "held" ? k.until : k.releasedAt)))}</span>`)}
${row(t("cp.ret.status"), esc(t("cp.ret.st." + k.status)))}
</dl>
<p class="meta">${t("cp.ret.both")}</p>
</section>`;
};

// The digital handover signed by both (names + times on the order).
export const handoverCard = (o) => {
  const h = o.completion?.handover;
  if (!h) return "";
  const sign = (p) => (p ? esc(tf("cp.ho.signed", { name: p.name, when: stampOf(p.at) })) : esc(t("cp.ho.pending")));
  return `<section class="card handover" data-handover="${esc(o.id)}">
<h2>${icon("shield-check", { size: 24 })}${t("cp.ho.title")}</h2>
<dl class="rows">
${row(t("cp.ho.order"), `<span class="mono">${esc(h.orderId)}</span>`)}
${row(t("cp.ho.tukang"), sign(h.tukang))}
${row(t("cp.ho.owner"), h.system ? esc(tf("cp.ho.system", { when: stampOf(h.system.at) })) : sign(h.owner))}
${row(t("cp.ho.checklist"), esc(tf("cp.ho.items", { n: h.checklist.length })))}
${row(t("cp.ho.photos"), esc(tf("cp.ho.pairs", { n: h.pairs })))}
</dl>
${o.completion.doneAt ? `<p class="with-ic ok-text">${icon("circle-check", { size: 20 })}<strong>${esc(tf("cp.ho.done", { when: stampOf(o.completion.doneAt) }))}</strong></p>` : ""}
</section>`;
};
