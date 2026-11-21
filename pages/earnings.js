// Penghasilan (design.md screen 24, mockup "11 · Penghasilan", refs 09 / 10;
// spec leaderboard-escrow D1-D6). Tukang mode only. The month total on the
// violet hero, ‹ month › + "Hari ini", a Monday-first calendar (violet =
// income day, grey = no job, red = penalty day only), a bottom sheet per job
// day, then the paid jobs with real penalties as the only deductions and the
// Total row. No platform deduction exists (tukang fee 0%). One list feeds
// tiles, rows and totals (lib/earnings.js).
import { getRole } from "../lib/store.js";
import { getProfileTukang } from "../lib/profile.js";
import { earningsInput, monthAt } from "../lib/standing.js";
import { monthView } from "../lib/earnings.js";
import { icon } from "../components/icons.js";
import { mountSheets } from "../components/sheet.js";
import { esc, rupiah } from "../lib/format.js";
import { t, tf, tr, getLang } from "../lib/i18n.js";

export const titleKey = "earn.title";

const MIN_OFFSET = -12;
const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const offsetOf = (route) => {
  const n = Number(route.query?.m);
  return Number.isInteger(n) && n <= 0 && n >= MIN_OFFSET ? n : 0;
};

const monthName = (year, month) => `${t("cal.m" + month)} ${year}`;
const dayMonth = (iso) => {
  const [, m, d] = iso.split("-").map(Number);
  return tf("earn.dayMonth", { d, m: t("cal.s" + m) });
};

// 300000 -> "300rb" / "300k" (rounded to whole thousands; exact in the label).
const shortRp = (n) => `${Math.round(n / 1000)}${getLang() === "en" ? "k" : "rb"}`;

const titleOf = (title) => (title?.key ? t(title.key) : title?.skill ? tr("skill", title.skill) : "");

const rangeOf = (days) => {
  const a = days[0];
  const b = days[days.length - 1];
  return a === b ? dayMonth(a) : tf("earn.range", { from: dayMonth(a), to: dayMonth(b) });
};

const dayLabel = (d) => {
  const base = dayMonth(d.iso);
  if (d.type === "none") return tf("earn.aria.none", { day: base });
  if (d.type === "penalty") return tf("earn.aria.penalty", { day: base, net: rupiah(d.net), penalty: rupiah(d.penalty) });
  return tf("earn.aria.income", { day: base, amount: rupiah(d.income) });
};

const tile = (d) => {
  const today = d.today ? " today" : "";
  if (d.type === "none") return `<div class="d none${today}" role="gridcell" aria-label="${esc(dayLabel(d))}"${d.today ? ' aria-current="date"' : ""}><span>${d.d}</span></div>`;
  const inner = d.type === "penalty"
    ? `<span>${d.d}</span>${icon("triangle-alert", { size: 16 })}`
    : `<span>${d.d}</span><small>${esc(shortRp(d.income))}</small>`;
  return `<div class="d-cell" role="gridcell"><button type="button" class="d ${d.type === "penalty" ? "pen" : "paid"}${today}" data-open-sheet="day-${d.iso}" data-day-type="${d.type}" aria-label="${esc(dayLabel(d))}"${d.today ? ' aria-current="date"' : ""}>${inner}</button></div>`;
};

const calendar = (v) => {
  const head = [1, 2, 3, 4, 5, 6, 0].map((w) => `<span class="wd" role="columnheader">${t("cal.wd" + w)}</span>`).join("");
  const pads = Array.from({ length: v.first }, () => '<span class="d pad" aria-hidden="true"></span>').join("");
  return `<div class="cal" role="grid" aria-label="${esc(monthName(v.year, v.month))}">${head}${pads}${v.days.map(tile).join("")}</div>
<ul class="cal-legend">
<li><span class="sw paid" aria-hidden="true"></span>${t("earn.legend.income")}</li>
<li><span class="sw none" aria-hidden="true"></span>${t("earn.legend.none")}</li>
<li><span class="sw pen" aria-hidden="true">${icon("triangle-alert", { size: 12 })}</span>${t("earn.legend.penalty")}</li>
</ul>`;
};

const penaltyText = (p) => tf("earn.pen.line", { why: t("earn.pen." + p.kind) });

const jobList = (v) => {
  if (!v.jobs.length) return `<p class="meta">${t("earn.none")}</p>`;
  return v.jobs.map((j) => `<div class="jobrow" data-job="${esc(j.id)}">
<span class="ic-box" aria-hidden="true">${icon(j.icon || "hammer", { size: 20 })}</span>
<div class="grow"><p class="jr-title">${esc(titleOf(j.title))}</p><p class="meta">${esc(rangeOf(j.days))} · ${esc(tf(j.days.length > 1 ? "earn.days" : "earn.day", { n: j.days.length }))}</p></div>
<p class="price nowrap">${rupiah(j.gross)}</p>
</div>${j.penalties.map((p) => `<div class="jobrow ded" data-deduction="penalty">
<span class="ic-box pen" aria-hidden="true">${icon("triangle-alert", { size: 20 })}</span>
<div class="grow"><p class="jr-title">${esc(penaltyText(p))}</p><p class="meta">${esc(dayMonth(p.day))} · ${esc(titleOf(j.title))}</p></div>
<p class="price nowrap">-${rupiah(p.amount)}</p>
</div>`).join("")}`).join("");
};

const daySheet = (d) => `<div class="sheet-wrap" id="day-${d.iso}" hidden>
<div class="sheet-scrim" data-close-sheet></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="day-${d.iso}-title">
<h2 id="day-${d.iso}-title">${esc(dayMonth(d.iso))}</h2>
<p class="tags"><span class="tag ${d.type === "penalty" ? "pen" : ""}">${t("earn.legend." + (d.type === "penalty" ? "penalty" : "income"))}</span></p>
<dl class="rows">
${d.entries.map((e) => `<div><dt>${esc(titleOf(e.title))}</dt><dd class="nowrap">${rupiah(e.amount)}</dd></div>`).join("")}
${d.penalties.map((p) => `<div class="ded"><dt>${esc(penaltyText(p))}<span class="meta d-block">${esc(tf("earn.pen.base", { pct: t("earn.pct." + p.kind) }))}</span></dt><dd class="nowrap">-${rupiah(p.amount)}</dd></div>`).join("")}
<div class="total"><dt><strong>${t("earn.dayNet")}</strong></dt><dd><strong class="price nowrap">${rupiah(d.net)}</strong></dd></div>
</dl>
<button type="button" class="btn block outline" data-close-sheet>${t("common.close")}</button>
</div>
</div>`;

const notTukang = () => `<h1>${t("earn.title")}</h1>
<section class="card empty">${icon("wallet", { size: 32 })}
<h2>${t("earn.onlyTukang")}</h2><p class="meta">${t("earn.onlyTukangText")}</p>
<a class="btn" href="#/account">${t("earn.toAccount")}</a></section>`;

export const render = (route = {}) => {
  if (getRole() !== "tukang") return notTukang();
  const x = getProfileTukang();
  const now = Date.now();
  const off = offsetOf(route);
  const { year, month } = monthAt(now, off);
  const v = monthView({ ...earningsInput(x, now), year, month });
  const name = monthName(year, month);
  const prev = off > MIN_OFFSET ? `<a class="ibtn tone" href="#/earnings?m=${off - 1}" aria-label="${esc(t("earn.prev"))}">${icon("chevron-left")}</a>` : `<span class="ibtn off" aria-hidden="true">${icon("chevron-left")}</span>`;
  const next = off < 0 ? `<a class="ibtn tone" href="#/earnings?m=${off + 1}" aria-label="${esc(t("earn.next"))}">${icon("chevron-right")}</a>` : `<span class="ibtn off" aria-hidden="true">${icon("chevron-right")}</span>`;
  return `<h1>${t("earn.title")} ${sim()}</h1>
<p class="meta">${esc(tf("earn.who", { name: x.name }))}</p>
<section class="earn-hero" data-earn-total="${v.total}">
<p class="lbl">${esc(tf("earn.totalOf", { month: name }))}</p>
<p class="big">${rupiah(v.total)}</p>
<div class="pills"><span>${esc(tf("earn.daysWorked", { n: v.daysWorked }))}</span><span>${esc(tf(v.jobCount === 1 ? "earn.job1" : "earn.jobs", { n: v.jobCount }))}</span></div>
</section>
<section class="card cal-card">
<div class="monthbar">${prev}<h2>${esc(name)}</h2>${next}
<a class="chip${off === 0 ? " on" : ""}" href="#/earnings"${off === 0 ? ' aria-current="page"' : ""}>${t("earn.today")}</a></div>
${calendar(v)}
</section>
<section class="card">
<div class="sect-h"><h2>${t("earn.paidJobs")}</h2><span class="meta">${v.jobCount}</span></div>
${jobList(v)}
${v.deductions ? `<div class="sumrow sub"><span>${t("earn.deductions")}</span><span class="price nowrap">-${rupiah(v.deductions)}</span></div>` : ""}
<div class="sumrow"><span class="t2">${esc(tf("earn.totalMonth", { month: t("cal.m" + month) }))}</span><span class="price nowrap">${rupiah(v.total)}</span></div>
</section>
${v.days.filter((d) => d.type !== "none").map(daySheet).join("")}`;
};

export const mount = (root) => mountSheets(root, () => {});
