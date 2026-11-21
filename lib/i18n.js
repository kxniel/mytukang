import { get, set } from "./store.js";

// One dictionary per language, loaded on demand (spec flow-simplification
// R6.2): the active one by top-level await, so t() stays synchronous for
// every importer; the other one when the language is switched.
const LOADERS = { id: () => import("./i18n/id.js"), en: () => import("./i18n/en.js") };
const DICT = {};
export const LANGS = Object.keys(LOADERS);
const DEFAULT = "id";

export const getLang = () => (LANGS.includes(get("lang")) ? get("lang") : DEFAULT);

export const hasLang = (l = getLang()) => Boolean(DICT[l]);
export const ensureLang = (l = getLang()) =>
  DICT[l] ? Promise.resolve(DICT[l]) : LOADERS[l]().then((m) => (DICT[l] = m.default));

await ensureLang(getLang());

// Returns the load of the new dictionary; the router renders after it.
export const setLang = (l) => {
  if (!LANGS.includes(l)) return Promise.resolve();
  set("lang", l);
  applyLang();
  return ensureLang(l);
};

export const applyLang = () => {
  document.documentElement.lang = getLang();
};

const dict = () => DICT[getLang()] || DICT[DEFAULT] || {};

// t("key") returns the text in the current language. Falls back to
// the default language, then to the key itself, so a missing string never breaks the UI.
export const t = (key) => dict()[key] ?? DICT[DEFAULT]?.[key] ?? key;

// tr("skill", "tiling") looks up "skill.tiling" and falls back to the raw value.
// Used for seed-data keys (role, skills, badge) that are translated at render time.
export const tr = (prefix, value) => dict()[`${prefix}.${value}`] ?? value;

// tf("key", { n: 3 }) fills {placeholders} in the translated text.
export const tf = (key, values = {}) =>
  Object.entries(values).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), t(key));
