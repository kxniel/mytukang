import { t, tf } from "../lib/i18n.js";
import { icon } from "./icons.js";

// Docked bottom navigation, Direction C (feature map §4.1; mockup c-full .nav):
// solid, shown on tab roots only. Owner: 3 tabs Rumah / Pesanan / Chat (search
// lives on Rumah). Worker: 4 tabs Beranda / Permintaan / Pesanan / Chat
// (Keputusan §3.5). Icon + text label each; the active tab is a brand pill.
// Akun opens from the header avatar.
export const NAV = {
  homeowner: [
    { id: "home", glyph: "house", label: "nav.home.owner" },
    { id: "orders", glyph: "clipboard-list", label: "nav.orders" },
    { id: "chat", glyph: "message-circle", label: "nav.chat" },
  ],
  tukang: [
    { id: "home", glyph: "house", label: "nav.home" },
    { id: "requests", glyph: "briefcase", label: "nav.requests" },
    { id: "orders", glyph: "clipboard-list", label: "nav.orders" },
    { id: "chat", glyph: "message-circle", label: "nav.chat" },
  ],
};

export const navItems = (role) => NAV[role] || NAV.homeowner;

// The routes that are tab roots: the nav shows there and nowhere else.
export const isTabRoot = (route, role) => navItems(role).some((i) => i.id === route.name) && !route.id;

// badges: { orders: 1, chat: 2 } -> a red count pill when above 0.
export const bottomNav = (active, { role = "homeowner", badges = {} } = {}) =>
  navItems(role).map((i) => {
    const on = i.id === active;
    const n = badges[i.id] || 0;
    const full = t(i.id === "home" && role === "homeowner" ? "nav.full.home.owner" : "nav.full." + i.id);
    const aria = n ? tf("nav.badgeAria", { label: full, n }) : full;
    return `<a class="tab" href="#/${i.id}" aria-label="${aria}"${on ? ' aria-current="page"' : ""}>
${icon(i.glyph, { size: 24, filled: on && i.glyph !== "briefcase" && i.glyph !== "message-circle" })}<span class="tl">${t(i.label)}</span>${n ? `<b class="dotn" aria-hidden="true">${n > 9 ? "9+" : n}</b>` : ""}</a>`;
  }).join("") + '<span class="tl-probe" aria-hidden="true">Aa</span>';

// Large text (owner decision A3, 22 Nov 2026): the labels scale with the phone's
// text size up to CAP (130%) and no further, so all of them stay on screen; the
// icons keep 24 px and body text still reaches 200%. The probe is a hidden 16 px
// text that takes the text size like every other text; from its rendered size
// we read the scale. From STACK_FROM the labels stack under the icons (four
// labels side by side do not fit beside their icons even at 105%).
const PROBE_PX = 16;
const CAP = 1.3;
const STACK_FROM = 1.05;
export const navScale = (probePx) => (Number.isFinite(probePx) && probePx > 0 ? probePx / PROBE_PX : 1);
export const labelScale = (scale) => Math.min(Math.max(scale, 1), CAP);

export const fitNav = (nav) => {
  const probe = nav?.querySelector?.(".tl-probe");
  const s = probe ? navScale(parseFloat(getComputedStyle(probe).fontSize)) : 1;
  if (s >= STACK_FROM) {
    nav.setAttribute("data-big", "");
    nav.style.setProperty("--tl-scale", String(labelScale(s)));
  } else if (nav?.removeAttribute) {
    nav.removeAttribute("data-big");
    nav.style.removeProperty("--tl-scale");
  }
  return s;
};

// On every render (the nav's content is replaced) and on every text-size change.
let ro = null;
export const mountNav = (nav) => {
  ro?.disconnect();
  ro = null;
  const probe = nav?.querySelector?.(".tl-probe");
  if (!probe) return;
  fitNav(nav);
  if (typeof ResizeObserver !== "function") return;
  ro = new ResizeObserver(() => fitNav(nav));
  ro.observe(probe);
};
