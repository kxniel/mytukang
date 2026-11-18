import * as beranda from "../pages/beranda.js";
import * as pesanan from "../pages/pesanan.js";
import * as profil from "../pages/profil.js";
import { bottomNav } from "../components/bottom-nav.js";

const ROUTES = { beranda, pesanan, profil };
const DEFAULT = "beranda";

export const currentRoute = () => {
  const name = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return name in ROUTES ? name : DEFAULT;
};

export const render = () => {
  const name = currentRoute();
  const main = document.getElementById("main");
  main.innerHTML = ROUTES[name].render();
  if (ROUTES[name].mount) ROUTES[name].mount(main, render);
  document.getElementById("nav").innerHTML = bottomNav(name);
  document.title = `${ROUTES[name].title} · MyTukang`;
  window.scrollTo(0, 0);
};

export const start = () => {
  window.addEventListener("hashchange", render);
  render();
};
