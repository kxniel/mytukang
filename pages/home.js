// Rumah (owner) and Beranda (worker). Owner: the house menu (Direction C).
import { TUKANG } from "../data/tukang.js";
import { TRADES, tradeById } from "../data/trades.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { tukangCard, avatar, ratingLine, priceBadge, availTag, initials } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { tradeIcon } from "../components/trade-icon.js";
import { house, mountHouse, HOUSE_PINS, tradeName } from "../components/house.js";
import { showArrival } from "../lib/sides.js";
import { switchSide, sideActive, guardSheet, mountSwitch, onGuardConfirm } from "../components/side-switch.js";
import { mountSheets } from "../components/sheet.js";
import { feedSection, mountFeed } from "./requests.js";
import { draftCard } from "../components/post-entry.js";
import { stateOf, availableNow, setOff, isOffSwitchOn } from "../lib/availability.js";
import { getRole } from "../lib/store.js";
import { getProfileTukang, statsFor } from "../lib/profile.js";
import { rankNearby, mainTrade } from "../lib/search.js";
import { esc, greetingKey, firstName } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "nav.home";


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
<span class="search-go" aria-hidden="true">${icon("chevron-right", { size: 20 })}</span>
</a>`;

export const tradeGrid = (active = "") => `<ul class="trades">${TRADES.map((tr0) => `<li>
<a href="#/search?trade=${tr0.id}"${tr0.id === active ? ' aria-current="true"' : ""}><span class="trade-ic">${tradeIcon(tr0.file, 32)}</span><span>${t("trade." + tr0.id)}</span></a>
</li>`).join("")}</ul>`;

// Rumah, Direction C (mockup c-full home.html; feature map §4.2): greeting
// and the house's address, the search field, the draft card (only with a
// draft), the house menu with the plain list under it (same 6 trades, same
// targets), "Posting Paket" (Renovasi starts there, never from the house),
// the power-out entry, the availability row, the arrival line after a side
// switch, and the legal footnote. Search has no tab of its own.
const tradeHref = (id) => `#/search?trade=${id}`;
const tradeList = () => `<ul class="tr-list" aria-label="${t("house.listLabel")}">${HOUSE_PINS.map(([id]) => {
  const x = tradeById(id);
  return `<li><a class="tr" href="${tradeHref(id)}" aria-label="${tradeName(id)}" data-tr="${id}"><span class="tr-ic" aria-hidden="true">${tradeIcon(x.file, 24)}</span><span><b>${t("trade." + id)}</b><small>${t("house.hint." + id)}</small></span></a></li>`;
}).join("")}</ul>`;

// The arrival line's switch goes through the same guard as Akun (design §10.5).
export const arrivalLine = (side) => {
  if (!showArrival(side)) return "";
  const to = side === "tukang" ? "homeowner" : "tukang";
  return `<p class="arrival" data-arrival="${side}">${t("arrival." + side)} <button type="button" data-switch-side="${to}">${t("arrival.switch." + side)}</button></p>${sideActive(to) ? "" : guardSheet(to)}`;
};

const customer = (hour) => {
  const free = availableNow(rankNearby(TUKANG, DEMO_HOMEOWNER.city)).length;
  return `<h1 class="rumah-hello">${esc(tf(greetingKey(hour), { name: firstName(DEMO_HOMEOWNER.name) }))}</h1>
<p class="lead">${esc(tf("home.where", { district: DEMO_HOMEOWNER.district, city: tr("city", DEMO_HOMEOWNER.city) }))}</p>
${arrivalLine("homeowner")}
<a class="rumah-field" href="#/search" role="search" aria-label="${t("search.label")}">${icon("search", { size: 22 })}<span>${t("home.searchPh")}</span></a>
${draftCard()}
<section class="sec" aria-labelledby="hq">
<h2 id="hq">${t("home.houseTitle")}</h2>
<p class="meta">${t("home.houseLead")}</p>
${house(tradeHref)}
${tradeList()}
</section>
<a class="btn block" href="#/post" data-posting>${icon("plus", { size: 20 })}${t("home.hero.cta")}</a>
<a class="row-link" href="#/power-out" data-power-out><span class="mh" aria-hidden="true">${icon("zap", { size: 24 })}</span><span class="t"><strong>${t("home.powerOut")}</strong><span class="meta">${t("home.powerOutText")}</span></span><span class="link">${t("home.see")}</span></a>
${free ? `<a class="row-link" href="#/search" data-avail-row><span class="mh" aria-hidden="true">${icon("users", { size: 24 })}</span><span class="t"><strong>${esc(tf("home.availRow", { n: free }))}</strong><span class="meta">${t("home.availRowText")}</span></span><span class="link">${t("home.see")}</span></a>` : ""}
<p class="foot">${t("home.note")}</p>`;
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
<h1>${esc(tf(greetingKey(hour), { name: firstName(x.name) }))}</h1>
<p class="lead">${t("home.tukangAsk")}</p>
</section>
${arrivalLine("tukang")}
<div class="card tukang">
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("role", x.role))} · ${esc(tr("city", x.city))}</p>
<div class="card-foot">${ratingLine(statsFor(x))}${priceBadge(x.dailyRate)}</div>
</div>
</div>
${statusCard(x)}
${feedSection()}`;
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

// The arrival line's switch: the same guarded switch as Akun (components/side-switch.js).
export { switchSide };

export const mount = (root, rerender) => {
  mountSearch(root);
  mountHouse(root);
  if (getRole() === "tukang") mountFeed(root, rerender);
  mountSwitch(root, rerender);
  mountSheets(root, onGuardConfirm);
  const sw = root.querySelector("[data-off]");
  if (sw) sw.addEventListener("change", () => {
    setOff(sw.dataset.off, sw.checked);
    rerender();
  });
};
