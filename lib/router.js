import * as home from "../pages/home.js";
import * as orders from "../pages/orders.js";
import * as profile from "../pages/profile.js";
import * as login from "../pages/login.js";
import { bottomNav } from "../components/bottom-nav.js";
import { header } from "../components/header.js";
import { t, setLang, getLang, applyLang } from "./i18n.js";
import { toggleTheme, applyTheme } from "./theme.js";
import { isLoggedIn } from "./auth.js";

const ROUTES = { home, orders, profile };
const DEFAULT = "home";

export const currentRoute = () => {
  const name = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return name in ROUTES ? name : DEFAULT;
};

export const render = (keepScroll = false) => {
  applyTheme();
  applyLang();
  const name = currentRoute();
  // No session: every hash shows the login gate and the bottom nav is hidden.
  // The header (language and theme toggles) stays available.
  const gated = !isLoggedIn();
  const page = gated ? login : ROUTES[name];
  const main = document.getElementById("main");
  main.innerHTML = page.render();
  if (page.mount) page.mount(main, () => render(true));
  document.getElementById("top").innerHTML = header();
  const nav = document.getElementById("nav");
  nav.innerHTML = gated ? "" : bottomNav(name);
  nav.hidden = gated;
  nav.setAttribute("aria-label", t("nav.label"));
  document.title = `${t(page.titleKey)} · ${t("app.name")}`;
  if (!keepScroll) window.scrollTo(0, 0);
};

export const start = () => {
  // One listener on the header: buttons are re-created on every render.
  document.getElementById("top").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "theme") toggleTheme();
    else setLang(getLang() === "id" ? "en" : "id");
    render(true);
  });
  window.addEventListener("hashchange", () => render());
  render();
};
