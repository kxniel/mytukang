import { TUKANG } from "../data/tukang.js";
import { tukangCard } from "../components/tukang-card.js";
import { getRole } from "../lib/store.js";
import { t } from "../lib/i18n.js";

export const titleKey = "nav.beranda";

export const render = () => {
  const tukang = getRole() === "tukang";
  return `<section class="intro">
<h1>${t(tukang ? "home.titleTukang" : "home.title")}</h1>
<p class="muted">${t(tukang ? "home.subTukang" : "home.sub")}</p>
</section>
<h2>${t("home.nearby")}</h2>
${TUKANG.slice(0, 4).map(tukangCard).join("")}
<p class="note">${t("home.note")}</p>`;
};
