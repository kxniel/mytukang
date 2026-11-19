// Beranda (hero screen). Primary action: the search bar (opens Cari, then the guided posting).
import { TUKANG } from "../data/tukang.js";
import { TRADES } from "../data/trades.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { tukangCard, avatar, ratingLine, priceBadge, availTag, initials } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { bat, moon } from "../components/halloween.js";
import { draftCard } from "../components/post-entry.js";
import { stateOf, availableNow, setOff, isOffSwitchOn } from "../lib/availability.js";
import { getRole } from "../lib/store.js";
import { getProfileTukang, statsFor } from "../lib/profile.js";
import { rankNearby, mainTrade } from "../lib/search.js";
import { esc, greetingKey, firstName } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.home";

const NEARBY = 5;

export const searchForm = (value = "") => `<form class="search" role="search" data-search>
<label class="sr-only" for="q">${t("search.label")}</label>
${icon("search", { size: 20 })}
<span class="search-field">
<input id="q" name="q" type="search" enterkeyhint="search" autocomplete="off" value="${esc(value)}" placeholder=" " aria-describedby="q-ph">
<span class="ph" id="q-ph">${t("search.placeholder")}</span>
</span>
</form>`;

// Home: tapping the bar opens Cari, which starts with the everyday problems.
const searchLink = () => `<a class="search" href="#/search" aria-label="${t("search.label")}">
${icon("search", { size: 20 })}
<span class="search-text">${t("search.placeholder")}</span>
</a>`;

export const tradeGrid = (active = "") => `<ul class="trades">${TRADES.map((tr0) => `<li>
<a href="#/search?trade=${tr0.id}"${tr0.id === active ? ' aria-current="true"' : ""}><span class="trade-ic">${icon(tr0.icon, { filled: false })}</span><span>${t("trade." + tr0.id)}</span></a>
</li>`).join("")}</ul>`;

const protection = () => `<div class="card protect">
${bat(40, { hanging: true, cls: "peek-bat" })}
<span class="protect-ic">${icon("shield-check")}</span>
<div class="body">
<h3>${t("home.protectTitle")} <span class="tag sim">${t("sim")}</span></h3>
<p class="meta">${t("home.protectText")}</p>
</div>
</div>`;

// "Tersedia Hari Ini": at most 8 tukang who are Available now (never Off or
// Working). Discovery only, not a ranking.
const TODAY_MAX = 8;
const availableToday = () => {
  const list = availableNow(rankNearby(TUKANG, DEMO_HOMEOWNER.city)).slice(0, TODAY_MAX);
  if (!list.length) return "";
  return `<div class="section-head"><h2>${t("avail.todayTitle")}</h2><span class="meta">${esc(tf("avail.todayCount", { n: list.length }))}</span></div>
<ul class="stories">${list.map((x) => {
    const trade = mainTrade(x);
    return `<li><a href="#/worker/${esc(x.id)}"><span class="story-ring"><span class="avatar" aria-hidden="true">${esc(initials(x.name))}</span></span>
<strong>${esc(firstName(x.name))}</strong><span class="meta">${trade ? esc(t("trade." + trade.id)) : esc(tr("role", x.role))}</span></a></li>`;
  }).join("")}</ul>`;
};

const customer = (hour) => {
  const nearby = rankNearby(TUKANG, DEMO_HOMEOWNER.city).slice(0, NEARBY);
  return `<section class="hello">
${moon(30)}
<h1>${esc(tf(greetingKey(hour), { name: firstName(DEMO_HOMEOWNER.name) }))}</h1>
<p class="lead">${t("home.ask")}</p>
</section>
${searchLink()}
${draftCard()}
${availableToday()}
<h2>${t("home.tradesTitle")}</h2>
${tradeGrid()}
${protection()}
<div class="section-head"><h2>${t("home.nearby")}</h2><a class="link" href="#/search">${t("home.seeAll")}</a></div>
<p class="meta">${esc(tf("home.nearbyIn", { city: tr("city", DEMO_HOMEOWNER.city) }))}</p>
${nearby.map(tukangCard).join("")}
<p class="note">${t("home.note")}</p>`;
};

// Tukang mode: my availability. Available and Working are automatic; only
// Libur is a switch, and only I can change it.
const statusCard = (x) => {
  const s = stateOf(x);
  const on = isOffSwitchOn(x.id);
  return `<section class="card status-card">
<h2>${t("avail.myTitle")}</h2>
<p class="tags">${availTag(s.state)}</p>
<p class="meta">${t("avail.explain." + s.state)}</p>
${s.offPending ? `<p class="meta with-ic" role="status">${icon("info", { size: 16 })}${t("avail.offPending")}</p>` : ""}
<div class="switch-row">
<label class="body" for="off-switch"><strong>${t("avail.offSwitch")}</strong><span class="meta">${t("avail.offSwitchText")}</span></label>
<input class="switch" id="off-switch" type="checkbox" role="switch" data-off="${esc(x.id)}"${on ? " checked" : ""}>
</div>
<p class="meta">${t("avail.autoNote")}</p>
</section>`;
};

// Tukang mode: a short summary of the tukang's own profile. The full worker
// dashboard comes in a later session.
const tukangView = (hour) => {
  const x = getProfileTukang();
  return `<section class="hello">
${moon(30)}
<h1>${esc(tf(greetingKey(hour), { name: firstName(x.name) }))}</h1>
<p class="lead">${t("home.tukangAsk")}</p>
</section>
<div class="card tukang">
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("role", x.role))} · ${esc(tr("city", x.city))}</p>
<div class="card-foot">${ratingLine(statsFor(x))}${priceBadge(x.dailyRate)}</div>
</div>
</div>
${statusCard(x)}
<p class="meta">${t("home.tukangNote")} <span class="tag sim">${t("sim")}</span></p>
<a class="btn block" href="#/account">${t("home.tukangCta")}</a>`;
};

export const render = (_route, hour = new Date().getHours()) =>
  getRole() === "tukang" ? tukangView(hour) : customer(hour);

export const mountSearch = (root) => {
  const form = root.querySelector("[data-search]");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = form.querySelector("input").value.trim();
    location.hash = "#/search" + (q ? "?q=" + encodeURIComponent(q) : "");
  });
};

export const mount = (root, rerender) => {
  mountSearch(root);
  const sw = root.querySelector("[data-off]");
  if (sw) sw.addEventListener("change", () => {
    setOff(sw.dataset.off, sw.checked);
    rerender();
  });
};
