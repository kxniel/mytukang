import * as home from "../pages/home.js";
import * as search from "../pages/search.js";
import * as orders from "../pages/orders.js";
import * as chat from "../pages/chat.js";
import * as account from "../pages/account.js";
import * as settings from "../pages/settings.js";
import * as worker from "../pages/worker.js";
import * as book from "../pages/book.js";
import * as booking from "../pages/booking.js";
import * as escrow from "../pages/escrow.js";
import * as complete from "../pages/complete.js";
import * as review from "../pages/review.js";
import * as post from "../pages/post.js";
import * as posted from "../pages/posted.js";
import * as redirect from "../pages/redirect.js";
import * as powerOut from "../pages/power-out.js";
import * as requests from "../pages/requests.js";
import * as login from "../pages/login.js";
import * as leaderboard from "../pages/leaderboard.js";
import * as earnings from "../pages/earnings.js";
import { bottomNav } from "../components/bottom-nav.js";
import { header } from "../components/header.js";
import { explainLayers } from "../components/summary-card.js";
import { t, setLang, getLang, applyLang } from "./i18n.js";
import { applyTheme, isHalloween } from "./theme.js";
import { isLoggedIn } from "./auth.js";
import { activeBookingCount } from "./booking.js";
import { sweepOrders } from "./order.js";
import { unreadCount } from "./chat.js";
import { getPosts } from "./posting.js";
import { getRole } from "./store.js";
import { getProfileTukang } from "./profile.js";
import { DEMO_HOMEOWNER } from "../data/account.js";

// Route name -> page module and the bottom-nav tab it belongs to.
// Akun and Settings belong to no tab: they open from the header avatar.
const ROUTES = {
  home: [home, "home"],
  search: [search, "search"],
  requests: [requests, "requests"],
  orders: [orders, "orders"],
  chat: [chat, "chat"],
  account: [account, null],
  settings: [settings, null],
  worker: [worker, "home"],
  book: [book, "home"],
  booking: [booking, "orders"],
  escrow: [escrow, "orders"],
  complete: [complete, "orders"],
  review: [review, "orders"],
  post: [post, "search"],
  posted: [posted, "orders"],
  redirect: [redirect, "search"],
  "power-out": [powerOut, "search"],
  // From the Akun drawer (design.md "Navigation"): no tab of their own.
  leaderboard: [leaderboard, null],
  earnings: [earnings, null],
};
// Old links keep working.
const ALIASES = { profile: "account" };
const DEFAULT = "home";

// "#/worker/t03?from=search" -> { name: "worker", id: "t03", query: { from: "search" } }
export const parseHash = (hash = location.hash) => {
  const raw = String(hash || "").replace(/^#\/?/, "");
  const [path, qs = ""] = raw.split("?");
  const [first = "", id = ""] = path.split("/");
  const name = ALIASES[first] || first;
  const query = {};
  for (const part of qs.split("&").filter(Boolean)) {
    const [k, v = ""] = part.split("=");
    try {
      query[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " "));
    } catch {
      /* ignore a malformed pair */
    }
  }
  return { name: name in ROUTES ? name : DEFAULT, id: decodeURIComponent(id || ""), query };
};

export const currentRoute = () => parseHash().name;

// Who reads the chat in a role: the homeowner is "owner" in a thread.
export const readerOf = (role) => (role === "tukang" ? "tukang" : "owner");

// Nav badges of the ACTIVE role only (spec role-clarity A3): the storage is
// role-scoped, so every count below reads that role's items. Pesanan = open
// orders (+ published jobs for the homeowner); Chat = unread messages from the
// other party in this role's threads (spec booking-chat F4).
export const navBadges = (role = getRole()) => ({
  orders: activeBookingCount() + (role === "homeowner" ? getPosts().length : 0),
  chat: unreadCount(readerOf(role)),
});

export const render = (keepScroll = false) => {
  applyTheme();
  applyLang();
  const route = parseHash();
  // No session: every hash shows the login gate and the bottom nav is hidden.
  const gated = !isLoggedIn();
  // Order deadlines (spec booking-chat C6, D3): auto-cancel / expire before showing anything.
  if (!gated) sweepOrders();
  const [page, tab] = gated ? [login, null] : ROUTES[route.name];
  const main = document.getElementById("main");
  // Technical terms get their one-line plain explanation in the detail layer
  // where they first appear (spec role-clarity C2).
  main.innerHTML = explainLayers(gated ? page.render() : page.render(route), { screen: Boolean(page.detailScreen) });
  const cta = typeof page.hasCta === "function" ? page.hasCta(route) : page.hasCta;
  main.className = cta ? "has-cta" : "";
  if (page.mount) page.mount(main, () => render(true), route);
  const role = getRole();
  const name = role === "tukang" ? getProfileTukang().name : DEMO_HOMEOWNER.name;
  document.getElementById("top").innerHTML = header({ gated, name, current: !gated && !tab });
  const nav = document.getElementById("nav");
  const badges = gated ? {} : navBadges(role);
  nav.innerHTML = gated ? "" : bottomNav(tab, { role, badges, halloween: isHalloween() });
  nav.hidden = gated;
  nav.setAttribute("aria-label", t("nav.label"));
  document.title = `${t(page.titleKey)} · ${t("app.name")}`;
  if (!keepScroll) window.scrollTo(0, 0);
};

export const start = () => {
  // One listener on the header: its buttons are re-created on every render.
  document.getElementById("top").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn || btn.dataset.action !== "lang") return;
    setLang(getLang() === "id" ? "en" : "id");
    render(true);
  });
  window.addEventListener("hashchange", () => render());
  render();
};
