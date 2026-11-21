// Scope of Work (spec booking-chat B1-B4; Keputusan Final §3.1): the 11 parts of the stored scope
// data, in the current language. Rendering only: the data comes from lib/scope.js.
// Shown on the booking confirmation, the order screen, Pesanan and pinned above the chat.
import { jobById } from "../data/catalog.js";
import { PARTS } from "../lib/scope.js";
import { FEES, ORDER } from "../lib/config.js";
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

// One C money row (ul.lines > li): label left, value right.
export const line = (k, v, cls = "") => `<li${cls ? ` class="${cls}"` : ""}><span>${k}</span><span>${v}</span></li>`;

// Transport (D-07) as its own line, labelled provisional. li: the C row (ul.lines).
export const transportRow = (amount, rule, { li = false } = {}) => {
  if (!rule) return "";
  const detail = esc(rule.km == null ? t("tr.unknownKm") : tf("tr.detail", { km: fmtKm(rule.km), perDay: rupiah(rule.perDay), persons: rule.persons, days: rule.days }));
  if (li) return line(`${t("tr.line")} <span class="ctag">${t("tr.provisional")}</span><span class="meta d-block">${detail}</span>`, `<span class="price" data-transport="${amount}">${rupiah(amount)}</span>`);
  return row(`${t("tr.line")} <span class="tag">${t("tr.provisional")}</span><span class="meta d-block">${detail}</span>`, `<span class="nowrap" data-transport="${amount}">${rupiah(amount)}</span>`);
};
const fmtKm = (km) => String(km).replace(".", ",");

const priceRows = (p) => `<dl class="rows">
${transportRow(p.transport || 0, p.transportRule)}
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
export const shortTask = (x) => {
  if (x?.k !== "main") return taskText(x);
  const job = jobById(x.v.job);
  return [t("gp.job." + x.v.job), job && x.v.size ? sizeText(job, x.v.size) : ""].filter(Boolean).join(" · ");
};

// The plain summary of the Scope (spec flow-simplification R2.1): what is
// done, what it costs, when it finishes. Deposit, team and start time are in
// the 11 parts and on the decision card where they are decided.
export const scopeLines = (s) => {
  const sch = s.schedule;
  return [
    [t("sum.what"), esc(shortTask(s.tasks[0]))],
    [t("sum.total"), `<strong class="price nowrap">${rupiah(s.price.total)}</strong>`],
    [t("sum.finish"), esc(`${formatDay(sch.end || sch.date)} · ${daysText(sch.days)}`)],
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

// ---- Direction C (mockup c-full scope.html) ----
// One task as a plain list line: AHSP items by their name and volume (the code
// and the word stay in the 11 parts, one tap deeper).
const workLine = (x) => (x.k === "ahsp" ? `${itemName(x.v.code)} · ${qty(x.v.volume)} ${unitName(x.v.unit)}` : taskText(x));

// "Sen, 23 Nov–Sel, 24 Nov · 08.00–16.00"
const whenText = (s) => {
  const sch = s.schedule;
  const d = s.dailySchedule;
  const days = sch.days > 1 && sch.end ? `${formatDay(sch.date)}–${formatDay(sch.end)}` : formatDay(sch.date);
  return `${days} · ${d ? `${formatTime(d.start)}–${formatTime(d.end)}` : formatTime(sch.start)}`;
};
// The risk-specific safety items when the job has any, else the basic PPE line.
const safetyText = (sf) => (sf.checklist.length > 2 ? sf.checklist.slice(2) : [sf.checklist[0]]).map((k) => t("scope.safety." + k)).join(" ");

// "Yang dikerjakan": the tasks, what is not included, schedule / materials /
// safety, then the 3-line summary (flow-simplification R2.1) with the full 11
// parts one tap deeper. rows: more ul.lines rows of the screen; extra: more
// detail inside the layer.
export const scopeWork = (s, { title = t("sc.work"), rows = "", note = "", extra = "" } = {}) => `<section class="surface sec" data-scope="${esc(s.header.orderId)}">
<h2>${title}</h2>
<ol class="tasks stack-8">${s.tasks.map((x) => `<li>${esc(workLine(x))}</li>`).join("")}</ol>
<p class="meta">${esc(tf("sc.notIncluded", { list: s.notIncluded.map((k) => t("scope.no." + k)).join("; ") }))}</p>
<ul class="lines">
${line(`<span class="meta">${t("scope.p.schedule")}</span>`, esc(whenText(s)))}
${line(`<span class="meta">${t("scope.p.materials")}</span>`, esc(t("sc.mat." + s.materials.buyer)))}
${s.safety ? line(`<span class="meta">${t("scope.p.safety")}</span>`, esc(safetyText(s.safety))) : ""}
${rows}
</ul>
${note}
<dl class="rows sum-lines">${scopeLines(s).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
${layer(t("layer.more"), extra + parts(s), { key: "scope" })}
</section>`;

// "Uang": the frozen deal's money rows (the numbers of lib/order.js; no new
// math), the held-money line and SIMULASI. b: the draft order or the order.
// The price basis (AHSP) and the deposit rule stay in part 6, one tap deeper.
export const moneySurface = (b, name, { after = "" } = {}) => {
  const d = b.deal;
  const days = b.days === 1 ? t("hp.day") : tf("hp.days", { n: b.days });
  const price = (n, attr = "") => `<span class="price"${attr}>${rupiah(n)}</span>`;
  return `<section class="surface sec" data-money-block>
<div class="hrow"><h2 class="grow">${t("sc.money")}</h2><span class="sim">${t("sim")}</span></div>
<ul class="lines">
${d.source === "rate" ? line(t("tp.rate"), `${price(b.rate)}${t("card.perDay")}`) : ""}
${line(esc(tf("book.subtotal", { days })), price(d.teamWage))}
${transportRow(d.transport, d.transportRule, { li: true })}
${d.price !== d.teamWage ? line(t("book.dealPrice"), price(d.price)) : ""}
${line(`${t("book.fee")}<span class="meta d-block">${esc(d.firstJob ? t("book.feeFirst") : tf("book.feeLine", { pct: FEES.platformPct, cap: rupiah(FEES.capRupiah) }))}</span>`, price(d.fee, ` data-book-fee="${d.fee}"`))}
${line(t("book.total"), price(d.buyerPrice, ` data-book-total="${d.buyerPrice}"`), "total")}
${d.materials.channel === "A" && d.materials.amount ? line(t("sc.matOutside"), `<span class="price">${esc(d.materials.range ? tf("gp.range", { low: rupiah(d.materials.range[0]), high: rupiah(d.materials.range[1]) }) : rupiah(d.materials.amount))}</span>`) : ""}
${line(t("scope.price.deposit"), price(d.deposit))}
</ul>
<p class="meta">${esc(tf("sc.held", { name, pct: ORDER.retentionPct, days: b.scope.warranty.days }))}</p>
<p class="meta">${t("sim.noMoney")}</p>
${after}
</section>`;
};

// The approval rows: who has agreed (tag with text, never colour alone).
export const agreeTag = (ok, wait = t("sc.notYet")) => (ok ? `<span class="ctag ok">${icon("check", { size: 16 })}${t("sc.agreed")}</span>` : `<span class="ctag warn">${wait}</span>`);
