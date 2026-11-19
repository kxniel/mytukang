import { t, tf } from "../lib/i18n.js";

// Floating pill nav (design.md "Navigation", mockup/index.html): exactly 4 tabs,
// icon + text label each. Akun is opened from the header avatar, not a tab.
// file: final icon in assets/icons/ (the pill is always dark, so the dark set
// is used in every mode; the active icon is the Halloween variant in Halloween).
export const NAV = {
  homeowner: [
    { id: "home", file: "beranda" },
    { id: "search", file: "cari-tukang" },
    { id: "orders", file: "pesanan" },
    { id: "chat", file: "chat" },
  ],
  tukang: [
    { id: "home", file: "beranda" },
    { id: "requests", file: "permintaan" },
    { id: "orders", file: "pesanan" },
    { id: "chat", file: "chat" },
  ],
};

export const navItems = (role) => NAV[role] || NAV.homeowner;

// Active: filled dark/<file>.svg (halloween/<file>.svg in Halloween). Inactive: dark/<file>-outline.svg.
export const navIcon = (file, on, halloween = false) =>
  `assets/icons/${on ? (halloween ? "halloween/" : "dark/") + file : "dark/" + file + "-outline"}.svg`;

// badges: { orders: 1, chat: 2 } -> a red count pill when above 0.
export const bottomNav = (active, { role = "homeowner", badges = {}, halloween = false } = {}) =>
  navItems(role).map((i) => {
    const on = i.id === active;
    const n = badges[i.id] || 0;
    const full = t("nav.full." + i.id);
    const aria = n ? tf("nav.badgeAria", { label: full, n }) : full;
    return `<a class="tab" href="#/${i.id}" aria-label="${aria}"${on ? ' aria-current="page"' : ""}>
<span class="ti"><img class="ico" src="${navIcon(i.file, on, halloween)}" alt="" width="24" height="24">${n ? `<b class="dotn" aria-hidden="true">${n > 9 ? "9+" : n}</b>` : ""}</span>
<span class="tl">${t("nav." + i.id)}</span></a>`;
  }).join("");
