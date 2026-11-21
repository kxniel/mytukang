// Scope of Work (spec booking-chat B1-B4; Keputusan Final §3.1): the 11 parts of the stored scope
// data, in the current language. Rendering only: the data comes from lib/scope.js.
// Shown on the booking confirmation, the order screen, Pesanan and pinned above the chat.
import { jobById } from "../data/catalog.js";
import { PARTS } from "../lib/scope.js";
import { FEES } from "../lib/config.js";
import { matName, unitName, itemName } from "./ahsp-card.js";
import { className } from "./work-class.js";
import { icon } from "./icons.js";
import { layer } from "./summary-card.js";
import { sizeText, daysText } from "../pages/post.js";
import { esc, rupiah, formatDate, formatDay, formatTime, fixed } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

const qty = (n) => fixed(n, 3).replace(/[.,]?0+$/, "");
const li = (text, ic = "check") => `<li>${icon(ic, { size: 20 })}<span>${esc(text)}</span></li>`;
const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
const part = (n, key, body) => `<section class="scope-part"><h3>${esc(tf("scope.part", { n, title: t("scope.p." + key) }))}</h3>${body}</section>`;

// Material or item name: example price list first, else the posting item name.
const itemLabel = (key) => {
  const k = "price.item." + key;
  return t(k) !== k ? t(k) : t("gp.mat." + key);
};

export const taskText = ({ k, v }) => {
  if (k === "main") {
    const job = jobById(v.job);
    return [t("gp.job." + v.job), v.type && t("gp.type." + v.type), job && v.size ? sizeText(job, v.size) : "",
      v.room && t("gp.room." + v.room), v.floor && tf("gp.floor.n", { n: v.floor })].filter(Boolean).join(" · ");
  }
  if (k === "ahsp") return tf("scope.task.ahsp", { code: v.code, item: itemName(v.code), vol: qty(v.volume), unit: unitName(v.unit) });
  if (k === "condition") return tf("scope.task.condition", { cond: t("gp.cond." + v.condition) });
  if (k === "direct") return tf("scope.task.direct", { skill: tr("skill", v.skill), days: daysText(v.days) });
  return t("scope.task." + k);
};

const materialText = (m) => {
  if (m.ahsp) return `${matName(m.ahsp)} · ${qty(m.qty)} ${unitName(m.unit)}`;
  const tier = m.tier ? ` · ${t("gp.tier." + m.tier)}` : "";
  if (m.price) return `${itemLabel(m.price)} · ${qty(m.qty)} ${tr("price.unit", m.unit)}${tier}`;
  return `${itemLabel(m.item)}${tier}`;
};

const priceRows = (p) => `<dl class="rows">
${row(t("scope.price.deal"), `<span class="nowrap">${rupiah(p.price)}</span>`)}
${row(`${t("scope.price.fee")}<span class="meta d-block">${esc(p.firstJob ? t("scope.price.feeFirst") : tf("scope.price.feeRule", { pct: FEES.platformPct, cap: rupiah(FEES.capRupiah) }))}</span>`, `<span class="nowrap" data-fee="${p.fee}">${rupiah(p.fee)}</span>`)}
${row(`<strong>${t("scope.price.total")}</strong> <span class="tag">${icon("lock", { size: 16 })}${t("scope.locked")}</span>`, `<strong class="price nowrap">${rupiah(p.total)}</strong>`)}
${p.pay ? row(t("gp.sum.wage"), esc(t("gp.pay." + p.pay))) : ""}
${row(t("scope.price.source"), esc(t("scope.source." + p.source)))}
${row(t("scope.price.deposit"), `<span class="nowrap">${rupiah(p.deposit)}</span>`)}
</dl>
<p class="meta">${esc(p.full ? t("scope.price.full") : tf("scope.price.rule", { base: rupiah(p.depositBase) }))}</p>
<p class="meta">${t("scope.price.locks")}</p>`;

const materialsPart = (m, p) => `<p>${t("scope.mat.buyer." + m.buyer)}</p>
${m.channel === "A" && p?.materials?.amount ? `<p class="meta">${esc(tf("scope.mat.outside", { amount: p.materials.range ? tf("gp.range", { low: rupiah(p.materials.range[0]), high: rupiah(p.materials.range[1]) }) : rupiah(p.materials.amount) }))}</p>
<p class="meta">${esc(t("pricenote.warn"))}</p>` : ""}
${m.tier ? `<p class="meta">${esc(tf("scope.mat.tier", { tier: t("tier." + m.tier) }))}</p>` : ""}
${m.items.length ? `<ul class="checks">${m.items.map((x) => li(materialText(x), "package")).join("")}</ul>` : `<p class="meta">${t("scope.mat.none")}</p>`}`;

const warrantyPart = (w) => `<p>${esc(tf("scope.warranty.days", { days: w.days, cls: className(w.cls) }))}</p>
${w.tradeDays ? `<p class="meta">${esc(tf("scope.warranty.longer", { classDays: w.classDays, tradeDays: w.tradeDays, trade: t("trade." + w.trade) }))}</p>` : ""}
<p class="meta">${t("scope.warranty.guarantee")}</p>`;

const parts = (s) => {
  const p = s.price;
  const c = s.cancel;
  const ch = s.changeRules;
  const d = s.dailySchedule;
  const sf = s.safety;
  const body = {
    tasks: `<ul class="checks">${s.tasks.map((x) => li(taskText(x))).join("")}</ul>`,
    notIncluded: `<ul class="checks">${s.notIncluded.map((k) => li(t("scope.no." + k), "x")).join("")}</ul>`,
    materials: materialsPart(s.materials, p),
    team: `<p>${esc(tf("scope.team.line", { lead: s.team.lead, size: s.team.size, tukang: s.team.tukang, kenek: s.team.kenek }))}</p>`,
    schedule: `<dl class="rows">
${row(t("scope.start"), `${esc(formatDay(s.schedule.date))}, ${esc(formatTime(s.schedule.start))}`)}
${row(t("scope.end"), esc(formatDay(s.schedule.end)))}
${row(t("scope.length"), esc(daysText(s.schedule.days)))}
${s.schedule.window ? row(t("gp.window.title"), esc(t("gp.window." + s.schedule.window))) : ""}
</dl>`,
    price: priceRows(p),
    completion: `<ul class="checks">${s.completion.items.map((k) => li(t("scope.done." + k))).join("")}</ul>
${s.completion.checklist?.length ? `<p><strong>${t("scope.done.listTitle")}</strong></p><ul class="checks">${s.completion.checklist.map((k) => li(t("cl." + k), "circle-dot")).join("")}</ul>` : ""}
<p class="meta">${esc(tf("scope.done.inspection", { h: s.completion.inspectionHours }))}</p>`,
    warranty: warrantyPart(s.warranty),
    changeRules: `<ul class="checks">
${li(t("scope.change.formal"), "info")}
${li(t("scope.change.system"), "info")}
${li(tf("scope.change.deMinimis", { rp: rupiah(ch.deMinimisRupiah), min: ch.deMinimisMinutes }), "info")}
${li(tf("scope.change.cap", { pct: ch.capPct }), "info")}
${li(tf("scope.change.safety", { h: ch.safetyPauseHours }), "info")}
${li(t("scope.change.chat"), "info")}
</ul>
<h3>${t("scope.cancel.title")}</h3>
<ul class="checks">
${li(tf("scope.cancel.free", { h: c.freeHours }), "info")}
${li(tf("scope.cancel.mid", { from: c.lateHours, to: c.freeHours, pct: c.midPct, max: rupiah(c.midMax) }), "info")}
${li(tf("scope.cancel.late", { h: c.lateHours, max: rupiah(c.lateMax) }), "info")}
${li(tf("scope.cancel.split", { pct: c.platformPct, max: rupiah(c.platformMax) }), "info")}
${li(t("scope.cancel.tukang"), "info")}
</ul>`,
    dailySchedule: d ? `<dl class="rows">
${row(t("scope.daily.days"), esc(t("scope.daily." + d.days)))}
${row(t("scope.daily.hours"), esc(`${formatTime(d.start)}–${formatTime(d.end)}`))}
${row(t("scope.daily.break"), esc(`${formatTime(d.breakStart)}–${formatTime(d.breakEnd)}`))}
</dl>` : "",
    safety: sf ? `<ul class="checks">${sf.checklist.map((k) => li(t("scope.safety." + k), "shield-check")).join("")}</ul>
${sf.risks.length ? `<p class="meta">${esc(tf("scope.safety.risks", { risks: sf.risks.map((r) => t("scope.risk." + r)).join(", ") }))}</p>` : ""}
${sf.heightGear ? `<p class="meta">${t("scope.safety.heightGear." + sf.heightGear)}</p>` : ""}
<p class="meta">${t("scope.safety.note")}</p>` : "",
  };
  const header = `<section class="scope-part"><h3>${t("scope.p.header")}</h3><dl class="rows">
${row(t("scope.owner"), esc(s.header.owner))}
${row(t("scope.tukang"), esc(s.header.tukang))}
${row(t("scope.date"), esc(formatDate(s.header.date)))}
${row(t("scope.orderId"), `<span class="mono">${esc(s.header.orderId)}</span>`)}
</dl></section>`;
  return [header, ...PARTS.filter((k) => body[k]).map((k, i) => part(i + 1, k, body[k]))].join("\n");
};

// Short line for the summary: the job and its size (type, room, floor are in part 2).
const shortTask = (x) => {
  if (x?.k !== "main") return taskText(x);
  const job = jobById(x.v.job);
  return [t("gp.job." + x.v.job), job && x.v.size ? sizeText(job, x.v.size) : ""].filter(Boolean).join(" · ");
};

// The 5 plain lines of the Scope (spec role-clarity B3): what work, total
// price, deposit due, dates, who.
export const scopeLines = (s) => {
  const sch = s.schedule;
  const dates = sch.end && sch.end !== sch.date ? `${formatDay(sch.date)} – ${formatDay(sch.end)}` : formatDay(sch.date);
  return [
    [t("sum.what"), esc(shortTask(s.tasks[0]))],
    [t("sum.total"), `<strong class="price nowrap">${rupiah(s.price.total)}</strong>`],
    [t("sum.deposit"), `<span class="nowrap">${rupiah(s.price.deposit)}</span>`],
    [t("sum.dates"), esc(`${dates} · ${daysText(sch.days)}`)],
    [t("sum.who"), esc(tf("sum.whoTeam", { lead: s.team.lead, n: s.team.size }))],
  ];
};

// Layered (B3): the summary card first, the full 11-part document one tap
// deeper ("Lihat rincian lengkap"). open: the detail starts expanded;
// nested: inside another card (no card surface of its own); pinned: above the chat.
// extra: more detail for this screen, shown inside the same layer.
export const scopeCard = (scope, { open = false, nested = false, pinned = false, extra = "" } = {}) => `<section class="${nested ? "" : "card "}scope${pinned ? " pinned" : ""}" data-scope="${esc(scope.header.orderId)}">
<h2 class="scope-title">${icon("clipboard-list", { size: 20 })}${t("scope.title")}</h2>
<dl class="rows sum-lines">${scopeLines(scope).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
${layer(t("layer.more"), extra + parts(scope), { open, key: "scope" })}
</section>`;
