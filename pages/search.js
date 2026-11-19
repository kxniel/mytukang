// Cari: search by words and by trade. Primary action: the search bar.
// (The full search, filter and sort screen comes in a later session.)
import { TUKANG } from "../data/tukang.js";
import { TRADES, tradeById } from "../data/trades.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { tukangCard } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { searchForm, mountSearch } from "./home.js";
import { entryCard, draftCard } from "../components/post-entry.js";
import { searchTukang, rankNearby, tradesOf } from "../lib/search.js";
import { esc } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.search";

// Searchable text in the current language: name, role, skills, cities, trades.
const textOf = (x) => [
  x.name, tr("role", x.role), ...x.skills.map((k) => tr("skill", k)),
  ...(x.areas || [x.city]).map((c) => tr("city", c)), ...tradesOf(x).map((tr0) => t("trade." + tr0.id)),
].join(" ");

const chip = (id, label, on) =>
  `<a class="chip${on ? " on" : ""}" href="#/search${id ? "?trade=" + id : ""}"${on ? ' aria-current="true"' : ""}>${on ? icon("check", { size: 16 }) : ""}${esc(label)}</a>`;

export const render = (route = { query: {} }) => {
  const q = route.query?.q || "";
  const trade = tradeById(route.query?.trade)?.id || "";
  const found = rankNearby(searchTukang(TUKANG, { query: q, trade }, textOf), DEMO_HOMEOWNER.city);
  const what = q ? `“${q}”` : trade ? t("trade." + trade) : "";
  // No words and no trade: start with the everyday problems (guided posting).
  const guide = q || trade ? "" : `<p class="lead">${t("gp.entry.ask")}</p>
${draftCard()}
${entryCard()}
<h2>${t("gp.entry.orSearch")}</h2>`;
  return `<h1>${t("search.title")}</h1>
${guide}
${searchForm(q)}
<nav class="chips-row" aria-label="${t("search.tradesLabel")}">
${chip("", t("search.all"), !trade)}${TRADES.map((x) => chip(x.id, t("trade." + x.id), x.id === trade)).join("")}
</nav>
${found.length
  ? `<p class="meta" role="status">${esc(tf("search.count", { n: found.length }))}</p>${found.map(tukangCard).join("")}`
  : `<div class="card empty">
${icon("search", { size: 32 })}
<h2>${esc(tf("search.emptyTitle", { what }))}</h2>
<p class="meta">${t("search.emptyText")}</p>
<a class="btn" href="#/search">${t("search.emptyCta")}</a>
</div>`}
<p class="note">${t("home.note")}</p>`;
};

export const mount = (root) => mountSearch(root);
