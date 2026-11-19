import { t, getLang } from "../lib/i18n.js";
import { pumpkin } from "./halloween.js";
import { icon } from "./icons.js";
import { initials } from "./tukang-card.js";
import { esc } from "../lib/format.js";

// App header: brand with the small pumpkin (Halloween), the one DEMO tag and,
// after login, ONE avatar on the right that opens Akun (design.md "Header").
// Before login there is no Akun, so the login gate gets a language button.
// name: the display name of the current role; current: true on Akun/Settings.
export const header = ({ gated = false, name = "", current = false } = {}) => `<a class="brand" href="#/home" aria-label="${t("app.name")}">
<span class="brand-name">${t("app.name")}</span>${pumpkin(22, { cls: "brand-pumpkin" })}</a>
<span class="tag demo">${t("app.demo")}</span>
<span class="spacer"></span>
${gated
  ? `<button type="button" class="icon-btn" data-action="lang" aria-label="${t("lang.switch")}" lang="${getLang() === "id" ? "en" : "id"}">${icon("languages", { size: 20 })}<span>${t("lang.short")}</span></button>`
  : `<a class="head-avatar" href="#/account" aria-label="${t("nav.account")}"${current ? ' aria-current="page"' : ""}><span class="avatar sm" aria-hidden="true">${esc(initials(name))}</span></a>`}`;
