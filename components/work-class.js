// Work class on screen (spec .kiro/specs/work-class/, D2-D4, E1-E3, F3-F4).
// Rendering only: every class and number comes from lib/work-class/. There
// is no control here that edits a class.
import { WORK_CLASS } from "../lib/config.js";
import { isoDay } from "../lib/booking.js";
import { icon } from "./icons.js";
import { esc, fixed, formatDate, formatNumber } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const hoursText = (h) => tf("wc.hours", { n: formatNumber(h) });
const qty = (units, unit) => tf(unit === "points" ? `gp.points.${units === 1 ? "one" : "other"}` : "gp.qty.m2", { n: formatNumber(units) });

export const className = (c) => t("wc.class." + c);

// The class pill, with a lock (the class is set by the system).
export const classTag = (rec) => `<span class="tag wc-tag wc-${esc(rec.class)}">${icon("lock", { size: 16 })}${esc(className(rec.class))}</span>`;

// One reason as text.
export const reasonText = (r) => {
  switch (r.code) {
    case "wholeHouse": return t("wc.why.wholeHouse");
    case "condition": return tf("wc.why.condition", { cond: t("gp.cond." + r.condition) });
    case "band": return tf("wc.why.band." + r.class, { h: WORK_CLASS.ringanBelowHours, d: WORK_CLASS.beratAboveDays });
    case "duration": return tf("wc.why.duration", { hours: formatNumber(r.hours), days: formatNumber(r.days), n: r.team, per: WORK_CLASS.hoursPerDay });
    case "ahsp": return tf("wc.why.ahsp", { oh: fixed(r.oh, 2), codes: r.codes.join(", ") });
    case "demo": return tf(r.unit === "points" ? "wc.why.demo.points" : "wc.why.demo.m2", { n: formatNumber(r.perDay) });
    case "scale": return tf("wc.why.scale", { q: qty(r.units, r.unit) });
    case "sizeAssumed": return t("wc.why.sizeAssumed");
    case "floor": return tf("wc.why.floor", { floor: r.floor, pct: r.pct });
    case "access": return tf("wc.why.access", { pct: r.pct });
    default: return "";
  }
};

const sourceLine = (rec) => (rec.source === "ahsp"
  ? `<p class="meta with-ic">${icon("ruler", { size: 16 })}${t("wc.source.ahsp")}</p>`
  : `<p class="meta with-ic">${icon("info", { size: 16 })}${t("wc.source.demo")} ${sim()}</p>`);

// Full card: review step and job page. note: "review" (computed now) or "posted" (locked).
export const workClassCard = (rec, { note = "review" } = {}) => `<section class="card wc-card" data-work-class="${esc(rec.class)}" data-wc-source="${esc(rec.source)}">
<h2>${icon("clipboard-list", { size: 24 })}${t("wc.title")} ${classTag(rec)}</h2>
<p><strong>${esc(reasonText(rec.reasons[0]))}</strong></p>
${sourceLine(rec)}
<ul class="checks wc-reasons">${rec.reasons.slice(1).map((r) => `<li>${icon("info", { size: 20 })}<span>${esc(reasonText(r))}</span></li>`).join("")}</ul>
<p class="meta with-ic">${icon("lock", { size: 16 })}${t(note === "posted" ? "wc.lockedPosted" : "wc.locked")}</p>
</section>`;

// Short form for Pesanan and Permintaan (a default view, so plain words only,
// spec role-clarity C1): the class, the deciding reason, the duration and
// where the duration comes from. The labour figures stay on the full card.
export const workClassLine = (rec) => {
  const dur = rec.reasons.find((r) => r.code === "duration");
  const first = rec.reasons.find((r) => r.code !== "ahsp" && r.code !== "demo");
  const lines = [first, first === dur ? null : dur].filter(Boolean);
  return `<div class="wc-line" data-work-class="${esc(rec.class)}" data-wc-source="${esc(rec.source)}">
<p class="tags"><span class="meta">${t("wc.title")}</span> ${classTag(rec)}</p>
${lines.map((r) => `<p class="meta">${esc(reasonText(r))}</p>`).join("")}
<p class="meta">${rec.source === "ahsp" ? t("wc.source.official") : `${t("wc.source.example")} ${sim()}`}</p>
</div>`;
};

// What changed in a recalculation. sizeText: (size) => text for the job.
export const changeList = (entry, sizeText) => `<ul class="checks wc-changes">${entry.changes.map((c) => {
  const v = c.field === "size" ? [sizeText(c.from), sizeText(c.to)]
    : c.field === "hours" ? [hoursText(c.from), hoursText(c.to)]
      : [className(c.from), className(c.to)];
  return `<li>${icon("info", { size: 20 })}<span>${esc(tf("wc.mm.change." + c.field, { from: v[0], to: v[1] }))}</span></li>`;
}).join("")}</ul>`;

// Old class -> new class, side by side, with text labels (never colour alone).
export const oldNew = (entry) => `<dl class="rows wc-oldnew">
<div><dt>${t("wc.mm.old")}</dt><dd>${classTag(entry.from)} <span class="meta">${esc(hoursText(entry.from.hours))}</span></dd></div>
<div><dt>${t("wc.mm.new")}</dt><dd>${classTag(entry.to)} <span class="meta">${esc(hoursText(entry.to.hours))}</span></dd></div>
</dl>`;

// Append-only history (F4).
export const historyList = (post) => `<section class="card wc-history">
<h2>${icon("calendar", { size: 24 })}${t("wc.hist.title")}</h2>
<ul class="checks">${post.classHistory.map((h) => {
  const when = formatDate(isoDay(h.at));
  const text = h.kind === "recalc" ? tf("wc.hist.recalc", { from: className(h.from.class), to: className(h.to.class) })
    : h.kind === "seen" ? tf("wc.hist.seen", { party: t("wc.party." + h.party) })
      : tf("wc.hist." + h.kind, { cls: className(h.record.class) });
  return `<li>${icon(h.kind === "seen" ? "check" : "lock", { size: 20 })}<span>${esc(text)} <span class="meta">· ${esc(when)}</span></span></li>`;
}).join("")}</ul>
</section>`;
