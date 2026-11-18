// Node smoke test with a stubbed DOM. Run: node tests/smoke.mjs
// Not part of the app (no build step, no dependency). It checks routes,
// theme and language toggles, dictionary parity and seed data coverage.
const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const mk = () => ({
  innerHTML: "", listeners: {}, setAttribute() {}, querySelectorAll: () => [],
  addEventListener(type, fn) { this.listeners[type] = fn; },
});
const els = { main: mk(), nav: mk(), top: mk() };
const root = { lang: "", dataset: {} };
globalThis.document = {
  getElementById: (id) => els[id], title: "", documentElement: root,
  querySelector: () => ({ setAttribute() {} }),
};
globalThis.location = { hash: "" };
globalThis.window = { addEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false }) };
globalThis.matchMedia = window.matchMedia;

const at = (p) => new URL("../" + p, import.meta.url).href;
const R = await import(at("lib/router.js"));
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const S = await import(at("data/stores.js"));
const P = await import(at("data/prices.js"));
const H = await import(at("data/holidays.js"));

let ok = true;
const check = (name, cond) => { console.log(cond ? "OK  " : "FAIL", name); ok = ok && cond; };
const click = (action) => els.top.listeners.click({ target: { closest: () => ({ dataset: { action } }) } });

// Dictionaries
const ki = Object.keys(id);
check(`i18n keys equal (${ki.length}/${Object.keys(en).length})`, ki.length === Object.keys(en).length && ki.every((k) => k in en));
check("no empty strings", [...Object.values(id), ...Object.values(en)].every((v) => v.trim()));

// No dictionary value may look like a stringified array or object.
const badValue = (v) => /\[|\]|\[object|undefined/.test(v);
check("no dictionary value looks like a raw array or object",
  [...Object.values(id), ...Object.values(en)].every((v) => !badValue(v)));

// Routes
R.start();
for (const h of ["#/home", "#/orders", "#/profile", "#/zzz", ""]) {
  location.hash = h; R.render();
  check(`route ${h || "(empty)"}`, els.main.innerHTML.length > 50 && els.nav.innerHTML.includes('aria-current="page"'));
}

// Theme and language
location.hash = "#/home"; R.render();
check("default theme light", root.dataset.theme === "light");
click("theme");
check("toggle -> dark, saved", root.dataset.theme === "dark" && store["mytukang:theme"] === '"dark"');
click("theme");
check("toggle -> light", root.dataset.theme === "light");
// Tukang card skills: clean joined text, no raw-array markers, in both languages.
const skillsText = (dict, t) => t.skills.slice(0, 3).map((k) => dict[`skill.${k}`]).join(" · ");
const cardSkillsCheck = (lang, dict) => {
  const html = els.main.innerHTML;
  const shown = TUKANG.slice(0, 4);
  const expected = shown.map((t) => skillsText(dict, t));
  check(`card skills (${lang}) are joined with " · "`, expected.every((e) => e.includes(" · ") && html.includes(`<p class="small">${e}</p>`)));
  check(`card skills (${lang}) have no raw-array markers`, !/\['|\["|\[object|undefined/.test(html));
};
check("default language id", root.lang === "id" && els.nav.innerHTML.includes(id["nav.home"]) && els.main.innerHTML.includes(id["role.foreman"]));
cardSkillsCheck("id", id);
click("lang");
check("toggle -> en, saved", root.lang === "en" && store["mytukang:lang"] === '"en"' && els.nav.innerHTML.includes("Home")
  && els.main.innerHTML.includes("Find a daily tukang") && els.main.innerHTML.includes("Foreman") && els.main.innerHTML.includes("Tiling"));
check("home en shows English city", els.main.innerHTML.includes("Bekasi") && !els.main.innerHTML.includes(id["city.east_jakarta"]));
cardSkillsCheck("en", en);
for (const h of ["#/orders", "#/profile"]) {
  location.hash = h; R.render();
  check(`route ${h} in English has no Indonesian copy`, !els.main.innerHTML.includes(id["orders.emptyTitle"]) && !els.main.innerHTML.includes(id["profile.roleTitle"]));
}
click("lang");
check("toggle -> id", root.lang === "id");

// Seed data
check("12 tukang, 1 beginner, 1 team pair",
  TUKANG.length === 12 && TUKANG.filter((t) => t.badge).length === 1 && TUKANG.filter((t) => t.team.length).length === 1);
check(`stores ${S.STORES.length}, prices ${P.PRICES.length}, holidays ${H.HOLIDAYS.length}`,
  S.STORES.length === 3 && P.PRICES.every((p) => p.updatedAt && P.TIERS.every((t) => p[t]))
  && H.HOLIDAYS.some((h) => h.date.startsWith("2026")) && H.HOLIDAYS.some((h) => h.date.startsWith("2027")));

// Every i18n key referenced by seed data exists in BOTH dictionaries.
const need = new Set();
for (const t of TUKANG) {
  need.add(`role.${t.role}`); need.add(`city.${t.city}`);
  t.skills.forEach((s) => need.add(`skill.${s}`));
  if (t.badge) need.add(`badge.${t.badge}`);
  t.portfolio.forEach((p) => { need.add(`portfolio.title.${p.id}`); need.add(`portfolio.note.${p.id}`); });
}
for (const s of S.STORES) {
  need.add(`store.name.${s.id}`); need.add(`store.address.${s.id}`); need.add(`city.${s.city}`);
  s.categories.forEach((c) => need.add(`store.category.${c}`));
}
for (const p of P.PRICES) { need.add(`price.item.${p.id}`); need.add(`price.unit.${p.unit}`); }
P.TIERS.forEach((t) => need.add(`tier.${t}`));
H.HOLIDAYS.forEach((h) => need.add(`holiday.${h.key}`));
const missing = [...need].filter((k) => !(k in id) || !(k in en));
check(`seed text keys present in id and en (${need.size} keys)`, missing.length === 0);
if (missing.length) console.log("missing:", missing);
const orphans = Object.keys(en).filter((k) => /^(city|portfolio|store|price|holiday|skill|role|badge|tier)\./.test(k) && !need.has(k));
check("no orphan seed keys", orphans.length === 0);
if (orphans.length) console.log("orphans:", orphans);
check("seed text differs between languages",
  ["store.name.s01", "holiday.new_year", "price.item.p01", "portfolio.title.t01-1"].every((k) => id[k] !== en[k]));
for (const k of ["store.name.s01", "holiday.independence", "price.item.p06", "portfolio.title.t03-1"]) console.log(`  ${k}: ${id[k]} | ${en[k]}`);

process.exit(ok ? 0 : 1);
