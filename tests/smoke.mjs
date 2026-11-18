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
const T = await import(at("lib/theme.js"));
const { hasIcon } = await import(at("components/icons.js"));
const { formatDate } = await import(at("lib/format.js"));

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
check("login shows sim label and no-SMS note", loginHtml.includes(`<span class="tag sim">${id.sim}</span> ${id["login.noSms"]}`));
click("lang");
check("language toggle works on login (en)", root.lang === "en" && els.main.innerHTML.includes(en["login.title"]));
click("lang");
T.toggleTheme(); R.render();
check("dark mode applies on login", root.dataset.theme === "dark");
T.toggleTheme(); R.render();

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
location.hash = "#/profile"; R.render();
check("old #/profile link opens Akun with the role switch and its confirmation sheet",
  els.main.innerHTML.includes(`<h1>${id["account.hubTitle"]}</h1>`) && els.main.innerHTML.includes('data-open-sheet="role-sheet"')
  && els.main.innerHTML.includes(id["roleSwitch.text.tukang"]) && els.main.innerHTML.includes('data-confirm="switch-role"'));
const prof = els.main.innerHTML;
// Homeowner reputation comes from the account; tukang reputation from the shown tukang profile (t03, 4.8).
check("Profile shows phone, logout and both role reputations",
  prof.includes("+62 812 0000 0000") && prof.includes(id["account.logout"]) && prof.includes("<strong>4,8</strong>")
  && prof.includes(`52 ${id["rep.reviews"]}`) && prof.includes(`6 ${id["rep.reviews"]}`)
  && prof.includes(id["rep.homeowner"]) && prof.includes(id["rep.tukang"]) && prof.includes(`${id["rep.title"]} <span class="tag sim">${id.sim}</span>`));
const acc = A.getAccount();
check("reputation is stored per role", acc.reputation.homeowner.rating !== acc.reputation.tukang.rating && acc.reputation.homeowner !== acc.reputation.tukang);

// ---- P2 two-roles-profile -------------------------------------------------
const PR = await import(at("lib/profile.js"));
const ST = await import(at("lib/store.js"));
const { SKILLS } = await import(at("data/skills.js"));
const { ROLE_LADDER, byId } = await import(at("data/tukang.js"));
const { DEMO_HOMEOWNER } = await import(at("data/account.js"));
const { BEGINNER } = await import(at("lib/config.js"));
const SIM = `<span class="tag sim">${id.sim}</span>`;
const count = (s, sub) => s.split(sub).length - 1;
const beginnerTag = (dict) => `<span class="tag">${dict["badge.beginner_verified"]}</span>`;

// Req 6: one tap. The switch is the first control on Profile, a plain button per role.
check("Akun starts with the role switch", prof.indexOf('data-open-sheet="role-sheet"') > -1
  && prof.indexOf('data-open-sheet="role-sheet"') < prof.indexOf(DEMO_HOMEOWNER.name));
check("logout asks for confirmation naming the account",
  prof.includes('data-open-sheet="logout-sheet"') && prof.includes(id["logout.text"].replace("{phone}", "+62 812 0000 0000")));

// Req 1 (homeowner): name, desa/kecamatan, job history, ratings given
check("homeowner profile: name, desa and kecamatan",
  prof.includes(`<h2>${DEMO_HOMEOWNER.name}</h2>`) && prof.includes("Desa Sukamaju, Kecamatan Cibitung"));
check("homeowner profile: job history with tukang names and sim label",
  prof.includes(`${id["hp.jobsTitle"]} ${SIM}`) && DEMO_HOMEOWNER.jobs.every((j) => prof.includes(byId(j.tukangId).name)));
check("homeowner profile: ratings given (average ★ 4,7 of 6) with sim label",
  prof.includes(`${id["hp.ratingsTitle"]} ${SIM}`) && prof.includes("<strong>4,7</strong>") && count(prof, 'class="stars"') === 6);
check("homeowner profile hides tukang-only parts", !prof.includes(id["tp.teamTitle"]) && !prof.includes('data-action="pick-tukang"'));

// Switch role (what the tap does), then the tukang profile
ST.setRole("tukang"); R.render();
let tp = els.main.innerHTML;
const joko = byId("t03");
check("default tukang profile is the team lead (t03)", PR.getProfileTukangId() === "t03" && tp.includes(`<h2>${joko.name}</h2>`));
check("tukang profile: photo, name, Terverifikasi badge",
  tp.includes(`class="avatar lg" role="img" aria-label="${id["profile.photo"]}"`) && tp.includes(`${id["tp.verified"]}</span>`) && id["tp.verified"] === "Terverifikasi");
// Req 2: several skills as a list, all from the catalog
check(`tukang profile: ${joko.skills.length} skills as a list`,
  tp.includes(`Keahlian (${joko.skills.length})`) && joko.skills.every((k) => tp.includes(`<li>${id["skill." + k]}</li>`)));
check("every tukang has 2+ skills, all from the catalog", TUKANG.every((x) => x.skills.length >= 2 && x.skills.every((k) => SKILLS.includes(k))));
check("tukang profile: work area, daily rate, hours, overtime rate",
  tp.includes("Jakarta Timur, Bekasi") && tp.includes("Rp300.000") && tp.includes("08.00–17.00") && tp.includes("Rp45.000") && tp.includes(id["card.perHour"]));
check("tukang profile: rating and leaderboard rank (sim)",
  tp.includes("<strong>4,8</strong>") && tp.includes(`${id["tp.rank"]} ${SIM}`) && tp.includes("#3 dari 11"));
// Req 4
check("role ladder has 5 steps, current one marked",
  ROLE_LADDER.length === 5 && ["Mandor", "Kepala Tukang", "Tukang", "Setengah tukang"].every((r) => tp.includes(r)) && tp.includes("Kenek")
  && count(tp, 'aria-current="step"') === 1 && tp.includes(`aria-current="step"><strong>${id["role.builder"]}</strong>`));
check("team list: Eko registered, Wawan not registered",
  tp.includes("<h3>Eko Prasetyo</h3>") && tp.includes(id["tp.registered"]) && tp.includes("<h3>Wawan Saputra</h3>")
  && tp.includes(id["tp.notRegistered"]) && tp.includes('data-open-tukang="t04"'));
check("verification path 'Berpengalaman Terverifikasi' (sim)", tp.includes(`${id["tp.verifyTitle"]} ${SIM}`) && tp.includes("<strong>Berpengalaman Terverifikasi</strong>"));
check("BPJS Ketenagakerjaan BPU (JKK+JKM) status", tp.includes("BPJS Ketenagakerjaan BPU (JKK+JKM)") && tp.includes(`<strong>${id["bpjs.active"]}</strong>`));
check("offline portfolio: past work photos and confirmed references",
  tp.includes(id["tp.offline"]) && tp.includes("3 foto") && tp.includes("2 foto") && !tp.includes('class="photo"') && tp.includes(id["portfolio.title.t03-2"])
  && tp.includes(`${id["tp.refsTitle"]} ${SIM}`) && tp.includes("0812 •••• 1301") && !tp.includes("0812-0000-1301") && tp.includes(id["tp.confirmed"]));
check("demo profile picker is labelled sim and lists all 12", tp.includes(`${id["tp.pickerLabel"]} ${SIM}`) && count(tp, "<option ") === 12);
check("team lead is not a beginner", !tp.includes(beginnerTag(id)) && !tp.includes(id["tp.beginnerTitle"]));
check("no raw-array markers on tukang profile", !/\['|\["|\[object|undefined|NaN/.test(tp));

// The kenek of the pair points back to the lead
PR.setProfileTukangId("t04"); R.render(); tp = els.main.innerHTML;
check("seed team pair: t03 lists t04, t04.teamWith = t03", joko.team.some((m) => m.tukangId === "t04") && byId("t04").teamWith === "t03");
check("kenek profile shows the lead's team and its ladder step",
  tp.includes(`Kenek tetap di tim ${joko.name}`) && tp.includes('data-open-tukang="t03"') && tp.includes(`aria-current="step"><strong>${id["role.helper"]}</strong>`));

// SKK path, and SKK is not mandatory
PR.setProfileTukangId("t01"); R.render();
check("SKK path shows 'SKK Terverifikasi'", els.main.innerHTML.includes("<strong>SKK Terverifikasi</strong>"));
check("SKK is not mandatory: verified tukang without SKK exist", TUKANG.some((x) => PR.isVerified(x) && x.verification.path === "experience"));

// Pemula — Terverifikasi
const fajar = byId("t12");
PR.setProfileTukangId("t12"); R.render(); tp = els.main.innerHTML;
check("seed has exactly one 'Pemula — Terverifikasi' tukang, verified without SKK",
  TUKANG.filter(PR.isBeginner).length === 1 && PR.isBeginner(fajar) && fajar.verification.path === "experience" && id["badge.beginner_verified"] === "Pemula — Terverifikasi");
check("Pemula profile shows the label, progress 0 of 3 (sim), unranked",
  tp.includes(beginnerTag(id)) && tp.includes(`${id["tp.beginnerTitle"]} ${SIM}`) && tp.includes(`0 dari ${BEGINNER.graduateJobs}`) && tp.includes(id["tp.unranked"])
  && tp.includes('data-action="sim-job"'));
check("tukang profile carries 5+ sim labels", count(tp, SIM) >= 5);

// Req 5: label removed automatically after 3 jobs with good ratings
const homeBefore = JSON.stringify(A.getAccount().reputation.homeowner);
PR.addDemoJob("t12", 2);
check("a poorly rated job does not count", PR.goodJobCount(fajar) === 0 && PR.isBeginner(fajar));
PR.addDemoJob("t12", 5); PR.addDemoJob("t12", 5);
check("2 good jobs: label still shown", PR.isBeginner(fajar) && (R.render(), els.main.innerHTML.includes(beginnerTag(id))));
PR.addDemoJob("t12", 5);
R.render(); tp = els.main.innerHTML;
check("3rd good job removes the label on Profile", !PR.isBeginner(fajar) && !tp.includes(beginnerTag(id)) && tp.includes(id["tp.beginnerDone"].replace("{badge}", id["badge.beginner_verified"]).replaceAll('"', "&quot;"))
  && !tp.includes('data-action="sim-job"'));
check("tukang rating and rank now come from the jobs", tp.includes("<strong>4,3</strong>") && !tp.includes(id["tp.unranked"]));
const { tukangCard } = await import(at("components/tukang-card.js"));
check("label also gone from the tukang card (Home)", !tukangCard(fajar).includes(beginnerTag(id)) && tukangCard(fajar).includes('<strong>4,3</strong> <span class="meta">(4)</span>'));
// Req 3: the tukang side changed, the homeowner side did not
check("tukang jobs never change homeowner reputation", JSON.stringify(A.getAccount().reputation.homeowner) === homeBefore);
ST.setRole("homeowner"); location.hash = "#/profile"; R.render();
check("homeowner view after switching back: homeowner ★ 4,8 (6), tukang side from t12 ★ 4,3 (4)",
  els.main.innerHTML.includes(`6 ${id["rep.reviews"]}`) && els.main.innerHTML.includes("<strong>4,3</strong>") && els.main.innerHTML.includes(`4 ${id["rep.reviews"]}`));
PR.resetDemoJobs("t12");
check("reset brings the beginner label back (Profile data and card)", PR.isBeginner(fajar) && tukangCard(fajar).includes(beginnerTag(id)));

// English
ST.setRole("tukang"); PR.setProfileTukangId("t03"); location.hash = "#/profile"; R.render();
click("lang"); tp = els.main.innerHTML;
check("tukang profile in English", tp.includes("Experienced Verified") && tp.includes(en["tp.teamTitle"]) && tp.includes("08:00–17:00")
  && tp.includes("#3 of 11") && tp.includes("<li>Tiling</li>") && !tp.includes(id["tp.teamTitle"]) && !tp.includes(id["tp.pickerNote"]));
ST.setRole("homeowner"); R.render();
check("homeowner profile in English", els.main.innerHTML.includes("Sukamaju village, Cibitung district") && els.main.innerHTML.includes(en["hp.jobsTitle"])
  && !els.main.innerHTML.includes(id["hp.jobsTitle"]));
click("lang");

// Demo data is fake
check("all reference phone numbers are fake demo numbers (0812-0000-xxxx)",
  TUKANG.flatMap((x) => x.references).every((r) => /^0812-0000-\d{4}$/.test(r.phone)));
check("no Indonesian honorifics or UI words in seed data",
  !/"(Ibu|Bapak|Pak|Bu) |Terverifikasi|Pemula/.test(readFileSync(new URL("../data/tukang.js", import.meta.url), "utf8") + readFileSync(new URL("../data/account.js", import.meta.url), "utf8")));
location.hash = "#/profile"; R.render();

// Routes
for (const h of ["#/home", "#/search", "#/search?trade=tiling", "#/orders", "#/chat", "#/account", "#/settings", "#/worker/t03", "#/book/t03", "#/profile", "#/zzz", ""]) {
  location.hash = h; R.render();
  check(`route ${h || "(empty)"}`, els.main.innerHTML.length > 50 && els.nav.innerHTML.includes('aria-current="page"'));
}

// Theme and language
location.hash = "#/home"; R.render();
check("default theme light", root.dataset.theme === "light");
T.toggleTheme(); R.render();
check("toggle -> dark, saved", root.dataset.theme === "dark" && store["mytukang:theme"] === '"dark"');
T.toggleTheme(); R.render();
check("toggle -> light", root.dataset.theme === "light");
// Tukang card skills: clean joined text, no raw-array markers, in both languages.
const skillsText = (dict, t) => t.skills.slice(0, 3).map((k) => dict[`skill.${k}`]).join(" · ");
const cardSkillsCheck = (lang, dict) => {
  const html = els.main.innerHTML;
  const shown = rankNearby(TUKANG, DEMO_HOMEOWNER.city).slice(0, 5);
  const expected = shown.map((t) => skillsText(dict, t));
  check(`card skills (${lang}) are joined with " · "`, expected.every((e) => e.includes(" · ") && html.includes(`<p class="skills">${e}</p>`)));
  check(`card skills (${lang}) have no raw-array markers`, !/\['|\["|\[object|undefined/.test(html));
};
const { rankNearby } = await import(at("lib/search.js"));
check("default language id", root.lang === "id" && els.nav.innerHTML.includes(id["nav.home"]) && els.main.innerHTML.includes(id["role.foreman"]));
cardSkillsCheck("id", id);
click("lang");
check("toggle -> en, saved", root.lang === "en" && store["mytukang:lang"] === '"en"' && els.nav.innerHTML.includes("Home")
  && els.main.innerHTML.includes(en["home.ask"]) && els.main.innerHTML.includes("Foreman") && els.main.innerHTML.includes("Tiling"));
check("home en shows English city", els.main.innerHTML.includes("Bekasi") && !els.main.innerHTML.includes(id["city.east_jakarta"]));
cardSkillsCheck("en", en);
for (const h of ["#/orders", "#/account", "#/settings", "#/search", "#/chat", "#/worker/t03", "#/book/t03"]) {
  location.hash = h; R.render();
  check(`route ${h} in English has no Indonesian copy`, !els.main.innerHTML.includes(id["orders.emptyTitle"]) && !els.main.innerHTML.includes(id["roleCard.current"])
    && !els.main.innerHTML.includes(id["settings.halloweenText"]) && !els.main.innerHTML.includes(id["home.protectText"]) && !els.main.innerHTML.includes(id["book.ruleScope"]));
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
  TUKANG.length === 12 && TUKANG.filter((t) => t.badge).length === 1 && TUKANG.filter((t) => t.team.length).length === 1
  && TUKANG.filter((t) => t.teamWith).length === 1);
check(`stores ${S.STORES.length}, prices ${P.PRICES.length}, holidays ${H.HOLIDAYS.length}`,
  S.STORES.length === 3 && P.PRICES.every((p) => p.updatedAt && P.TIERS.every((t) => p[t]))
  && H.HOLIDAYS.some((h) => h.date.startsWith("2026")) && H.HOLIDAYS.some((h) => h.date.startsWith("2027")));

// Every i18n key referenced by seed data exists in BOTH dictionaries.
const need = new Set();
const { ROLE_LADDER: LADDER } = await import(at("data/tukang.js"));
const { SKILLS: CATALOG } = await import(at("data/skills.js"));
LADDER.forEach((r) => need.add(`role.${r}`));
CATALOG.forEach((s) => need.add(`skill.${s}`));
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
const orphans = Object.keys(en).filter((k) => /^(city|portfolio|store|price|holiday|skill|role|badge|tier)\./.test(k) && !need.has(k) && k !== "role.current");
check("no orphan seed keys", orphans.length === 0);
if (orphans.length) console.log("orphans:", orphans);
check("seed text differs between languages",
  ["store.name.s01", "holiday.new_year", "price.item.p01", "portfolio.title.t01-1"].every((k) => id[k] !== en[k]));
for (const k of ["store.name.s01", "holiday.independence", "price.item.p06", "portfolio.title.t03-1"]) console.log(`  ${k}: ${id[k]} | ${en[k]}`);

// ---- guided-posting ---------------------------------------------------------
const PO = await import(at("lib/posting.js"));
const ES = await import(at("lib/estimate.js"));
const { PROBLEMS } = await import(at("data/problems.js"));
const go = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
A.requestOtp(PHONE); A.verifyOtp(AUTH.demoOtpCode); ST.setRole("homeowner");
delete store["mytukang:postDrafts"]; delete store["mytukang:posts"];
check("8 everyday problems, each with a Lucide icon and catalog skills",
  PROBLEMS.length === 8 && PROBLEMS.every((p) => hasIcon(p.icon) && p.skills.every((k) => CATALOG.includes(k))));
check("every problem has a matching seeded tukang", PROBLEMS.every((p) => PO.matchTukang(p).length >= 1));
check("every problem materials exist in the price list", PROBLEMS.every((p) => p.materials.every((m) => P.PRICES.some((x) => x.id === m.price))));
const postKeys = ["post.title", "post.ask", "post.saved", "posted.title", "posted.more", ...PROBLEMS.flatMap((p) => [
  `post.problem.${p.id}`, `post.qty.${p.id}`,
  ...(p.fields.includes("size") ? [`post.sizeLabel.${p.id}`] : []),
  ...(p.fields.includes("points") ? [`post.pointsLabel.${p.id}`, `post.points.${p.id}.one`, `post.points.${p.id}.other`, `post.art.points.${p.id}`] : []),
])];
check(`post copy exists in id and en (${postKeys.length} keys checked)`, postKeys.every((k) => k in id && k in en));

// Req 1: Home search bar and Cari open the problem choices
let h = go("#/home");
check("Home search bar opens Cari", h.includes('<a class="search" href="#/search"'));
h = go("#/search");
check("Cari shows 8 big problem choices and the name of each", count(h, 'class="choice"') === 8 && PROBLEMS.every((p) => h.includes(`href="#/post/${p.id}"`) && h.includes(id[`post.problem.${p.id}`])));
check("choices include roof, painting, drain and door", ["leaking_roof", "wall_painting", "clogged_drain", "broken_door"].every((k) => h.includes(id["post.problem." + k])));
check("Cari keeps the search bar and trade chips; a query still shows plain results",
  h.includes("data-search") && !go("#/search?q=cat").includes('class="choice"') && go("#/search?trade=tiling").includes("trade=tiling"));
check("Cari has no draft card before any draft", !go("#/search").includes("draft-card"));

// Req 2: photo, then measurements, with example pictures
h = go("#/post/wall_painting");
check("choosing a problem starts at the photo step and saves a draft at once", h.includes("data-photo") && PO.getDraft("wall_painting").step === "photo");
check("photo step has an example picture and one primary button", h.includes('class="art"') && count(h, 'class="btn"') === 1);
h = go("#/post/wall_painting?step=measure");
check("painting asks rooms, size and floors, each with an example picture", count(h, 'class="card field"') === 3 && count(h, 'class="art"') === 3 && h.includes(id["post.field.rooms"]) && h.includes(id["post.field.floors"]));
check("drain asks points and floors only (no length x width)", (() => { const d = go("#/post/clogged_drain?step=photo"); const m = go("#/post/clogged_drain?step=measure"); return d && count(m, 'class="card field"') === 2 && m.includes(id["post.pointsLabel.clogged_drain"]) && !m.includes(id["post.field.length"]); })());

// Req 3: checkable summary
PO.setAnswers("wall_painting", { rooms: 3, length: 4, width: 5 });
h = go("#/post/wall_painting?step=review");
const labelsId = ["jobType", "size", "scale", "duration", "materials", "wage", "total"].map((k) => id["post.sum." + k]);
check("summary has the 7 lines: job type, size, scale, duration, materials, wage range, total", count(h, 'class="sumrow"') === 7 && labelsId.every((l) => h.includes(`<span class="k">${l}</span>`)));
check("summary is labelled SIMULASI with the price date and says it is not a quote", h.includes(`${id["post.summaryTitle"]} ${SIM}`) && h.includes(formatDate("2026-10-15", "id")) && h.includes(id["post.simNote"].split(": ")[1]));
const est = ES.estimate(PROBLEMS.find((p) => p.id === "wall_painting"), { rooms: 3, length: 4, width: 5 });
check("summary shows the computed total, wage range and 3 x 4 x 5 walls = 162 m2",
  est.units === 162 && h.includes(`Rp${est.totalMid.toLocaleString("id-ID")}`) && est.totalLow <= est.totalMid && est.totalMid <= est.totalHigh);
check("nothing is ticked and Publish is refused until every line is ticked", count(h, " checked>") === 0 && PO.publish("wall_painting") === null && PO.getPosts().length === 0);
PO.setChecked("wall_painting", "jobType", true); PO.setChecked("wall_painting", "size", true); PO.setChecked("wall_painting", "scale", true);
check("ticks are saved and 4 lines remain", PO.unchecked(PO.getDraft("wall_painting")).length === 4);
PO.setAnswers("wall_painting", { rooms: 2 });
check("changing a measurement clears the dependent ticks", PO.unchecked(PO.getDraft("wall_painting")).length === 6 && PO.getDraft("wall_painting").checked.jobType === true);

// Req 4: the draft survives closing the app (fresh module instances read the same storage)
PO.setAnswers("wall_painting", { rooms: 4 }); PO.setStep("wall_painting", "review");
const PO2 = await import(at("lib/posting.js") + "?reopen");
check("reopened app reads the same draft: answers and step", PO2.getDraft("wall_painting").answers.rooms === 4 && PO2.getDraft("wall_painting").step === "review");
h = go("#/home");
check("Home and Cari show 'continue your job' with the step", h.includes("draft-card") && h.includes(id["post.draftText"].replace("{job}", id["post.problem.wall_painting"]).replace("{n}", "4").replace("{total}", "4").split(".")[0]) && go("#/search").includes("draft-card"));
h = go("#/post/wall_painting");
check("opening the problem resumes at the saved step", h.includes("data-publish-error"));
check("a second problem keeps the first draft (one draft per problem)", (go("#/post/broken_door"), ["wall_painting", "clogged_drain", "broken_door"].every((k) => PO.draftProblems().includes(k))));
store["mytukang:postDrafts"] = JSON.stringify({ broken_door: { step: "zz", answers: { points: "x" }, photo: "http://x", checked: { total: 1 } }, nope: {} });
check("a corrupt stored draft is repaired, not thrown", (() => { const d = PO.getDraft("broken_door"); return d.step === "photo" && d.photo === null && d.answers.points === 1 && !PO.getDraft("nope"); })());
check("photo only accepts image data URLs", PO.setPhoto("broken_door", "javascript:alert(1)") && PO.getDraft("broken_door").photo === null
  && PO.setPhoto("broken_door", "data:image/jpeg;base64,AAAA") && PO.getDraft("broken_door").photo === "data:image/jpeg;base64,AAAA");
PO.clearDraft("broken_door");

// Req 8: publish and show matching tukang
for (const k of PO.SUMMARY_ITEMS) PO.setChecked("wall_painting", k, true);
const post = PO.publish("wall_painting");
check("publishing saves the post with an estimate snapshot and deletes the draft", post && PO.getPost(post.id).estimate.totalMid > 0 && PO.getDraft("wall_painting") === null && post.status === "open");
h = go("#/posted/" + post.id);
const matched = PO.matchTukang(PROBLEMS.find((p) => p.id === "wall_painting"));
check("success screen lists the matching painters, linked to the worker profile",
  matched.length === 2 && matched.every((x) => h.includes(`href="#/worker/${x.id}?post=${post.id}"`) && h.includes(x.name)) && h.includes("hw-ghost") && h.includes("hw-pumpkin"));
check("success screen links to the existing search with the skill word", h.includes(`href="#/search?q=${encodeURIComponent(id["skill.painting"])}"`));
h = go(`#/worker/t07?post=${post.id}`);
check("worker profile opened from the matches goes back to them", h.includes(`href="#/posted/${post.id}"`) && h.includes(id["worker.backToMatches"]));
check("worker profile without ?post= still goes Home", go("#/worker/t07").includes('class="link back" href="#/home"'));
check("unknown job and unknown problem show an empty state with one action",
  go("#/posted/zzz").includes(id["posted.missingTitle"]) && go("#/post/zzz").includes(id["post.notFoundTitle"]));
check("post routes keep the Cari tab active and the 5-item nav", (go("#/post/leaking_roof"), els.nav.innerHTML.includes('href="#/search" aria-current="page"') && count(els.nav.innerHTML, "<a ") === 5));

// English
click("lang");
h = go("#/search");
check("Cari in English", PROBLEMS.every((p) => h.includes(en[`post.problem.${p.id}`])) && !h.includes(id["post.ask"]));
go("#/post/leaking_roof?step=review");
check("summary in English, 2.5 style numbers", els.main.innerHTML.includes(en["post.sum.wage"]) && !els.main.innerHTML.includes(id["post.sum.wage"]) && els.main.innerHTML.includes("4 × 3 m"));
click("lang");
check("guided-posting files are cached offline", (() => { const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  return ["lib/estimate.js", "lib/posting.js", "lib/photo.js", "pages/post.js", "pages/posted.js", "components/problem-grid.js", "components/post-art.js", "data/problems.js"].every((f) => sw.includes(`"${f}"`)); })());

process.exit(ok ? 0 : 1);
