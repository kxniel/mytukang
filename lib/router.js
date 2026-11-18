import * as beranda from "../pages/beranda.js";
import * as pesanan from "../pages/pesanan.js";
import * as profil from "../pages/profil.js";
import { bottomNav } from "../components/bottom-nav.js";
import { header } from "../components/header.js";
import { t, setLang, getLang, applyLang } from "./i18n.js";
import { toggleTheme, applyTheme } from "./theme.js";

const ROUTES = { beranda, pesanan, profil };
const DEFAULT = "beranda";

export const currentRoute = () => {
  const name = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return name in ROUTES ? name : DEFAULT;
};

export const render = (keepScroll = false) => {
  applyTheme();
  applyLang();
  const name = currentRoute();
  const main = document.getElementById("main");
  main.innerHTML = ROUTES[name].render();
  if (ROUTES[name].mount) ROUTES[name].mount(main, () => render(true));
  document.getElementById("top").innerHTML = header();
  const nav = document.getElementById("nav");
  nav.innerHTML = bottomNav(name);
  nav.setAttribute("aria-label", t("nav.label"));
  document.title = `${t(ROUTES[name].titleKey)} · ${t("app.name")}`;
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
