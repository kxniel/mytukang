// Pengaturan, Direction C (mockup c-full settings.html; owner decisions 4.3,
// 4.4): Tampilan is ONE choice (Terang / Gelap / Kostum Halloween), Kontras
// tinggi is a separate switch over any of them, then Bahasa. No palettes and
// no character on a control. Every choice is saved on the device.
import { APPEARANCES, getAppearance, setAppearance, isContrast, setContrast } from "../lib/theme.js";
import { TOKENS } from "../lib/tokens.js";
import { LANGS, getLang, setLang, t } from "../lib/i18n.js";
import { radioOption } from "../components/radio-option.js";
import { backLink } from "./worker.js";

export const titleKey = "settings.title";

// A flat colour sample of each appearance, from its own tokens.
const swatch = (a) => `<span class="swatch" style="background:${TOKENS[a].base.bg};box-shadow:inset 0 0 0 8px ${TOKENS[a].base.brand}" aria-hidden="true"></span>`;

export const render = () => {
  const a = getAppearance();
  const lang = getLang();
  return `${backLink("#/account", "settings.back")}
<h1>${t("settings.title")}</h1>
<fieldset class="card">
<legend><h2>${t("settings.appearance")}</h2></legend>
${APPEARANCES.map((x) => radioOption({ group: "appearance", value: x, checked: x === a, title: t("appearance." + x), desc: t(`appearance.${x}.desc`), extra: swatch(x) })).join("")}
</fieldset>
<section class="card">
<h2>${t("settings.a11y")}</h2>
<div class="switch-row">
<label class="body" for="hc-toggle"><strong>${t("settings.contrast")}</strong><span class="meta">${t("settings.contrastText")}</span></label>
<input type="checkbox" role="switch" class="switch" id="hc-toggle"${isContrast() ? " checked" : ""}>
</div>
<p class="meta">${t("settings.textSize")}</p>
</section>
<fieldset class="card">
<legend><h2>${t("settings.language")}</h2></legend>
${LANGS.map((l) => radioOption({ group: "lang", value: l, checked: l === lang, title: t(`lang.name.${l}`) })).join("")}
</fieldset>
<p class="note">${t("settings.saved")}</p>
<a class="btn block" href="#/account">${t("settings.done")}</a>`;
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
