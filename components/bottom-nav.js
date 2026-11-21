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
  }).join("");
