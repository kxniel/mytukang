import * as home from "../pages/home.js";
import * as search from "../pages/search.js";
import * as orders from "../pages/orders.js";
import * as chat from "../pages/chat.js";
import * as account from "../pages/account.js";
import * as settings from "../pages/settings.js";
import * as worker from "../pages/worker.js";
import * as book from "../pages/book.js";
import * as booking from "../pages/booking.js";
import * as post from "../pages/post.js";
import * as posted from "../pages/posted.js";
import * as login from "../pages/login.js";
import { bottomNav } from "../components/bottom-nav.js";
import { header } from "../components/header.js";
import { t, setLang, getLang, applyLang } from "./i18n.js";
import { applyTheme } from "./theme.js";
import { isLoggedIn } from "./auth.js";
import { activeBookingCount } from "./booking.js";

// Route name -> page module and the bottom-nav tab it belongs to.
const ROUTES = {
  home: [home, "home"],
  search: [search, "search"],
  orders: [orders, "orders"],
  chat: [chat, "chat"],
  account: [account, "account"],
  settings: [settings, "account"],
  worker: [worker, "home"],
  book: [book, "home"],
  booking: [booking, "orders"],
  post: [post, "search"],
  posted: [posted, "search"],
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

export const render = (keepScroll = false) => {
  applyTheme();
  applyLang();
  const route = parseHash();
  // No session: every hash shows the login gate and the bottom nav is hidden.
  const gated = !isLoggedIn();
  const [page, tab] = gated ? [login, null] : ROUTES[route.name];
  const main = document.getElementById("main");
  main.innerHTML = gated ? page.render() : page.render(route);
  main.className = page.hasCta ? "has-cta" : "";
  if (page.mount) page.mount(main, () => render(true), route);
  document.getElementById("top").innerHTML = header({ gated });
  const nav = document.getElementById("nav");
  nav.innerHTML = gated ? "" : bottomNav(tab, { orders: activeBookingCount() });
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
