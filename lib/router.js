import { bottomNav, isTabRoot, mountNav } from "../components/bottom-nav.js";
import { header, hoistBack } from "../components/header.js";
import { explainLayers } from "../components/summary-card.js";
import { t, setLang, getLang, applyLang, hasLang, ensureLang } from "./i18n.js";
import { applyTheme } from "./theme.js";
import { isLoggedIn, needsSide } from "./auth.js";
import { getRole, countSession } from "./store.js";

// Page modules load on demand (spec flow-simplification R6.2); the service
// worker precaches every one of them, so each route still opens offline.
const PAGES = {
  home: () => import("../pages/home.js"),
  search: () => import("../pages/search.js"),
  orders: () => import("../pages/orders.js"),
  chat: () => import("../pages/chat.js"),
  account: () => import("../pages/account.js"),
  settings: () => import("../pages/settings.js"),
  worker: () => import("../pages/worker.js"),
  book: () => import("../pages/book.js"),
  booking: () => import("../pages/booking.js"),
  escrow: () => import("../pages/escrow.js"),
  complete: () => import("../pages/complete.js"),
  review: () => import("../pages/review.js"),
  post: () => import("../pages/post.js"),
  posted: () => import("../pages/posted.js"),
  redirect: () => import("../pages/redirect.js"),
  "power-out": () => import("../pages/power-out.js"),
  partners: () => import("../pages/partners.js"),
  login: () => import("../pages/login.js"),
  leaderboard: () => import("../pages/leaderboard.js"),
  earnings: () => import("../pages/earnings.js"),
};
const mods = {};
const loadPage = (k) => (mods[k] ? Promise.resolve(mods[k]) : PAGES[k]().then((m) => (mods[k] = m)));
// Order deadlines and nav badges: only with a session (lib/session.js).
let S = null;
const loadSession = () => (S ? Promise.resolve(S) : import("./session.js").then((m) => (S = m)));

// Route name -> the bottom-nav tab it belongs to (the page module has the same name).
// Akun and Settings belong to no tab: they open from the header avatar.
const ROUTES = {
  home: "home",
  search: "search",
  orders: "orders",
  chat: "chat",
  account: null,
  settings: null,
  worker: "home",
  book: "home",
  booking: "orders",
  escrow: "orders",
  complete: "orders",
  review: "orders",
  post: "search",
  posted: "orders",
  redirect: "search",
  "power-out": "search",
  partners: "search",
  // From the Akun drawer (design.md "Navigation"): no tab of their own.
  leaderboard: null,
  earnings: null,
};
// Old links keep working. #/requests: the Permintaan tab is merged into the
// top of worker Beranda (owner decision K-13, 22 Nov 2026).
const ALIASES = { profile: "account", requests: "home" };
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
// Needs lib/session.js loaded (render and preload load it).
export const navBadges = (role = getRole()) => ({
  orders: S.activeBookingCount() + (role === "homeowner" ? S.getPosts().length : 0),
  // The Chat count follows Pengaturan > Notifikasi (K-15).
  chat: S.notifyOn("chat") ? S.unreadCount(readerOf(role)) : 0,
});

// Every page, the session module and both dictionaries (tests; warm cache).
export const preload = () => Promise.all([...Object.keys(PAGES).map(loadPage), loadSession(), ...["id", "en"].map(ensureLang)]);

// Synchronous when the page, the session module and the dictionary are
// loaded; otherwise it loads them and renders after (returns that promise).
export const render = (keepScroll = false) => {
  applyTheme();
  applyLang();
  const route = parseHash();
  // No session: every hash shows the login gate and the bottom nav is hidden.
  // No active side yet (first login, spec R7): the side choice comes first.
  const gated = !isLoggedIn() || needsSide();
  const key = gated ? "login" : route.name;
  if (!mods[key] || !hasLang() || (!gated && !S)) {
    return Promise.all([loadPage(key), ensureLang(), gated ? null : loadSession()]).then(() => render(keepScroll));
  }
  // Order deadlines (spec booking-chat C6, D3): auto-cancel / expire before showing anything.
  if (!gated) S.sweepOrders();
  const page = mods[key];
  const tab = gated ? null : ROUTES[route.name];
  const main = document.getElementById("main");
  // Technical terms get their one-line plain explanation on the screen where
  // they appear (spec role-clarity C2, flow-simplification R3).
  const role = getRole();
  const root = !gated && isTabRoot(route, role);
  // Pushed screens: the page's leading back link moves into the header (back + title + DEMO).
  const pushed = gated || root ? { html: gated ? page.render() : page.render(route), back: null } : hoistBack(page.render(route));
  main.innerHTML = explainLayers(pushed.html, { screen: Boolean(page.detailScreen) });
  const cta = typeof page.hasCta === "function" ? page.hasCta(route) : page.hasCta;
  // Direction C pages with a sticky .bar export hasBar (design §10.1).
  const bar = !gated && (typeof page.hasBar === "function" ? page.hasBar(route) : page.hasBar);
  // The welcome face (pages/login.js bare) is edge to edge with its own top row: no header.
  const bare = gated && typeof page.bare === "function" && page.bare();
  main.className = bare ? "bare" : bar ? "has-bar" : cta ? "has-cta" : "";
  if (page.mount) page.mount(main, () => render(true), route);
  const name = gated ? "" : role === "tukang" ? S.getProfileTukang()?.name || "" : S.DEMO_HOMEOWNER.name;
  const titleKey = typeof page.titleKey === "function" ? page.titleKey(route) : page.titleKey;
  const title = typeof page.title === "function" ? page.title(route) : t(titleKey);
  const top = document.getElementById("top");
  top.innerHTML = bare ? "" : header({ gated, name, current: !gated && !tab, back: pushed.back, title });
  top.hidden = bare;
  // Docked nav on tab roots only (feature map §4.1, spec R17).
  const nav = document.getElementById("nav");
  nav.innerHTML = root ? bottomNav(tab, { role, badges: navBadges(role) }) : "";
  nav.hidden = !root;
  mountNav(nav);
  document.body?.classList.toggle("no-nav", !root);
  renderDemo(gated, route, page);
  nav.setAttribute("aria-label", t("nav.label"));
  document.title = `${t(titleKey)} · ${t("app.name")}`;
  if (!keepScroll) window.scrollTo(0, 0);
};

// ---- Demo panel (spec R18): opened from the DEMO button, after login only ----
let demoOpen = false;
let opener = null;
const renderDemo = (gated, route, page) => {
  const box = document.getElementById("demo");
  if (!box) return;
  if (gated || !demoOpen) { box.hidden = true; box.innerHTML = ""; return; }
  import("../components/demo-panel.js").then((D) => {
    const extra = page.demo ? page.demo(route) : null;
    box.innerHTML = D.demoPanel(extra?.html || "");
    box.hidden = false;
    const close = () => { demoOpen = false; box.hidden = true; box.innerHTML = ""; (document.querySelector('[data-action="demo"]') || opener)?.focus(); };
    D.mountDemoPanel(box, () => render(true), close);
    extra?.mount?.(box, () => render(true));
    box.querySelector("#demo-title")?.focus();
  });
};
export const openDemo = () => { demoOpen = true; render(true); };

export const start = () => {
  countSession();
  // One listener on the header: its buttons are re-created on every render.
  document.getElementById("top").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (btn && btn.dataset.action === "demo") { opener = btn; openDemo(); return; }
    if (!btn || btn.dataset.action !== "lang") return;
    // Synchronous when the dictionary is already loaded (render waits otherwise).
    const next = setLang(getLang() === "id" ? "en" : "id");
    if (hasLang()) render(true);
    else next.then(() => render(true));
  });
  window.addEventListener("hashchange", () => render());
  render();
};
