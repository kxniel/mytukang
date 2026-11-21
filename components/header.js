import { t, getLang } from "../lib/i18n.js";
import { icon } from "./icons.js";
import { esc, initials } from "../lib/format.js";

// App header, Direction C (feature map §4.1; mockup c-full .top): the mark
// (house + "MyTukang"), ONE DEMO marker and, after login, the avatar to Akun.
// After login the DEMO marker is a real button (a padded 48x48 box; the drawn
// pill keeps its size) that opens the demo panel (spec R18.1). Before login
// it is a plain label and the language button takes the avatar's place. No
// character is ever drawn in the header.
export const header = ({ gated = false, name = "", current = false } = {}) => `<a class="brand" href="#/home" aria-label="${t("app.name")}">${icon("house", { size: 22, filled: true })}<span class="brand-name">${t("app.name")}</span></a>
<span class="spacer"></span>
${gated
  ? `<span class="demo-hit"><span class="demo">${t("app.demo")}</span></span>
<button type="button" class="icon-btn" data-action="lang" aria-label="${t("lang.switch")}" lang="${getLang() === "id" ? "en" : "id"}">${icon("languages", { size: 20 })}<span>${t("lang.short")}</span></button>`
  : `<button type="button" class="demo-hit" data-action="demo" aria-haspopup="dialog" aria-label="${t("demo.open")}"><span class="demo">${t("app.demo")}</span></button>
<a class="head-avatar" href="#/account" aria-label="${t("nav.account")}"${current ? ' aria-current="page"' : ""}><span class="avatar sm" aria-hidden="true">${esc(initials(name))}</span></a>`}`;
