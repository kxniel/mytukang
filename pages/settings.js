// Pengaturan, Direction C (mockup c-full settings.html; design §10.3; owner
// decisions 4.3, 4.4; palette brief 22 Nov 2026): Tampilan is ONE choice
// (Biru / Hijau / Gelap / Kostum Halloween, in that order) with flat swatches,
// Aksesibilitas holds the Kontras tinggi switch over any of them, then Bahasa. No palettes and no character on a control.
// Every choice is saved on the device.
import { APPEARANCES, getAppearance, setAppearance, isContrast, setContrast } from "../lib/theme.js";
import { TOKENS, SWATCH } from "../lib/tokens.js";
import { LANGS, getLang, setLang, t } from "../lib/i18n.js";
import { radioOption } from "../components/radio-option.js";
import { backLink } from "./worker.js";

export const titleKey = "settings.title";

// A flat colour sample of each appearance: its page, then its pure accent
// (Hijau shows the brand green #00AA13, not the darker button green).
const swatch = (a) => `<span class="sw" aria-hidden="true"><span style="background:${TOKENS[a].base.bg}"></span><span style="background:${SWATCH[a]}"></span></span>`;

// One section: the heading, then the options on one surface (mockup .rows.sheet).
const group = (key, name, body) => `<section class="sec">
<h2 id="set-${name}">${t(key)}</h2>
<div class="surface ro-list" role="radiogroup" aria-labelledby="set-${name}">
${body}
</div>
</section>`;

export const render = () => {
  const a = getAppearance();
  const lang = getLang();
  return `${backLink("#/account", "settings.back")}
<h1>${t("settings.title")}</h1>
${group("settings.appearance", "appearance", APPEARANCES.map((x) => radioOption({ group: "appearance", value: x, checked: x === a, title: t("appearance." + x), desc: t(`appearance.${x}.desc`), extra: swatch(x) })).join(""))}
<section class="sec">
<h2>${t("settings.a11y")}</h2>
<div class="surface switch-row">
<label class="body grow" for="hc-toggle"><strong>${t("settings.contrast")}</strong><span class="meta">${t("settings.contrastText")}</span></label>
<input type="checkbox" role="switch" class="switch" id="hc-toggle"${isContrast() ? " checked" : ""}>
</div>
<p class="small">${t("settings.textSize")}</p>
</section>
${group("settings.language", "lang", LANGS.map((l) => radioOption({ group: "lang", value: l, checked: l === lang, title: t(`lang.name.${l}`) })).join(""))}
<p class="foot">${t("settings.saved")}</p>`;
};

export const mount = (root, rerender) => {
  root.querySelectorAll('input[type="radio"]').forEach((r) =>
    r.addEventListener("change", () => {
      if (r.name === "appearance") setAppearance(r.value);
      else if (r.name === "lang") setLang(r.value);
      rerender();
      const again = document.querySelector(`input[name="${r.name}"][value="${r.value}"]`);
      if (again) again.focus();
    }));
  const hc = root.querySelector("#hc-toggle");
  if (hc) hc.addEventListener("change", () => {
    setContrast(hc.checked);
    rerender();
    const again = document.getElementById("hc-toggle");
    if (again) again.focus();
  });
};
