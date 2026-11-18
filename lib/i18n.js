import id from "./i18n/id.js";
import en from "./i18n/en.js";
import { get, set } from "./store.js";

const DICT = { id, en };
export const LANGS = Object.keys(DICT);
const DEFAULT = "id";

export const getLang = () => (LANGS.includes(get("lang")) ? get("lang") : DEFAULT);

export const setLang = (l) => {
  if (!LANGS.includes(l)) return;
  set("lang", l);
  applyLang();
};

export const applyLang = () => {
  document.documentElement.lang = getLang();
};

// t("key") returns the text in the current language. Falls back to
// Indonesian, then to the key itself, so a missing string never breaks the UI.
export const t = (key) => DICT[getLang()][key] ?? DICT[DEFAULT][key] ?? key;

// tr("skill", "Cat") looks up "skill.Cat" and falls back to the raw value.
// Used for seed-data strings (peran, keahlian), which are stored in Indonesian.
export const tr = (prefix, value) => DICT[getLang()][`${prefix}.${value}`] ?? value;
