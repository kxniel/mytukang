// Node smoke test with a stubbed DOM. Run: node tests/smoke.mjs
// Not part of the app (no build step, no dependency). It checks routes,
// theme and language toggles, dictionary parity, seed data coverage and the
// simulated OTP login (gate, lock, expiry, 12-month session, reopen, logout).
const store = {};
globalThis.localStorage = {
  getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; },
};
const mk = () => ({
  innerHTML: "", listeners: {}, setAttribute() {}, querySelectorAll: () => [], querySelector: () => null,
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
const A = await import(at("lib/auth.js"));
const { AUTH } = await import(at("lib/config.js"));
const { readFileSync } = await import("node:fs");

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

// Login gate (logged out)
const MIN = 60 * 1000;
const PHONE = "0812 0000 0000"; // fake demo number
R.start();
for (const h of ["#/home", "#/profile", ""]) {
  location.hash = h; R.render();
  check(`logged out ${h || "(empty)"} shows login, no nav`, els.main.innerHTML.includes(id["login.title"]) && els.nav.innerHTML === "");
}
const loginHtml = els.main.innerHTML;
check("login asks for phone only (no email, no password field)", loginHtml.includes('type="tel"') && !/type="(email|password)"/.test(loginHtml));
check("login shows sim label and no-SMS note", loginHtml.includes(`<span class="tag">${id.sim}</span> ${id["login.noSms"]}`));
click("lang");
check("language toggle works on login (en)", root.lang === "en" && els.main.innerHTML.includes(en["login.title"]));
click("lang");
click("theme");
check("theme toggle works on login (dark)", root.dataset.theme === "dark");
click("theme");

// Phone validation
check("normalizePhone accepts 08, 62, +62 forms",
  A.normalizePhone("0812-0000-0000") === "+6281200000000" && A.normalizePhone("62 812 0000 0000") === "+6281200000000"
  && A.normalizePhone("+6281200000000") === "+6281200000000");
check("normalizePhone rejects non-Indonesian or short numbers",
  [null, "", "12345", "0212345678", "+1 555 0100", "0812", "abc"].every((v) => A.normalizePhone(v) === null));
check("invalid phone does not start OTP", !A.requestOtp("12345").ok && A.getOtp() === null);

// Req 1: OTP screen with the exact simulation line
const t0 = Date.now();
check("valid phone starts OTP", A.requestOtp(PHONE, t0).ok);
R.render();
const otpHtml = els.main.innerHTML;
const simLine = `${id.sim} — ${id["otp.demoCode"]}: <span class="nowrap">${AUTH.demoOtpCode}</span>`;
check("OTP screen shows 'SIMULASI — kode OTP demo: 123456'",
  otpHtml.includes(simLine) && `${id.sim} — ${id["otp.demoCode"]}: ${AUTH.demoOtpCode}` === "SIMULASI — kode OTP demo: 123456");
check("OTP screen has 6-digit numeric input", otpHtml.includes('maxlength="6"') && otpHtml.includes('autocomplete="one-time-code"') && otpHtml.includes('inputmode="numeric"'));
check("OTP screen warns never to share the code, including staff", otpHtml.includes(id["otp.warning"]) && /staf/.test(id["otp.warning"]) && /staff/.test(en["otp.warning"]));
click("lang");
check("OTP screen in English", els.main.innerHTML.includes(`${en.sim} — ${en["otp.demoCode"]}: `) && els.main.innerHTML.includes(en["otp.warning"]));
click("lang");
check("no network or SMS call in login code",
  ["lib/auth.js", "pages/login.js"].every((f) => !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|wa\.me|sms:/.test(readFileSync(new URL("../" + f, import.meta.url), "utf8"))));

// Req 2: 5-minute validity
check("format error does not count", A.verifyOtp("12", t0).error === "format" && A.getOtp(t0).attempts === 0);
check("correct code after 5 minutes is expired", A.verifyOtp(AUTH.demoOtpCode, t0 + 5 * MIN + 1).error === "expired" && !A.isLoggedIn());

// Req 5: 5 wrong codes lock entry for 5 minutes
A.requestOtp(PHONE, t0);
const wrong = [1, 2, 3, 4].map((i) => A.verifyOtp("000000", t0 + i));
check("wrong codes 1-4 report attempts left 4..1", wrong.map((r) => r.attemptsLeft).join() === "4,3,2,1");
const fifth = A.verifyOtp("000000", t0 + 5);
check("5th wrong code locks for 5 minutes", fifth.error === "locked" && fifth.lockedUntil === t0 + 5 + 5 * MIN);
check("correct code is refused while locked", A.verifyOtp(AUTH.demoOtpCode, t0 + 4 * MIN).error === "locked" && !A.isLoggedIn());
check("resend is refused while locked", A.resendOtp(t0 + MIN) === false);
A.cancelOtp(t0 + MIN); A.requestOtp("0812 0000 0001", t0 + MIN);
check("changing number does not lift the lock", A.verifyOtp(AUTH.demoOtpCode, t0 + 2 * MIN).error === "locked");
R.render();
check("locked OTP screen disables input and shows lock text", els.main.innerHTML.includes('autocomplete="one-time-code" aria-describedby="otp-timer otp-error" disabled')
  && els.main.innerHTML.includes(id["otp.locked"].split("{")[0]));
check("lock ends after 5 minutes and attempts reset", !A.isLocked(t0 + 5 + 5 * MIN) && A.getOtp(t0 + 5 + 5 * MIN).attempts === 0);

// Req 2: correct code within 5 minutes logs in for 12 months
A.cancelOtp(); A.requestOtp(PHONE);
const now = Date.now();
check("correct code within 5 minutes logs in", A.verifyOtp(AUTH.demoOtpCode, now + 4 * MIN).ok && A.isLoggedIn());
const sess = JSON.parse(store["mytukang:session"]);
const twelve = new Date(sess.createdAt); twelve.setMonth(twelve.getMonth() + 12);
check("session stored in localStorage for 12 months", sess.phone === "+6281200000000" && sess.expiresAt === twelve.getTime());
check("still logged in after 11 months", A.isLoggedIn(sess.createdAt + 335 * 24 * 60 * MIN));
check("OTP challenge cleared after login", !("mytukang:otp" in store));

// Req 3: close and reopen (fresh module instances read the same localStorage)
const A2 = await import(at("lib/auth.js") + "?reopen");
check("reopened app is still logged in without OTP", A2.isLoggedIn() && A2.getAccount().phone === "+6281200000000");
location.hash = "#/home"; R.render();
check("reopened app shows Home with seeded tukang", els.main.innerHTML.includes(TUKANG[0].name) && els.nav.innerHTML.includes('aria-current="page"'));

// One account, two roles
check("Home shows mode switch Cari Tukang / Jadi Tukang", els.main.innerHTML.includes(id["mode.homeowner"]) && els.main.innerHTML.includes(id["mode.tukang"])
  && id["mode.homeowner"] === "Cari Tukang" && id["mode.tukang"] === "Jadi Tukang");
location.hash = "#/profile"; R.render();
const prof = els.main.innerHTML;
check("Profile shows phone, logout and both role reputations",
  prof.includes("+62 812 0000 0000") && prof.includes(id["account.logout"]) && prof.includes("★ 4,8") && prof.includes("★ 4,6")
  && prof.includes(id["rep.homeowner"]) && prof.includes(id["rep.tukang"]) && prof.includes(`${id["rep.title"]} <span class="tag">${id.sim}</span>`));
const acc = A.getAccount();
check("reputation is stored per role", acc.reputation.homeowner.rating !== acc.reputation.tukang.rating && acc.reputation.homeowner !== acc.reputation.tukang);

// Routes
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

// Req 4: logout clears the session and shows login
A.logout();
location.hash = "#/profile"; R.render();
check("logout clears session and shows login", !("mytukang:session" in store) && els.main.innerHTML.includes(id["login.title"]) && els.nav.innerHTML === "");
check("logout keeps the local account data", JSON.parse(store["mytukang:accounts"])["+6281200000000"].reputation.tukang.rating === 4.6);
A.requestOtp(PHONE); A.verifyOtp(AUTH.demoOtpCode);
check("session expires after 12 months", A.isLoggedIn() && !A.isLoggedIn(Date.now() + 13 * 31 * 24 * 60 * MIN) && !("mytukang:session" in store));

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
