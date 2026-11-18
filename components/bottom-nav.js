import { t, tf } from "../lib/i18n.js";
import { icon } from "./icons.js";

// Customer bottom navigation: exactly 5 items, this order (design.md section 6).
export const NAV_ITEMS = [
  { id: "home", icon: "house" },
  { id: "search", icon: "search" },
  { id: "orders", icon: "clipboard-list" },
  { id: "chat", icon: "message-circle" },
  { id: "account", icon: "user" },
];

// badges: { orders: 2, chat: 0 } -> a count bubble when above 0.
export const bottomNav = (active, badges = {}) =>
  NAV_ITEMS.map((i) => {
    const on = i.id === active;
    const n = badges[i.id] || 0;
    const label = t("nav." + i.id);
    return `<a href="#/${i.id}"${on ? ' aria-current="page"' : ""}${n ? ` aria-label="${tf("nav.badgeAria", { label, n })}"` : ""}>
<span class="pill">${icon(i.icon, { filled: on })}${n ? `<span class="badge" aria-hidden="true">${n > 9 ? "9+" : n}</span>` : ""}</span>
<span class="label">${label}</span></a>`;
  }).join("");
