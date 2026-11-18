import { t, getLang } from "../lib/i18n.js";
import { getTheme } from "../lib/theme.js";

const SUN = "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4";
const MOON = "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z";

export const header = () => {
  const dark = getTheme() === "dark";
  const label = t(dark ? "theme.toLight" : "theme.toDark");
  return `<strong class="brand">${t("app.name")}</strong><span class="tag">${t("app.demo")}</span>
<span class="spacer"></span>
<button type="button" class="icon" data-action="lang" aria-label="${t("lang.switch")}" lang="${getLang() === "id" ? "en" : "id"}">${t("lang.short")}</button>
<button type="button" class="icon" data-action="theme" aria-label="${label}" title="${label}">
<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dark ? SUN : MOON}"/></svg></button>`;
};
