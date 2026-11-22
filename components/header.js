import { t, getLang } from "../lib/i18n.js";
import { icon } from "./icons.js";
import { esc, initials } from "../lib/format.js";
import { getTheme } from "../lib/theme.js";

// App header, Direction C (feature map §4.1; mockup c-full .top): the official
// "Atap M" lockup (assets/mytukang-logo-{light,dark}.svg, the dark file in Gelap
// and Kostum Halloween; audit B2: it replaced a Lucide house glyph that was the
// same as the Rumah tab icon), ONE DEMO marker and, after login, the avatar to Akun.
// After login the DEMO marker is a real button (a padded 48x48 box; the drawn
// pill keeps its size) that opens the demo panel (spec R18.1). Before login
// it is a plain label and the language button takes the avatar's place. No
// character is ever drawn in the header.
// Pushed screens (back: { href, label }, title) show back + title + DEMO,
// like the mockups' `.top` with `.back` and `.title` (design §10.3).
const demoButton = () => `<button type="button" class="demo-hit" data-action="demo" aria-haspopup="dialog" aria-label="${t("demo.open")}"><span class="demo">${t("app.demo")}</span></button>`;

export const header = ({ gated = false, name = "", current = false, back = null, title = "" } = {}) => {
  if (!gated && back) {
    return `<a class="back" href="${back.href}" aria-label="${back.label.replace(/"/g, "&quot;")}">${icon("arrow-left", { size: 24 })}</a>
<span class="title">${esc(title)}</span>
<span class="spacer"></span>
${demoButton()}`;
  }
  return `<a class="brand" href="#/home" aria-label="${t("app.name")}"><img class="lockup" src="assets/mytukang-logo-${getTheme() === "dark" ? "dark" : "light"}.svg" width="125" height="40" alt=""></a>
<span class="spacer"></span>
${gated
  ? `<span class="demo-hit"><span class="demo">${t("app.demo")}</span></span>
<button type="button" class="icon-btn" data-action="lang" aria-label="${t("lang.switch")}" lang="${getLang() === "id" ? "en" : "id"}"><img class="flag" src="assets/flags/${getLang()}.svg" width="24" height="24" alt=""><span>${t("lang.short")}</span></button>`
  : `${demoButton()}
<a class="head-avatar" href="#/account" aria-label="${t("nav.account")}"${current ? ' aria-current="page"' : ""}><span class="avatar sm" aria-hidden="true">${esc(initials(name))}</span></a>`}`;
};

// A page's leading back link (pages/worker.js backLink) moves into the header on
// pushed screens. Returns { html (without the link), back: { href, label } | null }.
const BACK_RE = /^\s*<a class="link back" href="([^"]*)">[\s\S]*?<\/svg>([^<]*)<\/a>\s*/;
export const hoistBack = (html) => {
  const m = BACK_RE.exec(html);
  if (!m) return { html, back: null };
  return { html: html.slice(m[0].length), back: { href: m[1], label: m[2].trim() } };
};
