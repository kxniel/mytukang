import { t, getLang } from "../lib/i18n.js";
import { pumpkin } from "./halloween.js";
import { icon } from "./icons.js";

// App header: brand with the small pumpkin (Halloween) and the DEMO tag.
// Theme, display mode and language live in Settings. Before login there is
// no Settings, so the login gate also gets a language button here.
export const header = ({ gated = false } = {}) => `<a class="brand" href="#/home" aria-label="${t("app.name")}">
<span class="brand-name">${t("app.name")}</span>${pumpkin(22, { cls: "brand-pumpkin" })}</a>
<span class="tag demo">${t("app.demo")}</span>
<span class="spacer"></span>
${gated ? `<button type="button" class="icon-btn" data-action="lang" aria-label="${t("lang.switch")}" lang="${getLang() === "id" ? "en" : "id"}">${icon("languages", { size: 20 })}<span>${t("lang.short")}</span></button>` : ""}`;
