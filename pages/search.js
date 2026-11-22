// Cari Tukang, Direction C (mockup c-full search.html; spec .kiro/specs/find-tukang/ H1):
// at most 5 tukang for a direct booking, ranked by the E-11 score (lib/matching/),
// for the chosen trade (or every trade) and date at the homeowner's home. The typed
// words narrow the list before the filter. Rumah owns the search field and
// "Posting Paket"; the field stays here only for typed words or when no trade is chosen.
import { TUKANG } from "../data/tukang.js";
import { TRADES, tradeById } from "../data/trades.js";
import { HOLIDAYS } from "../data/holidays.js";
import { icon } from "../components/icons.js";
import { emptyHouse } from "../components/house.js";
import { miniHouse } from "../components/mini-house.js";
import { workerCard, tradeWord, tradeTitle, medianOfTrade } from "../components/match-card.js";
import { searchForm, mountSearch } from "./home.js";
import { backLink } from "./worker.js";
import { searchTukang, tradesOf } from "../lib/search.js";
import { matchCtx } from "../lib/interest.js";
import { rankFor, searchJob, addDays, HOLIDAY_SET, holidayRates, jobDays } from "../lib/matching/index.js";
import { PLACES } from "../data/places.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { esc, formatDay, rupiah } from "../lib/format.js";
import { MATCHING } from "../lib/config.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "search.title";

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

// C chip: trade chips mark the current one (aria-current), date chips the chosen date (aria-pressed).
const chip = (to, label, on, attr = "aria-current") =>
  `<a class="cchip" href="${esc(href(to))}"${on ? ` ${attr}="true"` : ""}>${esc(label)}</a>`;

// Holiday notice (E1-E3): both provisional rates, separately, for that day only.
export const holidayNotice = (days, rate = null) => {
  const dates = days.filter((d) => HOLIDAY_SET.has(d));
  if (!dates.length) return "";
  const names = dates.map((d) => `${formatDay(d)} (${tr("holiday", HOLIDAYS.find((h) => h.date === d).key)})`).join(", ");
  const x = rate ? holidayRates(rate, days, HOLIDAY_SET) : null;
  const amount = (pct, v) => (x ? `${rupiah(v)}${t("card.perDay")}` : tf("match.hol.plus", { pct }));
  return `<section class="surface sec" role="note" data-holiday>
<div class="hrow">${icon("calendar", { size: 24 })}<h2 class="grow">${t("match.hol.title")}</h2></div>
<p>${esc(tf("match.hol.text", { dates: names }))}</p>
<ul class="lines">
<li><span>${esc(tf("match.hol.holiday", { pct: MATCHING.holidayPct }))}</span><span class="nowrap">${esc(amount(MATCHING.holidayPct, x?.holiday.rate))}</span></li>
<li><span>${esc(tf("match.hol.emergency", { pct: MATCHING.emergencyPct }))}</span><span class="nowrap">${esc(amount(MATCHING.emergencyPct, x?.emergency.rate))}</span></li>
</ul>
<p class="meta">${t("match.hol.only")}</p>
<p class="meta">${t("match.hol.decline")}</p>
</section>`;
};

// Job page (pages/posted.js): the count line over its match list (the C count line of Cari).
export const countHead = (key, n) => `<p class="meta sec" role="status" data-count>${esc(tf(key, { n }))} · ${esc(tf("match.max", { n: MATCHING.maxList }))}</p>`;

export const render = (route = { query: {} }, now = Date.now()) => {
  const q = route.query?.q || "";
  const tradeObj = tradeById(route.query?.trade);
  const trade = tradeObj?.id || "";
  const ctx = matchCtx(now);
  const first = addDays(ctx.today, 1);
  const date = isIso(route.query?.date) && route.query.date >= first && route.query.date <= addDays(ctx.today, 60) ? route.query.date : first;
  const r = rankFor(searchTukang(TUKANG, { query: q, trade }, textOf), searchJob(trade, date), ctx);
  const day = formatDay(date);
  const what = q ? `“${q}”` : trade ? tradeWord(trade) : "";
  const dates = Array.from({ length: DATE_CHIPS }, (_, i) => addDays(first, i));
  const near = PLACES[DEMO_HOMEOWNER.place]?.district;
  const meta = near ? tf("search.near", { place: near }) : "";
  const median = medianOfTrade(tradeObj);
  const head = `<div class="hrow">${miniHouse(trade, true)}<div class="grow"><h1>${esc(trade ? tradeTitle(trade) : t("search.title"))}</h1>${meta ? `<p class="meta">${esc(meta)}</p>` : ""}</div></div>`;
  // No trade chosen (or typed words): the field and the trade chips stay so the user can pick one.
  const pick = q || !trade ? `<div class="sec">${searchForm(q)}</div>` : "";
  const trades = !trade ? `<nav class="chips-row sec" aria-label="${t("search.tradesLabel")}">
${chip({ q, date }, t("search.all"), !trade)}${TRADES.map((x) => chip({ q, trade: x.id, date }, t("trade." + x.id), x.id === trade)).join("")}
</nav>` : "";
  const list = r.list.length
    ? `<p class="meta sec" role="status" data-count>${esc(tf(trade ? "search.count" : "search.countAll", { n: r.passed, trade: tradeWord(trade), day, max: MATCHING.maxList }))}</p>
${median ? `<p class="small" data-median>${esc(tf("search.median", { n: median.n, trade: tradeWord(trade), median: rupiah(median.mid) }))}</p>` : ""}
<div class="stack-12">
${r.list.map((x) => workerCard(x, `#/worker/${x.tukang.id}?date=${date}`)).join("\n")}
</div>
<section class="surface sec">
<h2>${t("search.notYet")}</h2>
<p class="meta">${t("search.notYetText")}</p>
<a class="btn tonal block sm" href="#/post">${t("home.hero.cta")}</a>
</section>`
    : `${emptyHouse()}
<section class="surface sec" role="status" data-empty>
<h2>${esc(what ? tf("search.emptyTitle", { what, day }) : tf("match.emptyTitle", { day }))}</h2>
<p class="meta">${t(q ? "search.emptyText" : "match.emptyText")}</p>
${q ? `<a class="link" href="#/search">${t("search.emptyCta")}</a>` : ""}
<a class="btn block" href="#/post">${t("home.hero.cta")}</a>
</section>`;
  return `${backLink("#/home", "search.back")}
${head}
${pick}
${trades}
<div class="sec">
<p class="label">${t("search.start")}</p>
<nav class="scroller" aria-label="${t("match.dateLabel")}">
${dates.map((d, i) => chip({ q, trade, date: d }, i === 0 ? t("match.tomorrow") : formatDay(d), d === date, "aria-pressed")).join("")}
</nav>
</div>
${holidayNotice(jobDays(date, 1))}
${list}
<p class="foot">${t("search.foot")}</p>`;
};

export const mount = (root) => mountSearch(root);
