// Cari Tukang (spec .kiro/specs/find-tukang/ H1): at most 5 tukang for a
// direct booking, ranked by the E-11 score (lib/matching/), for the chosen
// trade (or every trade) and date at the homeowner's home. The typed words
// narrow the list before the filter. Primary action: the search bar.
import { TUKANG } from "../data/tukang.js";
import { TRADES, tradeById } from "../data/trades.js";
import { HOLIDAYS } from "../data/holidays.js";
import { icon } from "../components/icons.js";
import { cat } from "../components/halloween.js";
import { matchList } from "../components/match-card.js";
import { searchForm, mountSearch } from "./home.js";
import { entryCard, draftCard } from "../components/post-entry.js";
import { searchTukang, tradesOf } from "../lib/search.js";
import { matchCtx } from "../lib/interest.js";
import { rankFor, searchJob, addDays, HOLIDAY_SET, holidayRates, jobDays } from "../lib/matching/index.js";
import { PLACES } from "../data/places.js";
import { esc, formatDay, rupiah } from "../lib/format.js";
import { MATCHING } from "../lib/config.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.search";

// Number of date chips (tomorrow first).
const DATE_CHIPS = 7;

// Searchable text in the current language: name, role, skills, cities, kecamatan, trades.
const textOf = (x) => [
  x.name, tr("role", x.role), ...x.skills.map((k) => tr("skill", k)),
  ...(x.areas || [x.city]).map((c) => tr("city", c)), PLACES[x.base]?.district || "",
  ...tradesOf(x).map((tr0) => t("trade." + tr0.id)),
].join(" ");

const isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

const href = ({ q = "", trade = "", date = "" }) => {
  const qs = [q && "q=" + encodeURIComponent(q), trade && "trade=" + trade, date && "date=" + date].filter(Boolean).join("&");
  return "#/search" + (qs ? "?" + qs : "");
};

const chip = (to, label, on) =>
  `<a class="chip${on ? " on" : ""}" href="${esc(href(to))}"${on ? ' aria-current="true"' : ""}>${on ? icon("check", { size: 16 }) : ""}${esc(label)}</a>`;

// Holiday notice (E1-E3): both provisional rates, separately, for that day only.
export const holidayNotice = (days, rate = null) => {
  const dates = days.filter((d) => HOLIDAY_SET.has(d));
  if (!dates.length) return "";
  const names = dates.map((d) => `${formatDay(d)} (${tr("holiday", HOLIDAYS.find((h) => h.date === d).key)})`).join(", ");
  const x = rate ? holidayRates(rate, days, HOLIDAY_SET) : null;
  const amount = (pct, v) => (x ? `${rupiah(v)}${t("card.perDay")}` : tf("match.hol.plus", { pct }));
  return `<section class="card hol-card" role="note">
<h2>${icon("calendar", { size: 24 })}${t("match.hol.title")}</h2>
<p>${esc(tf("match.hol.text", { dates: names }))}</p>
<dl class="rows">
<div><dt>${esc(tf("match.hol.holiday", { pct: MATCHING.holidayPct }))}</dt><dd class="nowrap">${esc(amount(MATCHING.holidayPct, x?.holiday.rate))}</dd></div>
<div><dt>${esc(tf("match.hol.emergency", { pct: MATCHING.emergencyPct }))}</dt><dd class="nowrap">${esc(amount(MATCHING.emergencyPct, x?.emergency.rate))}</dd></div>
</dl>
<p class="meta">${t("match.hol.only")}</p>
<p class="meta with-ic">${icon("info", { size: 16 })}${t("match.hol.decline")}</p>
</section>`;
};

export const countHead = (key, n) => `<div class="wk-head-row" role="status"><span class="tag">${icon("users", { size: 16 })}${esc(tf(key, { n }))}</span><span class="meta">${esc(tf("match.max", { n: MATCHING.maxList }))}</span></div>`;

export const render = (route = { query: {} }, now = Date.now()) => {
  const q = route.query?.q || "";
  const trade = tradeById(route.query?.trade)?.id || "";
  const ctx = matchCtx(now);
  const first = addDays(ctx.today, 1);
  const date = isIso(route.query?.date) && route.query.date >= first && route.query.date <= addDays(ctx.today, 60) ? route.query.date : first;
  const r = rankFor(searchTukang(TUKANG, { query: q, trade }, textOf), searchJob(trade, date), ctx);
  const what = q ? `“${q}”` : trade ? t("trade." + trade) : "";
  // No words and no trade: start with the everyday problems (guided posting).
  const guide = q || trade ? "" : `<p class="lead">${t("gp.entry.ask")}</p>
${draftCard()}
${entryCard()}
<h2>${t("gp.entry.orSearch")}</h2>`;
  const dates = Array.from({ length: DATE_CHIPS }, (_, i) => addDays(first, i));
  return `<div class="title-cat"><h1>${t("search.title")} <span class="tag sim">${t("sim")}</span></h1>${cat(52, { cls: "hw-cat-title" })}</div>
${guide}
${searchForm(q)}
<nav class="chips-row" aria-label="${t("search.tradesLabel")}">
${chip({ q, date }, t("search.all"), !trade)}${TRADES.map((x) => chip({ q, trade: x.id, date }, t("trade." + x.id), x.id === trade)).join("")}
</nav>
<nav class="chips-scroll" aria-label="${t("match.dateLabel")}">
${dates.map((d, i) => chip({ q, trade, date: d }, i === 0 ? t("match.tomorrow") : formatDay(d), d === date)).join("")}
</nav>
${holidayNotice(jobDays(date, 1))}
${r.list.length
  ? `${countHead("match.count", r.passed)}
${matchList(r.list, (x) => `#/book/${x.id}?date=${date}`)}`
  : `<div class="card empty">
${icon("search", { size: 32 })}
<h2>${esc(what ? tf("search.emptyTitle", { what }) : t("match.emptyTitle"))}</h2>
<p class="meta">${t(what ? "search.emptyText" : "match.emptyText")}</p>
<a class="btn" href="#/search">${t("search.emptyCta")}</a>
</div>`}
<p class="note">${t("match.note")}</p>`;
};

export const mount = (root) => mountSearch(root);
