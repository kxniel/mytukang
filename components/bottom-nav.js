import { t } from "../lib/i18n.js";

const ITEMS = [
  { id: "beranda", icon: "M3 11l9-8 9 8v10h-6v-6H9v6H3z" },
  { id: "pesanan", icon: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4" },
  { id: "profil", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0z" },
];

export const bottomNav = (active) =>
  ITEMS.map(
    (i) => `<a href="#/${i.id}"${i.id === active ? ' aria-current="page"' : ""}>
<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="${i.icon}"/></svg>
<span>${t("nav." + i.id)}</span></a>`
  ).join("");
