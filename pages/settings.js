// Pengaturan: theme (3 curated palettes), display mode, language, Halloween.
// Every choice is saved on the device and applies to every screen at once.
import { PALETTES, getPalette, setPalette, getTheme, setTheme, isHalloween, setHalloween } from "../lib/theme.js";
import { MODES, PALETTE } from "../lib/tokens.js";
import { LANGS, getLang, setLang, t } from "../lib/i18n.js";
import { icon } from "../components/icons.js";
import { peekCat } from "../components/halloween.js";
import { backLink } from "./worker.js";

export const titleKey = "settings.title";

const option = (group, value, checked, title, desc, extra = "") => `<label class="option${checked ? " on" : ""}">
<input type="radio" name="${group}" value="${value}"${checked ? " checked" : ""}>
${extra}<span class="body"><strong>${title}</strong>${desc ? `<span class="meta">${desc}</span>` : ""}</span>
<span class="radio" aria-hidden="true">${checked ? icon("check", { size: 16 }) : ""}</span>
</label>`;

// Palette preview from the palette tokens themselves (spec design-audit R5):
// the swatch shows each palette, whichever palette is active.
const swatch = (p) => {
  const { primary, onPrimary } = PALETTE[p].light;
  const bg = p === "contrast" ? `linear-gradient(90deg,${primary} 50%,${onPrimary} 50%)` : primary;
  return `<span class="swatch" style="background:${bg}" aria-hidden="true"></span>`;
};

export const render = () => {
  const palette = getPalette();
  const mode = getTheme();
  const lang = getLang();
  const on = isHalloween();
  return `${backLink("#/account", "settings.back")}
<h1>${t("settings.title")}</h1>
<fieldset class="card">
<legend><h2>${icon("palette", { size: 20 })} ${t("settings.theme")}</h2></legend>
${PALETTES.map((p) => option("palette", p, p === palette, t(`palette.${p}`), t(`palette.${p}.desc`),
  swatch(p))).join("")}
</fieldset>
<fieldset class="card">
<legend><h2>${icon(mode === "dark" ? "moon" : "sun", { size: 20 })} ${t("settings.display")}</h2></legend>
${MODES.map((m) => option("mode", m, m === mode, t(`display.${m}`), "", icon(m === "dark" ? "moon" : "sun", { size: 20 }))).join("")}
</fieldset>
<fieldset class="card">
<legend><h2>${icon("languages", { size: 20 })} ${t("settings.language")}</h2></legend>
${LANGS.map((l) => option("lang", l, l === lang, t(`lang.name.${l}`), "")).join("")}
</fieldset>
<section class="card halloween-card">
<div class="switch-row">
<label class="body" for="hw-toggle"><strong>${t("settings.halloween")}</strong><span class="meta">${t("settings.halloweenText")}</span></label>
<input type="checkbox" role="switch" class="switch" id="hw-toggle"${on ? " checked" : ""}>
</div>
${peekCat(44)}
</section>
<a class="btn block" href="#/account">${t("settings.done")}</a>`;
};

export const mount = (root, rerender) => {
  root.querySelectorAll('input[type="radio"]').forEach((r) =>
    r.addEventListener("change", () => {
      if (r.name === "palette") setPalette(r.value);
      else if (r.name === "mode") setTheme(r.value);
      else if (r.name === "lang") setLang(r.value);
      rerender();
    }));
  const hw = root.querySelector("#hw-toggle");
  if (hw) hw.addEventListener("change", () => {
    setHalloween(hw.checked);
    rerender();
    const again = document.getElementById("hw-toggle");
    if (again) again.focus();
  });
};
