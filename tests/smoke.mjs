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
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const S = await import(at("data/stores.js"));
const P = await import(at("data/prices.js"));
const H = await import(at("data/holidays.js"));
const A = await import(at("lib/auth.js"));
const { AUTH } = await import(at("lib/config.js"));
const { readFileSync, readdirSync } = await import("node:fs");
const T = await import(at("lib/theme.js"));
const { hasIcon } = await import(at("components/icons.js"));
const { formatDate, formatDay, rupiah: rupiahFmt } = await import(at("lib/format.js"));

let ok = true;
const tfill = (s, v) => Object.entries(v).reduce((a, [k, x]) => a.split(`{${k}}`).join(String(x)), s);
let nOk = 0, nFail = 0;
const check = (name, cond) => { console.log(cond ? "OK  " : "FAIL", name); ok = ok && cond; if (cond) nOk++; else nFail++; };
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
const PHONE = "0812 0000 1234"; // fake demo number
R.start();
// Palette + welcome brief (22 Nov 2026): logged out, every hash shows the welcome face; Masuk opens the phone step.
for (const h of ["#/home", "#/profile", ""]) {
  location.hash = h; R.render();
  check(`logged out ${h || "(empty)"} shows the welcome face, no nav`, els.main.innerHTML.includes("data-welcome-face") && els.main.innerHTML.includes(id["welcome.headline"]) && els.nav.innerHTML === "");
}
const faceHtml = els.main.innerHTML;
check("welcome face: Coba demo, Masuk · Daftar, DEMO + SIMULASI small print, no form", faceHtml.includes(`>${id["welcome.demo"]}</button>`) && faceHtml.includes('href="#/home?entry=signin"') && faceHtml.includes('href="#/home?entry=signup"')
  && faceHtml.includes(`<p class="simbox-pills"><span class="demo">${id["app.demo"]}</span><span class="sim">${id.sim}</span></p>`) && !faceHtml.includes("<form"));
location.hash = "#/home?entry=signin"; R.render();
const loginHtml = els.main.innerHTML;
check("login asks for phone only (no email, no password field)", loginHtml.includes('type="tel"') && !/type="(email|password)"/.test(loginHtml));
check("login shows the standard simbox notice (K-24)", loginHtml.includes(`<div class="callout simbox sec"><p class="simbox-pills"><span class="sim">${id.sim}</span></p><p class="simbox-text">${id["login.noSms"]} ${id["login.noPassword"]}</p></div>`));
click("lang");
check("language toggle works on login (en)", root.lang === "en" && els.main.innerHTML.includes(en["welcome.signin"]) && els.main.innerHTML.includes(en["login.sub"]));
click("lang");
location.hash = "#/home?entry=signup"; R.render();
check("Daftar: the phone step headed as registration, with the new-number line", els.main.innerHTML.includes(`<h1 class="sec">${id["welcome.signup"]}</h1>`) && els.main.innerHTML.includes(`<p class="hint" data-signup-note>${id["login.signup.note"]}</p>`) && els.main.innerHTML.includes('id="phone-form"'));
location.hash = "#/home";
T.setAppearance("gelap"); R.render();
check("Gelap applies on login", root.dataset.appearance === "gelap" && root.dataset.theme === "dark");
T.setAppearance("biru"); R.render();

// Phone validation
check("normalizePhone accepts 08, 62, +62 forms",
  A.normalizePhone("0812-0000-0000") === "+6281200000000" && A.normalizePhone("62 812 0000 0000") === "+6281200000000"
  && A.normalizePhone("+6281200001234") === "+6281200001234");
check("normalizePhone rejects non-Indonesian or short numbers",
  [null, "", "12345", "0212345678", "+1 555 0100", "0812", "abc"].every((v) => A.normalizePhone(v) === null));
check("invalid phone does not start OTP", !A.requestOtp("12345").ok && A.getOtp() === null);

// Req 1: OTP screen with the exact simulation line
const t0 = Date.now();
check("valid phone starts OTP", A.requestOtp(PHONE, t0).ok);
R.render();
const otpHtml = els.main.innerHTML;
const simLine = `<strong><span class="nowrap">${AUTH.demoOtpCode}</span></strong> — ${id["otp.demoCode"]}.`;
check("OTP screen shows the demo code in the standard simbox (K-24)",
  otpHtml.includes(`<div class="callout simbox warn sec"><p class="simbox-pills"><span class="sim">${id.sim}</span></p>`) && otpHtml.includes(simLine));
check("OTP screen has 6-digit numeric input", otpHtml.includes('maxlength="6"') && otpHtml.includes('autocomplete="one-time-code"') && otpHtml.includes('inputmode="numeric"'));
check("OTP screen warns never to share the code, including staff", otpHtml.includes(id["otp.warning"]) && /staf/.test(id["otp.warning"]) && /staff/.test(en["otp.warning"]));
click("lang");
check("OTP screen in English", els.main.innerHTML.includes(`<strong><span class="nowrap">123456</span></strong> — ${en["otp.demoCode"]}.`) && els.main.innerHTML.includes(en["otp.warning"]));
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
check("session stored in localStorage for 12 months", sess.phone === "+6281200001234" && sess.expiresAt === twelve.getTime());
check("still logged in after 11 months", A.isLoggedIn(sess.createdAt + 335 * 24 * 60 * MIN));
check("OTP challenge cleared after login", !("mytukang:otp" in store));

// Req 3: close and reopen (fresh module instances read the same localStorage)
const A2 = await import(at("lib/auth.js") + "?reopen");
check("reopened app is still logged in without OTP", A2.isLoggedIn() && A2.getAccount().phone === "+6281200001234");
location.hash = "#/home"; R.render();
check("reopened app shows Rumah with the house menu and the plain list", els.main.innerHTML.includes("data-house") && els.main.innerHTML.includes('class="tr-list"') && els.nav.innerHTML.includes('aria-current="page"'));

// One account, two roles
// Spec design-audit R3: Akun is an index; the profile parts moved unchanged to
// its sub-pages. acct() reads the index plus every sub-page of the active role
// (the same content the old single page showed) and ends on the index.
// Direction C (design §10.6): "reputation" is merged into Penilaian Pemilik
// (owner, "ratings") and Profil saya (worker, "work"); "protection" and
// "strikes" are new sub-pages.
const acct = () => {
  const role = JSON.parse(store["mytukang:role"] || '"homeowner"');
  const out = (role === "tukang" ? ["", "history", "work", "strikes", "about", "security"] : ["", "history", "ratings", "protection", "about", "security"])
    .map((sec) => { location.hash = "#/account" + (sec ? "/" + sec : ""); R.render(); return els.main.innerHTML; });
  location.hash = "#/account"; R.render();
  return out.join("\n");
};
location.hash = "#/profile"; R.render();
check("old #/profile link opens Akun with the role switch and its confirmation sheet",
  els.top.innerHTML.includes(`<span class="title">${id["nav.account"]}</span>`) && els.main.innerHTML.includes('data-open-sheet="role-sheet"')
  && els.main.innerHTML.includes(id["roleSwitch.text.tukang"]) && els.main.innerHTML.includes('data-confirm="switch-role"'));
const prof = acct();
// Homeowner reputation is the fact record (Final AD-12; owner decision 22 Nov 2026: no homeowner
// stars); tukang reputation comes from the shown tukang profile (t03, 4.8 from 52 reviews).
const ownerRec = (h) => h.slice(h.indexOf("data-owner-record"), h.indexOf("</span>\n</span>", h.indexOf("data-owner-record")));
// K-01 (combined fix session 2): Akun shows the number masked.
check("Profile shows the masked phone, logout, the homeowner fact record and the tukang stars",
  prof.includes("+62 812-••••-1234") && !prof.includes("+62 812 0000 1234") && prof.includes(id["account.logout"]) && prof.includes("<strong>4,8</strong>")
  && prof.includes(`52 ${id["rep.reviews"]}`) && !prof.includes(`6 ${id["rep.reviews"]}`)
  && prof.includes("Bayar tepat waktu 6 dari 6") && prof.includes("5 dari 6 pekerjaan terakhir menyediakan makan") && prof.includes("Membatalkan 0× dalam 90 hari")
  && !/star|<strong>/.test(ownerRec(prof))
  && prof.includes(id["rep.homeowner"]) && prof.includes(id["rep.tukang"]) && prof.includes(`<h2 class="grow">${id["rep.title"]}</h2><span class="sim">${id.sim}</span>`));
const acc = A.getAccount();
check("reputation is stored per role: stars for the tukang side only", acc.reputation.tukang.rating === 4.6 && !("homeowner" in acc.reputation));

// ---- P2 two-roles-profile -------------------------------------------------
const PR = await import(at("lib/profile.js"));
const ST = await import(at("lib/store.js"));
const { SKILLS } = await import(at("data/skills.js"));
const { ROLE_LADDER, byId } = await import(at("data/tukang.js"));
const { DEMO_HOMEOWNER } = await import(at("data/account.js"));
const { BEGINNER } = await import(at("lib/config.js"));
const SIM = `<span class="tag sim">${id.sim}</span>`;
const CSIM = `<span class="sim">${id.sim}</span>`;
// A confirmation sheet is its own hidden dialog with its own one filled confirm (Direction C, components/sheet.js).
const noSheets = (h) => h.replace(/<div class="sheet-wrap"[\s\S]*?<\/button>\n<\/div>\n<\/div>/g, "");
const count = (s, sub) => s.split(sub).length - 1;
const tf_ = (tpl, v) => Object.entries(v).reduce((a, [k, x]) => a.split(`{${k}}`).join(String(x)), tpl);

// Req 6: one tap. The switch is the first control on Profile, a plain button per role.
// Direction C (mockup account.html): the identity head, then the switch as the first index row.
check("Akun starts with the role switch", prof.indexOf('data-open-sheet="role-sheet"') > -1
  && prof.indexOf(DEMO_HOMEOWNER.name) < prof.indexOf('data-open-sheet="role-sheet"') && prof.indexOf('<ul class="surface idx sec" data-index><li class="on"><button type="button" class="rowlink" data-row="switch" data-open-sheet="role-sheet"') > -1);
check("logout asks for confirmation naming the account",
  prof.includes('data-open-sheet="logout-sheet"') && prof.includes(id["logout.text"].replace("{phone}", "+62 812-••••-1234")));

// Req 1 (homeowner): name, desa/kecamatan, job history, ratings given
check("homeowner profile: name, desa and kecamatan",
  prof.includes(`<h1>${DEMO_HOMEOWNER.name}</h1>`) && prof.includes("Desa Margahayu Utara, Kecamatan Babakan Ciparay"));
check("homeowner profile: job history with tukang names and sim label",
  prof.includes(`${id["hp.jobsTitle"]}</h2>${CSIM}`) && DEMO_HOMEOWNER.jobs.every((j) => prof.includes(byId(j.tukangId).name)));
check("homeowner profile: ratings given (average ★ 4,7 of 6) with sim label",
  prof.includes(`${id["hp.ratingsTitle"]}</h2>${CSIM}`) && prof.includes("<strong>4,7</strong>") && count(prof, 'class="stars"') === 6);
check("homeowner profile hides tukang-only parts", !prof.includes(id["tp.teamTitle"]) && !prof.includes('data-action="pick-tukang"'));

// Switch role (what the tap does), then the tukang profile
ST.setRole("tukang"); R.render();
let tp = acct();
const joko = byId("t03");
check("default tukang profile is the team lead (t03)", PR.getProfileTukangId() === "t03" && tp.includes(`<h2>${joko.name}</h2>`));
// Direction C: the photo is the .face initials circle of the identity head; the verification is a .ctag on Profil saya.
check("tukang profile: photo, name, Terverifikasi badge",
  tp.includes(`class="face lg" role="img" aria-label="${id["profile.photo"]}"`) && tp.includes(`<h1>${joko.name}</h1>`) && tp.includes(`${id["tp.verified"]}</span>`) && id["tp.verified"] === "Terverifikasi");
// Req 2: several skills as a list, all from the catalog
// Direction C (brief §5b): the own work profile is the C profile; skills are .ctag tags under "Keahlian".
check(`tukang profile: ${joko.skills.length} skills as a list`,
  tp.includes(`<h2>${id["wcard.skillsTitle"]}</h2>`) && joko.skills.every((k) => tp.includes(`<span class="ctag">${id["skill." + k]}</span>`)));
check("every tukang has 2+ skills, all from the catalog", TUKANG.every((x) => x.skills.length >= 2 && x.skills.every((k) => SKILLS.includes(k))));
check("tukang profile: work area, daily rate, hours, overtime rate",
  tp.includes("Jakarta Timur, Bekasi") && tp.includes("Rp274.000") && tp.includes("08.00–17.00") && tp.includes("Rp45.000") && tp.includes(id["card.perHour"]));
// Keputusan Final v1.1 E-25: the profile shows only the leaderboard badge + the review rating.
// The Akun index row "Peringkatmu" is the tukang's own standing view (moved from Beranda,
// feature map §4.3), so the E-25 check reads the profile pages, not the index.
{ const pages = ["work", "history"].map((sec) => { location.hash = "#/account/" + sec; R.render(); return els.main.innerHTML; }).join("\n");
check("tukang profile: review rating and the leaderboard badge only (no rank cell)",
  pages.includes("<strong>4,8</strong>") && pages.includes("data-lb-badge") && pages.includes(id["lb.badgeOn"]) && !pages.includes("#1 dari 1") && !pages.includes('href="#/leaderboard?city=')); }
// P9 (spec leaderboard-escrow A1): the rank is per kabupaten/kota and skill, never national.
// Req 4
check("role ladder has 5 steps, current one marked",
  ROLE_LADDER.length === 5 && ["Mandor", "Kepala Tukang", "Tukang", "Setengah tukang"].every((r) => tp.includes(r)) && tp.includes("Kenek")
  && count(tp, 'aria-current="step"') === 1 && tp.includes(`aria-current="step"><strong>${id["role.builder"]}</strong>`));
check("team list: Eko registered, Wawan not registered",
  tp.includes("<h3>Eko Prasetyo</h3>") && tp.includes(id["tp.registered"]) && tp.includes("<h3>Wawan Saputra</h3>")
  && tp.includes(id["tp.notRegistered"]) && tp.includes('data-open-tukang="t04"'));
check("verification path 'Berpengalaman Terverifikasi' (sim)", tp.includes(`<h3>${id["wcard.checkedTitle"]}</h3>`) && tp.includes("<strong>Berpengalaman Terverifikasi</strong>") && tp.includes(id["wcard.noCrime"]));
check("BPJS Ketenagakerjaan BPU (JKK+JKM) status", tp.includes("BPJS Ketenagakerjaan BPU (JKK+JKM)") && tp.includes(`<strong>${id["bpjs.active"]}</strong>`));
check("offline portfolio: past work photos and confirmed references",
  tp.includes(id["tp.offline"]) && tp.includes("3 foto") && tp.includes("2 foto") && !tp.includes('class="photo"') && tp.includes(id["portfolio.title.t03-2"])
  && tp.includes(`${id["tp.refsTitle"]}</h2>${CSIM}`) && tp.includes("0812 •••• 1301") && !tp.includes("0812-0000-1301") && tp.includes(id["tp.confirmed"]));
const dpanel = (await import("../components/demo-panel.js")).demoPanel();
check(`demo profile picker lives in the demo panel only, labelled sim, lists all ${TUKANG.length}`, !tp.includes('data-action="pick-tukang"') && dpanel.includes(`${id["tp.pickerLabel"]} ${CSIM}`) && count(dpanel, "<option ") === TUKANG.length);
check("no raw-array markers on tukang profile", !/\['|\["|\[object|undefined|NaN/.test(tp));

// The kenek of the pair points back to the lead
PR.setProfileTukangId("t04"); tp = acct();
check("seed team pair: t03 lists t04, t04.teamWith = t03", joko.team.some((m) => m.tukangId === "t04") && byId("t04").teamWith === "t03");
check("kenek profile shows the lead's team and its ladder step",
  tp.includes(`Kenek tetap di tim ${joko.name}`) && tp.includes('data-open-tukang="t03"') && tp.includes(`aria-current="step"><strong>${id["role.helper"]}</strong>`));

// SKK path, and SKK is not mandatory
PR.setProfileTukangId("t01");
check("SKK path shows 'SKK Terverifikasi'", acct().includes("<strong>SKK Terverifikasi</strong>"));
check("SKK is not mandatory: verified tukang without SKK exist", TUKANG.some((x) => PR.isVerified(x) && x.verification.path === "experience"));

// No invented beginner label (Keputusan Final v1.1 defines only "Tukang Baru" E-25 and "Job Perdana" E-18).
const fajar = byId("t12");
PR.setProfileTukangId("t12"); tp = acct();
check("no invented beginner label: no BEGINNER config, no isBeginner, no Pemula text; a never-paid tukang shows Tukang Baru",
  BEGINNER === undefined && PR.isBeginner === undefined && TUKANG.every((x) => !x.badge) && !/Pemula|Beginner/.test(tp) && tp.includes(id["lb.new"]) && !tp.includes('data-action="sim-job"'));
check("tukang profile carries sim labels", count(tp, SIM) + count(tp, `<span class="sim">${id.sim}</span>`) >= 3);
const homeBefore = ownerRec(acct().replace(/[\s\S]*?(data-owner-record)/, "$1"));
PR.addDemoJob("t12", 2); PR.addDemoJob("t12", 5); PR.addDemoJob("t12", 5); PR.addDemoJob("t12", 5);
tp = acct();
check("tukang rating now comes from the jobs", tp.includes("<strong>4,3</strong>"));
// The pre-C tukang card is gone (Direction C P5): the public worker profile, the C place a homeowner reads the rating, shows the same rating.
const workerPage = (x) => { const was = location.hash; location.hash = "#/worker/" + x.id; R.render(); const h = els.main.innerHTML; location.hash = was; R.render(); return h; };
check("the public worker profile shows the same rating", workerPage(fajar).includes(`<b>4,3</b> ${id["wcard.ofReviews"].replace("{n}", 4)}`));
// Req 3: the tukang side changed, the homeowner side did not
check("tukang jobs never change the homeowner record", homeBefore.includes("Bayar tepat waktu 6 dari 6") && ownerRec(acct()) === homeBefore);
ST.setRole("homeowner"); location.hash = "#/profile"; R.render();
{ const h = acct();
check("homeowner view after switching back: the homeowner fact record, tukang side from t12 ★ 4,3 (4)",
  ownerRec(h) === homeBefore && h.includes("<strong>4,3</strong>") && h.includes(`4 ${id["rep.reviews"]}`)); }
PR.resetDemoJobs("t12");
check("reset clears the demo jobs", !workerPage(fajar).includes("<b>4,3</b>"));

// English
ST.setRole("tukang"); PR.setProfileTukangId("t03"); location.hash = "#/profile"; R.render();
click("lang"); tp = acct();
check("tukang profile in English", tp.includes("Experienced Verified") && tp.includes(en["tp.teamTitle"]) && tp.includes("08:00–17:00")
  && tp.includes(en["lb.badgeOn"]) && tp.includes('<span class="ctag">Tiling</span>') && !tp.includes(id["tp.teamTitle"]) && !tp.includes(id["tp.pickerNote"]));
ST.setRole("homeowner"); R.render();
{ const h = acct();
check("homeowner profile in English", h.includes("Margahayu Utara village, Babakan Ciparay district") && h.includes(en["hp.jobsTitle"])
  && !h.includes(id["hp.jobsTitle"])); }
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
  // Akun and Settings open from the header avatar, which then carries aria-current.
  // Docked nav on tab roots only (spec direction-c-implementation R17): a tab root marks its tab; a pushed screen has no nav.
  // Pushed screens show back + title in the header instead (design §10.3).
  // Akun is a pushed screen with back + title (mockup account.html header).
  const isRoot = ["#/home", "#/orders", "#/chat", "#/zzz", ""].includes(h);
  const pushedOk = els.nav.innerHTML === "" && els.nav.hidden && (h !== "#/settings" || els.top.innerHTML.includes('class="back" href="#/account"'))
    && (!["#/account", "#/profile"].includes(h) || (els.top.innerHTML.includes('class="back" href="#/home"') && els.top.innerHTML.includes(`<span class="title">${id["nav.account"]}</span>`)));
  check(`route ${h || "(empty)"}`, els.main.innerHTML.length > 50 && (isRoot ? (els.nav.innerHTML + els.top.innerHTML).includes('aria-current="page"') : pushedOk));
}

// Theme and language
location.hash = "#/home"; R.render();
delete store["mytukang:appearance"]; R.render();
check("first run with no saved choice: Kostum Halloween (owner decision 4.4)", root.dataset.appearance === "halloween" && root.dataset.halloween === "on");
T.setAppearance("gelap"); R.render();
check("Gelap -> saved, Halloween off", root.dataset.appearance === "gelap" && store["mytukang:appearance"] === '"gelap"' && root.dataset.halloween === "off");
T.setAppearance("hijau"); R.render();
check("Hijau -> light", root.dataset.theme === "light" && root.dataset.appearance === "hijau" && root.dataset.halloween === "off");
T.setAppearance("biru"); R.render();
check("Biru -> light", root.dataset.theme === "light" && root.dataset.appearance === "biru");
// The tukang cards live on Cari since Direction C (Rumah has the house; feature map §4.5).
// The pre-C tukang card (skills line) is gone (P5): the C worker card (components/match-card.js
// workerCard) names each tukang's trade in the reading language, with no raw-array markers.
const cardSkillsCheck = (lang, dict) => {
  location.hash = "#/search"; R.render();
  const html = els.main.innerHTML;
  const cards = html.split('<a class="wcard"').slice(1);
  check(`worker cards (${lang}) name each tukang's trade in ${lang}`, cards.length > 0 && cards.every((c) => {
    const tid = mainTrade(byId(c.match(/data-tukang="([^"]+)"/)[1]))?.id;
    const title = MCARD.tradeTitle(tid);
    return c.includes(`<span class="meta">${title}</span>`) && (!tid || title.toLowerCase().includes(dict["trade." + tid].toLowerCase()));
  }));
  check(`worker cards (${lang}) have no raw-array markers`, !/\['|\["|\[object|undefined|NaN/.test(html));
  location.hash = "#/home"; R.render();
};
const { mainTrade, rankNearby } = await import(at("lib/search.js"));
const MCARD = await import(at("components/match-card.js"));
check("default language id", root.lang === "id" && els.nav.innerHTML.includes(id["nav.orders"]) && els.main.innerHTML.includes(id["home.houseTitle"]));
cardSkillsCheck("id", id);
click("lang");
check("toggle -> en, saved", root.lang === "en" && store["mytukang:lang"] === '"en"' && els.nav.innerHTML.includes("Home")
  && els.main.innerHTML.includes(en["home.houseTitle"]) && els.main.innerHTML.includes(en["house.hint.painting"]));
check("home en shows English city", els.main.innerHTML.includes(en["city.kota_bandung"]) && !els.main.innerHTML.includes(id["city.kota_bandung"]));
cardSkillsCheck("en", en);
for (const h of ["#/orders", "#/account", "#/settings", "#/search", "#/chat", "#/worker/t03", "#/book/t03"]) {
  location.hash = h; R.render();
  check(`route ${h} in English has no Indonesian copy`, !els.main.innerHTML.includes(id["orders.emptyTitle"]) && !els.main.innerHTML.includes(id["roleCard.current"])
    && !els.main.innerHTML.includes(id["settings.contrastText"]) && !els.main.innerHTML.includes(id["home.protectText"]) && !els.main.innerHTML.includes(id["book.ruleScope"]));
}
click("lang");
check("toggle -> id", root.lang === "id");

// Req 4: logout clears the session and shows login (the face; Masuk = the returning sign-in step)
A.logout();
location.hash = "#/profile"; R.render();
check("logout shows the welcome face", els.main.innerHTML.includes("data-welcome-face"));
location.hash = "#/home?entry=signin"; R.render();
// This device has logged in before: the returning layout, the remembered side, no other-side button (owner decision 4.1).
check("logout clears session and shows the returning login", !("mytukang:session" in store) && els.main.innerHTML.includes(id["login.welcomeBack"]) && els.main.innerHTML.includes("data-returning") && !els.main.innerHTML.includes(id["side.go.tukang"]) && els.nav.innerHTML === "");
check("logout keeps the local account data", JSON.parse(store["mytukang:accounts"])["+6281200001234"].reputation.tukang.rating === 4.6);
A.requestOtp(PHONE); A.verifyOtp(AUTH.demoOtpCode);
check("session expires after 12 months", A.isLoggedIn() && !A.isLoggedIn(Date.now() + 13 * 31 * 24 * 60 * MIN) && !("mytukang:session" in store));

// Seed data
check("12 first seeds kept + 6 or more Bandung seeds in 2 domiciles (one on homecoming), no invented badge, 1 team pair",
  Array.from({ length: 12 }, (_, i) => "t" + String(i + 1).padStart(2, "0")).every((x) => TUKANG.some((t) => t.id === x))
  && TUKANG.filter((t) => ["kota_bandung", "kab_bandung"].includes(t.city)).length >= 6
  && new Set(TUKANG.filter((t) => ["kota_bandung", "kab_bandung"].includes(t.city)).map((t) => t.city)).size === 2
  && TUKANG.filter((t) => t.homecomingUntil).length === 1 && TUKANG.filter((t) => t.badge).length === 0 && TUKANG.filter((t) => t.team.length).length === 1
  && TUKANG.filter((t) => t.teamWith).length === 1);
check(`stores ${S.STORES.length}, prices ${P.PRICES.length}, holidays ${H.HOLIDAYS.length}`,
  S.STORES.length === 3 && P.PRICES.every((p) => p.sampledAt && p.city && p.source && P.TIERS.every((t) => Array.isArray(p.range[t]) && p.range[t][0] <= p.range[t][1] && p[t] === undefined))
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
for (const p of P.PRICES) { need.add(`price.item.${p.id}`); need.add(`price.unit.${p.unit}`); need.add(`price.source.${p.source}`); }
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

// ---- guided-posting (revised, .kiro/specs/guided-posting/) -------------------
const PO = await import(at("lib/posting.js"));
const ES = await import(at("lib/estimate.js"));
const C = await import(at("data/catalog.js"));
const AV = await import(at("lib/availability.js"));
const BK = await import(at("lib/booking.js"));
const IN = await import(at("lib/interest.js"));
const MT = await import(at("lib/matching/index.js"));
const { TRADES } = await import(at("data/trades.js"));
const { existsSync } = await import("node:fs");
const go = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
A.requestOtp(PHONE); A.verifyOtp(AUTH.demoOtpCode); ST.setRole("homeowner");
for (const r of ["homeowner", "tukang"]) for (const k of ["postDraft", "jobPosts", "bookings", "availability"]) delete store[`mytukang:${r}:${k}`];

// Catalog
check("3 packages: Renovasi, Finishing, Perbaikan (no build-from-scratch package)",
  C.PACKAGES.map((p) => id["gp.pkg." + p.id]).join() === "Renovasi,Finishing,Perbaikan" && !C.PACKAGES.some((p) => /build|new/.test(p.id)));
check("6 trades Batu, Kayu, Cat, Keramik, Plafon, Serabutan / Masonry, Carpentry, Painting, Tiling, Ceiling, Handyman",
  TRADES.map((x) => id["trade." + x.id]).join() === "Batu,Kayu,Cat,Keramik,Plafon,Serabutan" && TRADES.map((x) => en["trade." + x.id]).join() === "Masonry,Carpentry,Painting,Tiling,Ceiling,Handyman");
check("every trade has a final icon (light, dark, Halloween) and an example line",
  TRADES.every((x) => ["", "dark/", "halloween/"].every((d) => existsSync(new URL(`../assets/icons/${d}${x.file}.svg`, import.meta.url))) && id[`gp.trade.${x.id}.example`] && en[`gp.trade.${x.id}.example`]));
check("every trade has at least one job in every package, and common jobs exist", TRADES.every((x) => C.PACKAGES.every((p) => C.jobsFor(x.id, p.id).length >= 1 && C.jobsFor(x.id).some((j) => j.common))));
check("every job: catalog skills, a matching seeded tukang, valid materials and copy in both languages", C.JOBS.every((j) => j.skills.every((k) => CATALOG.includes(k))
  && PO.matchTukang(j, TUKANG, undefined, () => false).length >= 1 && j.materials.every((m) => m.item ? id["gp.mat." + m.item] : P.PRICES.some((x) => x.id === m.price))
  && id["gp.job." + j.id] && en["gp.job." + j.id] && id[`gp.job.${j.id}.hint`] && (j.basis !== "points" || id["gp.size.points." + j.id])));
check("the 3 out-of-scope problems are redirects, never jobs", ["leaking_roof", "clogged_drain", "power_out"].every((r) => C.redirectById(r)?.show && !C.jobById(r)));

// A1-A3: Cari entry, screen 0 Package, then 6 trade cards
let h = go("#/search");
check("Cari shows Posting Paket and the search field (no trade chosen); typed search still works", h.includes('href="#/post"') && h.includes("data-search") && !go("#/search?q=cat").includes("entry-card"));
h = go("#/post");
check("posting starts at screen 0: Paket with 3 cards and the build-from-scratch referral", h.includes(id["gp.package.title"]) && count(h, 'data-set="package"') === 3 && h.includes('href="#/redirect/new_build"') && PO.getDraft().step === "package");
h = go("#/redirect/new_build");
check("build from scratch -> SBU partner directory (Phase 2), with a way back", h.includes(id["gp.redirect.target.sbu_partners"]) && h.includes('href="#/post?step=package"') && PO.getPosts().length === 0);
check("trade and job steps are gated behind the package", go("#/post?step=job").includes(id["gp.package.title"]));
PO.answer({ package: "repair" });
h = go("#/post?step=trade");
check("6 big trade cards with final icons and one example sentence each", count(h, '<button type="button" class="trade-card') === 6 && count(h, 'class="cat-ic"') === 6 && TRADES.every((x) => h.includes(id[`gp.trade.${x.id}.example`])));

// A4-A5: jobs (common first, See all + search) and the 3 redirects
PO.answer({ trade: "painting" });
h = go("#/post?step=job");
const common = C.jobsFor("painting", "repair").filter((j) => j.common);
// Keputusan Final v1.1 EL-01, §3.15: "Listrik mati" is the in-app Tier 2 job, not a redirect.
const hrefOf = (r) => (r === "power_out" ? 'href="#/power-out"' : `href="#/redirect/${r}"`);
check("job screen: common jobs first, See all link, 2 redirect rows + the in-app Listrik mati job", count(h, 'data-set="job"') === common.length && h.includes("&all=1") && ["leaking_roof", "clogged_drain", "power_out"].every((r) => h.includes(hrefOf(r))));
check("See all lists every job of the trade and package with a search box", (() => { const a = go("#/post?step=job&all=1"); return count(a, 'data-set="job"') === C.jobsFor("painting", "repair").length && a.includes("data-job-search"); })());
for (const [q, r] of [["atap bocor", "leaking_roof"], ["saluran mampet", "clogged_drain"], ["listrik mati", "power_out"]]) {
  const res = go("#/post?step=job&all=1&q=" + encodeURIComponent(q));
  check(`search "${q}" offers only ${r === "power_out" ? "the in-app Tier 2 job" : "the redirect"}`, res.includes(hrefOf(r)) && !/data-set="job(Other)?" data-val="(leaking_roof|clogged_drain|power_out)"/.test(res));
}
check("redirect targets: roof -> Phase 2 Roofing, drain -> Phase 2 Plumbing; power -> the in-app Tier 2 screen",
  go("#/redirect/leaking_roof").includes(id["gp.redirect.target.phase2_roofing"]) && go("#/redirect/clogged_drain").includes(id["gp.redirect.target.phase2_plumbing"]) && go("#/redirect/power_out").includes(id["po.lead"]));
{
  const POW = await import(at("pages/power-out.js"));
  POW.setAnswer("outside");
  const out = go("#/power-out");
  POW.setAnswer("inside");
  const inn = go("#/power-out");
  POW.setAnswer(null);
  check("Listrik mati: outside the house -> PLN 123 guidance only; inside -> diagnosis + repair (Tier 2, 2 h response, per-point ranges), Tier 3 stays the directory",
    out.includes('data-po-path="outside"') && out.includes(id["po.out.call"]) && !out.includes('data-po-path="inside"')
    && inn.includes('data-po-path="inside"') && inn.includes(tf_(id["po.in.respond"], { h: 2 })) && inn.includes(id["po.pt.mcb_box"]) && inn.includes(id["po.t3.title"]) && inn.includes(id["sim"]));
}
check("old v1 links open the redirect (or the in-app Tier 2 screen), not a draft job", go("#/post/leaking_roof").includes(id["gp.redirect.target.phase2_roofing"]) && go("#/post/electrical_problem").includes(id["po.lead"]) && PO.getDraft().job === null);
check("search 'pintu' finds the door job in another trade", go("#/post?step=job&all=1&q=pintu").includes('data-set="jobOther" data-val="door_repair"'));

// A6-A8: guided questions, one topic per screen
PO.answer({ job: "damp_wall" });
let d = PO.getDraft();
check("damp wall (one work type) skips the type question; one decision per screen (role-clarity B1; medium: meals + survey asked)",
  PO.workClassFor(d).class === "medium" && PO.stepsFor(d).join() === "package,trade,job,photo,room,floor,size,condition,material,pay,team,schedule,time,access,location,meals,survey,review");
check("photo is required for repair and blocks Next", PO.photoRequired(d) && PO.stepError(d, "photo") === "gp.err.photo" && go("#/post?step=photo").includes(id["gp.photo.required"]));
PO.answer({ job: "paint_interior" });
check("install new makes the photo optional", (PO.answer({ type: "install" }), !PO.photoRequired(PO.getDraft()) && PO.stepError(PO.getDraft(), "photo") === ""));
check("work type offers install / repair / replace and don't know", ["install", "repair", "replace", "unknown"].every((v) => go("#/post?step=type").includes(`data-val="${v}"`) || els.main.innerHTML.includes(`value="${v}"`)));
PO.answer({ type: "repair" });
h = go("#/post?step=size");
check("size: length x width steppers, diagram, presets and 'Don't know — ask the tukang to measure'", h.includes('data-field="length"') && h.includes('class="art"') && h.includes("data-preset") && h.includes(id["gp.size.unknown"]));
h = go("#/post?step=condition");
check("condition is trade specific with don't know", C.CONDITIONS.painting.every((c) => h.includes(id["gp.cond." + c])) && h.includes(id["gp.cond.unknown"]));
h = go("#/post?step=material");
check("materials: Hemat / Standar / Premium / Tidak tahu with example brands and a picture", ["economy", "standard", "premium", "unknown"].every((v) => h.includes(id["gp.tier." + v])) && h.includes(id["gp.brand.p05.standard"]) && h.includes("tier-art"));
check("design is asked for painting, not for a damp wall", PO.stepsFor(PO.getDraft()).includes("design") && !PO.stepsFor({ ...PO.getDraft(), job: "damp_wall" }).includes("design"));
PO.answer({ condition: "unknown" });
h = go("#/post?step=pay");
check("Borongan is locked while the repair's condition is unknown", !PO.boronganAllowed(PO.getDraft()) && !h.includes('value="borongan"') && h.includes(id["gp.pay.lockedReason"]));
PO.answer({ condition: "peeling" });
check("Borongan is offered once the scope is clear and measured", PO.boronganAllowed(PO.getDraft()) && go("#/post?step=pay").includes('value="borongan"'));
PO.answer({ pay: "borongan", size: { unknown: true } });
check("size unknown clears Borongan and makes a survey mandatory", PO.getDraft().pay === null && PO.surveyReasons(PO.getDraft()).includes("unknown_size"));
PO.answer({ size: { unknown: false }, pay: "daily" });
h = go("#/post?step=team");
const est0 = PO.estimateFor(PO.getDraft());
check("team: 1/2/3 with the system suggestion marked (no 'recommended' wording)", count(h, 'name="team"') === 3 && h.includes(id["gp.team.suggested"]) && !/rekomendasi|recommended/i.test(id["gp.team.suggested"] + en["gp.team.suggested"]) && [1, 2, 3].includes(est0.suggestedTeam));
h = go("#/post?step=schedule");
const rng = PO.dateRange();
check("schedule: tomorrow .. +60 days; the arrival time is its own screen with 4 windows", h.includes(`min="${rng.min}"`) && h.includes(`max="${rng.max}"`) && !h.includes('value="w08"')
  && (h = go("#/post?step=time"), ["w08", "w10", "w13", "flex"].every((w) => h.includes(`value="${w}"`)) && h.includes("08.00–10.00")) && !PO.validDate(BK.addDays(rng.max, 1)) && !PO.validDate(BK.isoDay(Date.now())));
check("no long typing: the only text box is the short job search", C.JOBS && !/<textarea/.test(readFileSync(new URL("../pages/post.js", import.meta.url), "utf8")));

// A9-A11, A14: summary, publish, Orders
PO.answer({ photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, materials: { p05: "economy" }, design: "warm", date: "flex", window: "w10", access: "motorbike", location: "home", meals: "self", surveyOptIn: false });
const PO2 = await import(at("lib/posting.js") + "?reopen");
check("auto-save: a reopened app reads the same draft", PO2.getDraft().job === "paint_interior" && PO2.getDraft().window === "w10");
check("Home shows 'continue your job'", go("#/home").includes("draft-card"));
d = PO.getDraft();
h = go("#/post?step=review");
const labels = ["package", "trade", "job", "type", "size", "class", "duration", "materials", "team", "wage", "total", "schedule"].map((k) => id["gp.sum." + k]);
check("summary: 12 expandable lines in order, SIMULASI and the AHSP breakdown (paint_interior is mapped)", PO.firstIncomplete(d) === null && count(h, '<details class="sum">') === 12
  && labels.every((l) => h.includes(`<span class="k">${l}</span>`)) && h.includes(CSIM) && h.includes('class="surface sunk ahsp"') && h.includes("3.8.11.1")
  && !h.includes(id["gp.review.simNote"].split(" dari")[0]));
// Keputusan Final v1.1 A-05, BH-02: what the homeowner pays = team wage (+ transport) + 10% fee;
// daily = Channel A, so the materials are bought by the homeowner outside escrow.
check("summary: sticky total is the buyer price of the chosen pay system (AHSP wage + platform fee, Channel A materials outside)", h.includes(`<span class="price">${rupiahFmt(PO.draftTotal(d))}</span></span>\n<button type="button" class="btn" data-action="publish">`)
  && PO.draftTotal(d) === PO.ahspFor(d).labour.daily.mid + Math.min(500000, Math.round(PO.ahspFor(d).labour.daily.mid * 0.1)));
check("estimate invariants: low <= mid <= high, whole rupiah", (() => { const e = PO.estimateFor(d); return e.totalLow <= e.totalMid && e.totalMid <= e.totalHigh && Number.isInteger(e.totalMid); })());
const wcMapped = PO.workClassFor(d);
check("work class: review step shows the class card with reasons, AHSP source (mapped job)", h.includes('<section class="surface sec" data-wc-card data-work-class="' + wcMapped.class + '" data-wc-source="ahsp"')
  && h.includes(id["wc.source.ahsp"]) && h.includes(id["wc.class." + wcMapped.class]) && h.includes("3.8.11.1") && h.includes(id["wc.locked"]));
const post = PO.publish();
check("publish saves the job and deletes the draft", post && post.status === "open" && !post.survey.required && PO.getDraft() === null && PO.getPosts().length === 1);
check("work class: computed by the system and stored on the published job", post.workClass && JSON.stringify(post.workClass) === JSON.stringify(wcMapped) && post.classHistory.length === 1 && post.classHistory[0].kind === "publish");
h = go("#/orders");
check("work class: Pesanan shows the class and its reasons in plain words (mapped job, official table)", h.includes('class="wc-line" data-work-class="' + post.workClass.class + '" data-wc-source="ahsp"') && h.includes(id["wc.source.official"]) && !/AHSP|\bOH\b/.test(h.replace(/<[^>]*>/g, " ")) && h.includes(id["wc.class." + post.workClass.class]));
check("the published job is listed in Pesanan with its status", h.includes(`href="#/posted/${post.id}"`) && h.includes(id["jobStatus.open"]) && h.includes(id["gp.job.paint_interior"]));
check("Pesanan badge counts the published job", els.nav.innerHTML.includes('class="dotn" aria-hidden="true">1<') && els.nav.innerHTML.includes(tf_(id["nav.badgeAria"], { label: id["nav.full.orders"], n: 1 })));
h = go("#/posted/" + post.id + "?new=1");
check("success screen: nobody said Saya bisa yet; the SIMULASI replies control lives in the demo panel only", h.includes(id["posted.noneTitle"]) && !h.includes('data-action="sim-replies"') && (await import("../pages/posted.js")).demo({ id: post.id }).html.includes('data-action="sim-replies"'));
const replied = IN.simulateReplies(post);
const cand = IN.candidatesFor(PO.getPost(post.id));
h = go("#/posted/" + post.id);
// Direction C (the C worker card, like Cari): the card opens the profile for this job; its booking sheet books with post=.
check("job page: interested tukang ranked, max 5, Disarankan first, the card opens the profile that books for the job",
  replied >= 1 && cand.list.length >= 1 && cand.list.length <= 5 && cand.list.every((x) => h.includes(`href="#/worker/${x.tukang.id}?post=${post.id}"`))
  && go(`#/worker/${cand.list[0].tukang.id}?post=${post.id}`).includes(`href="#/book/${cand.list[0].tukang.id}?post=${post.id}" data-book-rate`) && (h = go("#/posted/" + post.id), true)
  && h.includes(id["match.best"]) && count(h, '<a class="wcard"') === cand.list.length && h.includes(tf_(id["match.said"], { n: cand.passed })));
check("job page cards: initials, kecamatan + city, Bayesian rating, jobs done, range + light, rate source, no photo, no home address",
  h.includes(`${id["city.kota_bandung"]}`) && h.includes('<span class="face" aria-hidden="true">') && h.includes(id["wcard.done"]) && h.includes('<span class="rate">') && h.includes("data-rate-source") && /<span class="ctag (ok|warn|bad)">/.test(h)
  && !/<img(?! class="photo-preview")|class="(wk|wk-[a-z]+|tk-photo|tk-sample|band)[ "]/.test(h) && !h.includes(DEMO_HOMEOWNER.village) && !/Jl\.|Jalan /.test(h));
check("Saya bisa is once per job (simulating again adds nobody)", IN.simulateReplies(post) === 0);
check("job page shows the AHSP summary (codes, total) from the stored snapshot", post.ahsp && h.includes('class="surface sunk ahsp"') && h.includes("3.8.11.1")
  && h.includes(rupiahFmt(PO.postTotal(post))) && !h.includes(id["gp.review.demoNote"]));
check("Pesanan card shows the total; the AHSP items are one tap deeper on the job page (role-clarity B6)", go("#/orders").includes(rupiahFmt(PO.postTotal(post))) && !els.main.innerHTML.includes("3.8.11.1")
  && go("#/posted/" + post.id).includes("3.8.11.1") && els.main.innerHTML.indexOf("3.8.11.1") > els.main.innerHTML.indexOf("<details"));
// An unmapped job keeps the SIMULASI demo presentation (no AHSP card).
PO.answer({ package: "repair" }); PO.answer({ trade: "painting" }); PO.answer({ job: "damp_wall" });
PO.answer({ photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, condition: "peeling", materials: { p05: "standard", p01: "unknown" }, pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
h = go("#/post?step=review");
check("unmapped job (damp wall): demo estimate note, no AHSP card", PO.ahspFor(PO.getDraft()) === null && h.includes(id["gp.review.simNote"].split(" dari")[0]) && !h.includes('class="surface sunk ahsp"'));
check("work class: unmapped job still gets a class at review, from the demo figures (SIMULASI), never AHSP", PO.workClassFor(PO.getDraft()).source === "demo"
  && h.includes('data-wc-source="demo"') && h.includes(`${id["wc.source.demo"]} ${CSIM}`) && !h.includes(id["wc.source.ahsp"]));
const demoPost = PO.publish();
h = go("#/orders");
check("work class: Pesanan shows the class and reasons of the unmapped job (demo source)", demoPost && demoPost.workClass.source === "demo" && h.includes('class="wc-line" data-work-class="' + demoPost.workClass.class + '" data-wc-source="demo"') && h.includes(id["wc.source.example"]));

// Work class lock and field mismatch (spec work-class E3, E4, F1-F4)
const stored = PO.getPost(post.id);
const was = JSON.stringify(stored.workClass);
let threw = 0;
for (const f of [() => { stored.workClass.class = "light"; }, () => { stored.workClass = null; }, () => { delete stored.workClass; }, () => { stored.classHistory.push({}); }]) {
  try { f(); } catch (e) { if (e.name === "WorkClassLockedError") threw++; }
}
check("work class: a direct code edit of the stored class is refused (throws), the class stays", threw === 4 && JSON.stringify(PO.getPost(post.id).workClass) === was);
h = go("#/posted/" + post.id);
check("work class: job page shows the locked class, reasons and history; no control edits the class", h.includes('<section class="surface sec" data-wc-card') && h.includes(id["wc.lockedPosted"]) && h.includes(id["wc.hist.title"])
  && h.includes(tf_(id["wc.hist.publish"], { cls: id["wc.class." + post.workClass.class] })) && !/data-(set|answer)="?class/.test(h) && !/name="class"/.test(h));
check("work class: field mismatch report is labelled SIMULASI and needs a photo + corrected size", h.includes(`${id["wc.mm.title"]} ${CSIM}`) && h.includes("data-mm-photo") && h.includes('id="mm-length"')
  && PO.reportMismatch(post.id, { size: { length: 6, width: 8 } }) === null && PO.reportMismatch(post.id, { photo: "data:image/jpeg;base64,AAAA", size: PO.currentSize(stored) }) === null);
const mm = PO.reportMismatch(post.id, { photo: "data:image/jpeg;base64,AAAA", size: { length: 6, width: 8 } });
const last = mm && mm.classHistory[mm.classHistory.length - 1];
check("work class: mismatch recalculates and appends old class, new class and what changed (no silent overwrite)", mm && last.kind === "recalc" && JSON.stringify(last.from) === was
  && JSON.stringify(last.to) === JSON.stringify(mm.workClass) && last.changes.some((c) => c.field === "size") && mm.classHistory[0].kind === "publish" && mm.workClass.hours > JSON.parse(was).hours);
h = go("#/posted/" + post.id);
check("work class: both parties see old class, new class and the changes before work continues", h.includes("data-mismatch-pending") && h.includes(id["wc.mm.old"]) && h.includes(id["wc.mm.new"])
  && h.includes(tf_(id["wc.mm.change.size"], { from: tf_(id["gp.dims"], { a: post.answers.size.length, b: post.answers.size.width }), to: tf_(id["gp.dims"], { a: 6, b: 8 }) })) && h.includes('data-see="owner"') && h.includes('data-see="tukang"') && !PO.canContinue(PO.getPost(post.id)) && PO.canBook(PO.getPost(post.id))
  && go(`#/worker/t03?post=${post.id}`).includes(id["worker.mismatchFirst"]));
PO.seeMismatch(post.id, "owner");
check("work class: one party seen is not enough", !PO.canContinue(PO.getPost(post.id)) && PO.seeMismatch(post.id, "owner") === null);
PO.seeMismatch(post.id, "tukang");
const after = PO.getPost(post.id);
check("work class: both seen -> work continues; history has publish, recalc and both confirmations", PO.canContinue(after) && after.classHistory.map((x) => x.kind).join() === "publish,recalc,seen,seen"
  && !go("#/posted/" + post.id).includes("data-mismatch-pending") && els.main.innerHTML.includes(tf_(id["wc.hist.recalc"], { from: id["wc.class." + last.from.class], to: id["wc.class." + last.to.class] })));
check("work class: whole house is a room answer for painting only, never in Renovasi", PO.roomsOf(C.jobById("paint_interior"), "finishing").includes("whole_house") && !PO.roomsOf(C.jobById("paint_interior"), "renovation").includes("whole_house") && !PO.roomsOf(C.jobById("floor_tiles"), "finishing").includes("whole_house"));
check("work class: gates read the class only from lib/work-class/ (the demo estimate has no class)", (() => {
  const src = readFileSync(new URL("../lib/posting.js", import.meta.url), "utf8");
  return src.includes('from "./work-class/index.js"') && /needsMeals = \(d\) => \{\n  const wc = workClassFor\(d\)/.test(src) && !("workClass" in PO.estimateFor({ job: "paint_interior" })) && !/workClass/.test(readFileSync(new URL("../lib/estimate.js", import.meta.url), "utf8"));
})());
PO.clearDraft();

// A12-A13: Renovasi, Three-Question Test, survey before booking
PO.answer({ package: "renovation" });
check("Renovasi asks the Three-Question Test + One Room, One Floor first", PO.stepsFor(PO.getDraft())[1] === "reno" && count(go("#/post?step=reno"), 'name="reno.') === 12);
PO.answer({ reno: { structure: "no", addFloor: "yes", large: "no", oneRoom: "yes" } });
check("ONE yes refers the job out (referral screen, no publish)", PO.renoOutcome(PO.getDraft()) === "refer" && go("#/post?step=reno").includes('href="#/redirect/large_reno"') && go("#/redirect/large_reno").includes(id["gp.redirect.target.sbu_partners"]));
PO.answer({ reno: { addFloor: "no" } });
PO.answer({ trade: "tiling" }); PO.answer({ job: "floor_tiles" });
PO.answer({ type: "install", room: "living", floor: 1, condition: "new_area", materials: { p04: "standard", p01: "standard" }, design: "plain_60", pay: "borongan", date: "flex", window: "w08", access: "car", location: "home", meals: "owner" });
d = PO.getDraft();
check("Renovasi: survey mandatory, fee Rp50.000 stated before ordering", PO.surveyMandatory(d) && go("#/post?step=review").includes("Rp50.000") && els.main.innerHTML.includes(id["gp.survey.loadBearing"]));
const reno = PO.publish();
check("Renovasi post waits for the survey and shows in Pesanan as 'Menunggu survei'", reno && reno.status === "survey_needed" && reno.survey.fee === 50000 && go("#/orders").includes(id["jobStatus.survey_needed"]));
check("booking is blocked until the survey is done", !PO.canBook(reno) && go(`#/worker/t03?post=${reno.id}`).includes(id["worker.surveyFirst"]) && !els.main.innerHTML.includes('href="#/book/t03"'));
PO.paySurvey(reno.id);
check("paying the survey -> 'Survei dijadwalkan', still blocked", PO.getPost(reno.id).status === "survey_scheduled" && !PO.canBook(PO.getPost(reno.id)) && go("#/orders").includes(id["jobStatus.survey_scheduled"]));
PO.finishSurvey(reno.id);
check("survey done -> open, booking allowed", PO.getPost(reno.id).status === "open" && PO.canBook(PO.getPost(reno.id)) && go(`#/worker/t03?post=${reno.id}`).includes(`href="#/book/t03?post=${reno.id}"`));

// C: three availability states (JK-04)
const jk = TUKANG.find((x) => x.id === "t03");
check("seed states: one Working, one Off, the rest Available", AV.stateOf(TUKANG.find((x) => x.id === "t01")).state === "working" && AV.stateOf(TUKANG.find((x) => x.id === "t09")).state === "off" && AV.stateOf(jk).state === "available");
h = go("#/home");
check("Rumah availability row counts only Available tukang and opens Cari (feature map §4.2)", h.includes("data-avail-row") && h.includes(tf_(id["home.availRow"], { n: AV.availableNow(rankNearby(TUKANG, DEMO_HOMEOWNER.city)).length })) && h.includes('href="#/search" data-avail-row'));
ST.setRole("tukang");
h = go("#/home");
check("tukang Home: status Tersedia and the manual Libur switch", h.includes(id["avail.myTitle"]) && h.includes(id["avail.available"]) && h.includes('data-off="t03"'));
AV.setOff("t03", true);
check("Libur (manual): hidden from matching in the tukang's own role", AV.stateOf(jk).state === "off" && !PO.matchTukang(C.jobById("floor_tiles")).some((x) => x.id === "t03"));
check("Libur is tukang-scoped: the homeowner role never sees the account's own Libur status", (ST.setRole("homeowner"), AV.stateOf(jk).state === "available" && AV.offIds().length === 0));
ST.setRole("tukang");
// The job feed is on Beranda since Direction C (Keputusan §3.5; spec R19.3).
check("Beranda feed shows a notice while Libur", go("#/home").includes(id["req.offTitle"]));
AV.setOff("t03", false);
const bk = BK.saveBooking(BK.makeBooking(jk, { now: Date.now() }));
check("booked but not started: still Available", AV.stateOf(jk).state === "available");
// Work starts through the order flow; here the booking's status stands in for it (JK-04 reads it).
BK.saveBooking({ ...BK.getBooking(bk.id), status: "in_progress" });
check("work in progress -> Working (automatic)", AV.stateOf(jk).state === "working" && go("#/home").includes(id["avail.working"]));
AV.setOff("t03", true);
check("Libur during a job waits: still Working, off pending, job not interrupted", AV.stateOf(jk).state === "working" && AV.stateOf(jk).offPending && BK.getBooking(bk.id).status === "in_progress" && go("#/home").includes(id["avail.offPending"]));
BK.saveBooking({ ...BK.getBooking(bk.id), status: "done" });
check("handover -> the pending Libur starts", AV.stateOf(jk).state === "off" && BK.getBooking(bk.id).status === "done");
AV.setOff("t03", false);
check("Libur off after handover -> Available (automatic)", AV.stateOf(jk).state === "available");
check("the system never sets Libur: only setOff writes it", !/setOff\(/.test(readFileSync(new URL("../lib/posting.js", import.meta.url), "utf8") + readFileSync(new URL("../lib/booking.js", import.meta.url), "utf8")) && BK.handover === undefined);
// Owner decision K-13 (22 Nov 2026): Permintaan is merged into the top of Beranda; 3 worker tabs.
check("tukang nav: Beranda / Pesanan / Chat; #/requests opens Beranda", (go("#/requests"), (els.nav.innerHTML.match(/class="tl">[^<]+/g) || []).map((x) => x.slice(11)).join() === "Beranda,Pesanan,Chat") && els.main.innerHTML.includes("data-requests-sec"));
ST.setRole("homeowner");

// Find a tukang (spec .kiro/specs/find-tukang/)
{
  const day = BK.addDays(BK.isoDay(Date.now()), 7);
  let hs = go(`#/search?trade=painting&date=${day}`);
  const r = MT.rankFor(TUKANG, MT.searchJob("painting", day), IN.matchCtx());
  // Direction C (mockup search.html): one .wcard link per tukang; the count line in mockup wording.
  check("Cari: at most 5 ranked cards, Disarankan first, exploration at 3 when 3+ pass",
    r.list.length <= 5 && count(hs, "<a class=\"wcard\"") === r.list.length && hs.includes(`data-tukang="${r.list[0].tukang.id}" data-position="1"`)
    && (r.passed < 3 || hs.includes('data-position="3" data-explore')) && hs.includes(id["match.best"]) && hs.includes(tf_(id["search.count"], { n: r.passed, trade: "cat", day: formatDay(day), max: 5 })));
  check("Cari: no tukang from outside the radius (Bekasi painters t07, t12)", !hs.includes('data-tukang="t07"') && !hs.includes('data-tukang="t12"'));
  check("Cari: the card opens the profile for the chosen date", hs.includes(`href="#/worker/${r.list[0].tukang.id}?date=${day}"`) && go(`#/worker/${r.list[0].tukang.id}?date=${day}`).includes(`href="#/book/${r.list[0].tukang.id}?date=${day}"`));
  click("lang"); hs = go(`#/search?trade=painting&date=${day}`);
  check("Cari cards in English", hs.includes(en["match.best"]) && !hs.includes(id["match.best"]) && !hs.includes(id["match.pick"] + "<") && hs.includes(tf_(en["wcard.aria"], { name: r.list[0].tukang.name })) && hs.includes(">Painting tukang<") && !hs.includes(id["card.perDay"]) && !hs.includes(id["wcard.done"]));
  click("lang");
  // Holiday and emergency rates, before booking, only on the holiday
  hs = go("#/book/t13?date=2026-12-25");
  check("holiday date: +25% and +50% shown separately before booking, tukang may decline",
    hs.includes(tf_(id["match.hol.holiday"], { pct: 25 })) && hs.includes(tf_(id["match.hol.emergency"], { pct: 50 })) && hs.includes(rupiahFmt(287500)) && hs.includes(rupiahFmt(345000)) && hs.includes(id["match.hol.decline"]) && hs.includes('data-action="confirm-booking"'));
  check("normal date: no holiday rates", !go("#/book/t13?date=2026-12-24").includes(id["match.hol.title"]));
  // Calendar lock: a booking on that date removes the tukang from matching and blocks a second booking
  const b = BK.saveBooking(BK.makeBooking(byId("t13"), { date: day, now: Date.now() }));
  check("calendar lock: a booked tukang never appears for that date", !MT.rankFor(TUKANG, MT.searchJob("painting", day), IN.matchCtx()).list.some((x) => x.tukang.id === "t13") && !go(`#/search?trade=painting&date=${day}`).includes('data-tukang="t13"'));
  check("calendar lock: a second booking on that date is refused", !go(`#/book/t13?date=${day}`).includes('data-action="confirm-booking"') && els.main.innerHTML.includes(tf_(id["book.notFree"], { name: "Budi", day: formatDay(day) })));
  BK.saveBooking({ ...b, status: "done" });
  // Saya bisa: 10 per day, the 11th refused, nothing stored
  const before = IN.getInterest().length;
  const okCount = Array.from({ length: 10 }, (_, i) => IN.sayYes("limit-" + i, "t14").ok).filter(Boolean).length;
  const eleventh = IN.sayYes("limit-10", "t14");
  check("Saya bisa: 10 per day per tukang, the 11th is refused", okCount === 10 && !eleventh.ok && eleventh.reason === "limit" && IN.getInterest().length === before + 10 && id["req.refused.limit"].includes("{max}"));
  // Tukang feed (spec role-clarity A7): sample jobs of sample homeowners, never the account's own posts.
  ST.setRole("tukang"); PR.setProfileTukangId("t13");
  hs = go("#/home");
  check("Permintaan: never the account's own homeowner post", !hs.includes(`data-post="${post.id}"`));
  check("Beranda feed: the sample painting job I pass the filter for, Saya bisa + Tidak cocok with reasons", hs.includes('data-post="s1"') && hs.includes('data-yes="s1"') && hs.includes('data-naf="s1"') && hs.includes(id["req.nafReason.schedule"]));
  check("Saya bisa in tukang mode is stored in the tukang scope", IN.sayYes("s1", "t13").ok && go("#/home").includes(id["req.sent"])
    && (ST.setRole("homeowner"), !IN.getInterest().some((e) => e.postId === "s1")) && (ST.setRole("tukang"), IN.getInterest().some((e) => e.postId === "s1")));
  PR.setProfileTukangId("t15");
  check("Beranda feed: a mason never sees the painting job", !go("#/home").includes('data-post="s1"') && els.main.innerHTML.includes('data-post="s2"'));
  // Tidak cocok: hidden for that tukang, P(accept) unchanged
  const pa = MT.pAccept(byId("t16").track, null);
  IN.notAFit("s1", "t16", "price");
  check("Tidak cocok: stored, the job is hidden, P(accept) unchanged", IN.getNotAFit().some((f) => f.tukangId === "t16" && f.reason === "price") && MT.pAccept(byId("t16").track, null) === pa
    && (PR.setProfileTukangId("t16"), !go("#/home").includes('data-post="s1"')));
  check("Tidak cocok needs a reason", IN.notAFit("s1", "t13", "") === false);
  check("Tidak cocok stays in the tukang scope", (ST.setRole("homeowner"), !IN.getNotAFit().some((f) => f.postId === "s1")));
  PR.setProfileTukangId("t03"); ST.setRole("homeowner");
}

// Booking, Scope gate, escrow simulation, chat BETA (spec .kiro/specs/booking-chat/)
{
  const OR = await import(at("lib/order.js"));
  const SC = await import(at("lib/scope.js"));
  const CH = await import(at("lib/chat.js"));
  const BOOK = await import(at("pages/book.js"));
  const { stateOf } = AV;
  const pick = IN.candidatesFor(PO.getPost(post.id)).list[0].tukang;
  let hs = go(`#/book/${pick.id}?post=${post.id}`);
  const d = BOOK.draft(pick, Date.now(), { query: { post: post.id } });
  // Keputusan Final v1.1 §3.1 (header + 11 parts), A-05 (the real fee), §3.7 (the fixed warning).
  check("booking confirmation: Scope of Work preview (header + 11 parts), buyer price with the real platform fee, deposit rule, anti-bypass warning",
    hs.includes("data-scope=") && count(hs, 'class="scope-part"') === 12 && hs.includes(`data-book-total="${d.deal.buyerPrice}"`) && hs.includes(`data-book-fee="${d.deal.fee}"`)
    && hs.includes('data-action="confirm-booking"') && hs.includes(id["scope.price.rule"].split("{base}")[0]) && hs.includes(id["bypass.warning"]));
  const o = OR.bookOrder({ tukang: pick, postId: post.id, date: d.date, days: d.days, skill: d.skill });
  check("booking locks the deal: price, class, team, schedule, warranty, scope and seller payout frozen",
    o.total === d.deal.buyerPrice && o.total === o.deal.price + o.deal.fee && o.deal.source === "ahsp" && o.deal.cls === post.workClass.class && o.money.sellerPayout === o.deal.price
    && o.scope.tasks.some((x) => x.k === "ahsp" && x.v.code === "3.8.11.1") && o.deal.warrantyDays === 30 && o.escrow.state === "DRAFT" && o.lock === false);
  hs = go(`#/booking/${o.id}?new=1`);
  // Flow simplification R1.3-R1.4: the homeowner's approval is the one decision, one question per view;
  // the SIMULASI tukang approval is the next decision (was: 3 questions + tukang button on one screen).
  // K-09: while the gate is open the bar shows who is still to approve; no (dead) deposit button.
  check("order screen: gate card, question 1 of 3 only, ask a human, a waiting status instead of the deposit button, tukang step not yet shown",
    hs.includes("data-gate") && count(hs, 'class="group quiz-q"') === 1 && hs.includes('data-quiz-at="1"') && !hs.includes('data-action="approve-tukang"') && hs.includes(id["gate.help"])
    && !hs.includes('data-action="to-escrow"') && hs.includes('data-gate-wait="2"') && count(noSheets(hs), 'class="btn block"') + count(noSheets(hs), 'class="btn"') === 0);
  // Direction C (mockup orders.html): the card names the job and links to the order, where the Scope is.
  check("Pesanan lists the order with its escrow state and the Scope", go("#/orders").includes(`data-order="${o.id}"`) && els.main.innerHTML.includes(id["es.DRAFT"]) && els.main.innerHTML.includes(`<a class="hrow" href="#/booking/${o.id}">`) && go(`#/booking/${o.id}`).includes(`data-scope="${o.id}"`));
  check("before the tukang approves: no calendar lock", !MT.lockedOn(pick, o.date, IN.matchCtx()));
  check("tukang approves (SIMULASI) -> calendar lock: no longer matched for that date", OR.approveTukangNow(o.id).ok && MT.lockedOn(pick, o.date, IN.matchCtx())
    && !MT.rankFor(TUKANG, MT.searchJob("painting", o.date), IN.matchCtx()).list.some((x) => x.tukang.id === pick.id));
  hs = go(`#/booking/${o.id}`);
  check("one approval is not enough: still waiting, no deposit button", !hs.includes('data-action="to-escrow"') && hs.includes('data-gate-wait="1"') && go(`#/escrow/${o.id}`).includes('data-action="pay" disabled'));
  const right = Object.fromEntries(SC.quizFor(o.scope).map((q) => [q.id, q.correct]));
  check("wrong answer: homeowner approval refused", OR.approveOwnerNow(o.id, { ...right, extra: "chat" }).error === "quiz" && !OR.getOrder(o.id).approvals.owner);
  check("Ask a human: request recorded, nothing approved", OR.requestHelpNow(o.id).ok && go(`#/booking/${o.id}`).includes(id["gate.helpSent"]) && !OR.bothApproved(OR.getOrder(o.id)));
  check("right answers: both approved -> MENUNGGU_DEPOSIT, deposit enabled", OR.approveOwnerNow(o.id, right).ok && OR.getOrder(o.id).escrow.state === "MENUNGGU_DEPOSIT"
    && /<button type="button" class="btn block" data-action="to-escrow">/.test(go(`#/booking/${o.id}`)));
  hs = go(`#/escrow/${o.id}`);
  check("escrow screen: SIMULASI banner, status, audit log, pay enabled", hs.includes(id["escrow.notReal"]) && hs.includes('<span class="sim">SIMULASI</span>') && hs.includes('data-action="pay" aria-disabled="false"') && hs.includes(id["es.MENUNGGU_DEPOSIT"]));
  CH.send(o.id, { text: "WA saya 0812 3456 7890 ya, transfer saja" });
  hs = go(`#/chat/${o.id}`);
  check("chat (no BETA tag) before the deposit: number masked, warning shown, contact hidden, Scope pinned",
    !hs.includes("BETA") && !("chat.beta" in id) && !hs.includes("3456") && hs.includes(id["chat.masked"]) && hs.includes(id["bypass.warning"]) && hs.includes(id["chat.hidden"]) && hs.includes(`<section class="surface" data-scope="${o.id}" data-chat-head>`) && hs.includes('<details class="layer" data-layer="scope">'));
  CH.simulateReply(o.id);
  go("#/orders");
  check("Chat badge counts the tukang's unread reply; opening the thread reads it",
    els.nav.innerHTML.includes(tf_(id["nav.badgeAria"], { label: id["nav.full.chat"], n: 1 })) && CH.markRead(o.id, "owner") && CH.unreadCount() === 0
    && CH.getThread(o.id).some((m) => m.from === "owner" && m.readAt));
  check("pay deposit -> HELD, one ledger row with its key, replay moves nothing", OR.payDepositNow(o.id).ok && OR.payDepositNow(o.id).replay
    && OR.getOrder(o.id).escrow.state === "HELD" && OR.getOrder(o.id).escrow.ledger.length === 1 && OR.getOrder(o.id).escrow.ledger[0].key === `${o.id}:deposit`);
  const held = OR.getOrder(o.id);
  check("audit log: who / when / from / to for every transition", held.escrow.log.map((l) => `${l.from}>${l.to}:${l.by}`).join() === "DRAFT>MENUNGGU_DEPOSIT:owner,MENUNGGU_DEPOSIT>HELD:owner" && held.escrow.log.every((l) => Number.isFinite(l.at)));
  hs = go(`#/chat/${o.id}`);
  check("after the deposit: phone numbers shown in the chat", hs.includes("0812 3456 7890") && hs.includes("0812-0000-") && !hs.includes(id["chat.hidden"]));
  check("deposit paid -> the tukang is Working on the start date (JK-04)", AV.availabilityOf(pick, { bookings: BK.getBookings(), today: o.date }).state === "working" && stateOf(pick).state !== "off");
  hs = go(`#/booking/${o.id}`);
  check("after the deposit: work steps, change orders, chat is the main action", hs.includes(`href="#/complete/${o.id}"`) && hs.includes("data-co-form") && /class="btn block" href="#\/chat\//.test(hs));
  click("lang");
  const idOnly = Object.entries(id).filter(([k, v]) => /^(scope|gate|order|es|chat|co|offer|escrow|work\.es)\./.test(k) && v !== en[k] && v.length > 6 && !/[{}]/.test(v)).map(([, v]) => v);
  for (const hh of [`#/book/${pick.id}?post=${post.id}`, `#/booking/${o.id}`, `#/escrow/${o.id}`, `#/chat/${o.id}`, "#/chat", "#/orders"]) {
    const out = go(hh);
    // Pesanan (Direction C mockup orders.html) shows the state, not the Scope.
    check(`${hh.split("?")[0]} in English: no Indonesian booking-chat copy`, idOnly.every((v) => !out.includes(v)) && (/escrow|#\/chat$/.test(hh) || (hh === "#/orders" ? out.includes(en["es." + OR.getOrder(o.id).escrow.state]) : out.includes(en["scope.title"]))));
  }
  click("lang");
  OR.cancelOrderNow(o.id);
  check("cancel after the deposit: refunded with the Keputusan Final split, calendar lock released", OR.getOrder(o.id).escrow.state === "REFUNDED" && !MT.lockedOn(pick, o.date, IN.matchCtx()));
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const files = ["lib", "lib/escrow", "lib/chat", "pages", "components"].flatMap((dir) => readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((f) => f.endsWith(".js")).map((f) => `${dir}/${f}`));
  check("every app module is cached offline (sw.js v44)", sw.includes('"v44"') && files.every((f) => sw.includes(`"${f}"`)));
}

// Completion, handover and double-blind review (spec .kiro/specs/completion-review/)
{
  const OR = await import(at("lib/order.js"));
  const SC = await import(at("lib/scope.js"));
  const CH = await import(at("lib/chat.js"));
  const CP = await import(at("lib/completion.js"));
  const NT = await import(at("lib/notify.js"));
  const E = await import(at("lib/escrow/index.js"));
  const PHOTO = "data:image/jpeg;base64,AAAA";
  const pick = IN.candidatesFor(PO.getPost(post.id)).list[0].tukang;
  const o = OR.bookOrder({ tukang: pick, postId: post.id, date: BK.addDays(BK.isoDay(Date.now()), 3), days: 1, skill: pick.skills[0], now: Date.now() + 1001 });
  const right = Object.fromEntries(SC.quizFor(o.scope).map((q) => [q.id, q.correct]));
  OR.approveTukangNow(o.id);
  OR.approveOwnerNow(o.id, right);
  OR.payDepositNow(o.id);
  OR.fundStageNow(o.id, 1); // Stage-1 top-up (Final §2.10): the deposit counts toward Stage 1
  check("Scope part 8 lists the per-trade result checklist; inspection window of the job's class", o.scope.completion.checklist.includes("paint_even") && go(`#/booking/${o.id}`).includes(id["cl.paint_even"]) && o.deal.inspectionHours === { light: 24, medium: 48, heavy: 72 }[post.workClass.class]);
  let hs = go(`#/booking/${o.id}`);
  check("after the deposit the order links to the completion screen", hs.includes(`href="#/complete/${o.id}"`) && hs.includes(id["work.toStart"]));
  hs = go(`#/complete/${o.id}`);
  check("completion screen (HELD): before photos with the job photo first, start button, SIMULASI on the tukang side",
    hs.includes('data-action="start"') && hs.includes(id["cp.start.fromJob"]) === Boolean(post.photo) && hs.includes('<span class="sim">SIMULASI</span>') && count(hs, 'class="btn block"') === 1);
  check("start without a before photo is refused when the job has none", post.photo || OR.startWorkNow(o.id, []).error === "before");
  check("start with a before photo -> IN_PROGRESS, tukang Working", OR.startWorkNow(o.id, [PHOTO]).ok && OR.getOrder(o.id).escrow.state === "IN_PROGRESS" && OR.getOrder(o.id).work.before.length >= 1
    && AV.availabilityOf(pick, { bookings: BK.getBookings(), today: BK.isoDay(Date.now()) }).state === "working");
  // P9 stage funding (spec leaderboard-escrow B2-B5): every stage before the last.
  const walkStages = (oid) => {
    let fine = true;
    for (let n = 1; n < (OR.getOrder(oid).stages || []).length; n++) {
      fine = fine && OR.confirmStageNow(oid, n).error === "no_proof";
      fine = fine && OR.submitStageProofNow(oid, n, [PHOTO]).ok && OR.confirmStageNow(oid, n).ok;
      if (!E.isFunded(OR.getOrder(oid), n + 1)) fine = fine && OR.startStageNow(oid, n + 1).error === "unfunded";
      fine = fine && OR.fundStageNow(oid, n + 1).ok && OR.fundStageNow(oid, n + 1).replay === true && OR.startStageNow(oid, n + 1).ok;
    }
    return fine;
  };
  const so = OR.getOrder(o.id);
  check("stage plan frozen at booking: each stage its own composition, the stages sum to the buyer price, Stage 1 funded by the deposit + top-up",
    so.stages.length >= 1 && so.stages.reduce((t, x) => t + x.amount, 0) === so.deal.buyerPrice && so.stages.every((x) => x.amount === Object.values(x.wages).reduce((a, v) => a + v, 0) + Object.values(x.transport).reduce((a, v) => a + v, 0) + x.materials + x.fee)
    && E.isFunded(so, 1));
  hs = go(`#/complete/${o.id}`);
  check("completion screen (stage before the last): proof photos for the stage, no handover yet", so.stages.length < 2 || (hs.includes("data-stage-proof") && !hs.includes("data-submit")));
  check("stages: no release without proof + confirmation, no start without funding, idempotent funding", walkStages(o.id));
  const w = OR.getOrder(o.id);
  hs = go(`#/complete/${o.id}`);
  check("completion screen (IN_PROGRESS): before/after pairs side by side, checklist, note, dispute entry",
    count(hs, 'class="pair"') === w.work.before.length && hs.includes('class="pair-grid"') && count(hs, 'name="check"') === CP.checklistOf(w).length && hs.includes('id="cp-note"') && !hs.includes("data-dispute") && count(hs, 'class="btn block"') === 1);
  const after = w.work.before.map((b) => ({ beforeId: b.id, src: PHOTO, sameAngle: true }));
  check("submit without the same-angle confirmation is refused", OR.submitCompletionNow(o.id, { after: after.map((a) => ({ ...a, sameAngle: false })), checks: CP.checklistOf(w), note: "ok" }).error === "angle");
  check("submit with a missing checklist item is refused", OR.submitCompletionNow(o.id, { after, checks: CP.checklistOf(w).slice(1), note: "ok" }).error === "checklist");
  check("submit -> SUBMITTED, homeowner notified (Pesanan + chat line), tukang Tersedia again",
    OR.submitCompletionNow(o.id, { after, checks: CP.checklistOf(w), note: "Sudah rapi" }).ok && OR.getOrder(o.id).escrow.state === "SUBMITTED"
    && NT.unreadFor("owner").some((n) => n.orderId === o.id && n.key === "nt.submitted") && go("#/orders").includes(id["nt.submitted"])
    && CH.getThread(o.id).some((m) => m.key === "chat.sys.submitted") && AV.availabilityOf(pick, { bookings: BK.getBookings(), today: BK.isoDay(Date.now()) }).state === "available");
  hs = go(`#/complete/${o.id}`);
  check("homeowner check: same checklist unticked, pairs, note, auto-release time, confirm button, handover half signed",
    count(hs, 'name="ocheck"') === CP.checklistOf(w).length && !/name="ocheck"[^>]*checked/.test(hs) && hs.includes("Sudah rapi") && hs.includes("data-confirm-form") && hs.includes(id["cp.ho.pending"]) && count(hs, 'class="btn block"') === 1);
  check("opening the completion screen reads the notification", !NT.unreadFor("owner").some((n) => n.orderId === o.id));
  check("confirm with a missing tick is refused", OR.confirmCompletionNow(o.id, CP.checklistOf(w).slice(0, -1)).error === "checklist");
  check("confirm -> PAID -> RETENSI_DITAHAN; 10% of each stage's wage held until the warranty ends; lock freed",
    OR.confirmCompletionNow(o.id, CP.checklistOf(w)).ok && OR.getOrder(o.id).escrow.state === "RETENSI_DITAHAN" && OR.getOrder(o.id).retention.amount === CP.retentionOf(OR.getOrder(o.id))
    && OR.getOrder(o.id).escrow.held === OR.getOrder(o.id).retention.amount && OR.getOrder(o.id).lock === false && !MT.lockedOn(pick, o.date, IN.matchCtx()));
  const paid = OR.getOrder(o.id);
  hs = go(`#/complete/${o.id}`);
  check("done screen: handover signed by both (names + times), retention amount + release date, review link",
    hs.includes(paid.scope.header.owner) && hs.includes(paid.scope.header.tukang) && hs.includes('data-retention="held"') && hs.includes(rupiahFmt(paid.retention.amount)) && hs.includes(`href="#/review/${o.id}"`) && count(hs, 'class="btn block"') === 1);
  ST.setRole("tukang");
  check("tukang mode never shows the homeowner's order (role isolation)", !go(`#/complete/${o.id}`).includes('data-retention="held"') && !go(`#/booking/${o.id}`).includes(rupiahFmt(paid.retention.amount)) && !go("#/orders").includes(o.id));
  ST.setRole("homeowner");
  hs = go(`#/review/${o.id}`);
  check("review screen: both forms, hidden state, Penilaian Pemilik without stars", hs.includes("data-rv-tukang") && hs.includes("data-rv-owner") && hs.includes('data-rv-state="hidden"')
    && !hs.slice(hs.indexOf('data-rv="owner"')).includes('name="stars"') && hs.includes(id["rv.forOwner"]) && count(hs, 'class="btn block"') === 1);
  check("homeowner review sent: still hidden from the tukang", OR.reviewTukangNow(o.id, { stars: 5, text: "Rapi dan tepat waktu" }).ok && OR.getOrder(o.id).reviews.state === "hidden"
    && (ST.setRole("tukang"), !go(`#/review/${o.id}`).includes("Rapi dan tepat waktu")) && (ST.setRole("homeowner"), true));
  check("Penilaian Pemilik sent -> both revealed at once, chat line", OR.reviewOwnerNow(o.id, { answers: { ready: "yes", again: "yes" }, text: "Pemilik ramah" }).ok
    && OR.getOrder(o.id).reviews.state === "revealed" && CH.getThread(o.id).some((m) => m.key === "chat.sys.revealed"));
  hs = go(`#/review/${o.id}`);
  check("revealed: both reviews shown, the rating feeds matching", hs.includes("Rapi dan tepat waktu") && hs.includes("Pemilik ramah") && hs.includes('data-rv-state="revealed"') && IN.matchCtx().ratings[pick.id]?.n === 1);
  check("a second review is refused (one per side, never edited)", OR.reviewTukangNow(o.id, { stars: 1 }).error === "already");
  click("lang");
  const idOnly = Object.entries(id).filter(([k, v]) => /^(cp|rv|cl|nt|work)\./.test(k) && v !== en[k] && v.length > 6 && !/[{}]/.test(v)).map(([, v]) => v);
  for (const hh of [`#/complete/${o.id}`, `#/review/${o.id}`, `#/booking/${o.id}`, "#/orders"]) {
    const out = go(hh);
    check(`${hh} in English: no Indonesian completion/review copy`, idOnly.every((v) => !out.includes(v)));
  }
  click("lang");
  // Auto-release: a second order, homeowner silent for the class window (C-01).
  const o2 = OR.bookOrder({ tukang: pick, date: BK.addDays(BK.isoDay(Date.now()), 9), days: 1, skill: pick.skills[0], now: Date.now() + 1002 });
  OR.approveTukangNow(o2.id); OR.approveOwnerNow(o2.id, Object.fromEntries(SC.quizFor(o2.scope).map((q) => [q.id, q.correct]))); OR.payDepositNow(o2.id);
  OR.fundStageNow(o2.id, 1);
  OR.startWorkNow(o2.id, [PHOTO]);
  walkStages(o2.id);
  const w2 = OR.getOrder(o2.id);
  const t1 = Date.now();
  OR.submitCompletionNow(o2.id, { after: w2.work.before.map((b) => ({ beforeId: b.id, src: PHOTO, sameAngle: true })), checks: CP.checklistOf(w2), note: "ok" }, t1);
  const win = CP.inspectionHoursOf(w2) * 3600000;
  check("class timer: Ringan 24 / Sedang 48 / Berat 72 h, this job " + w2.deal.cls, win === { light: 24, medium: 48, heavy: 72 }[w2.deal.cls] * 3600000);
  OR.sweepOrders(t1 + win - 60000);
  check("homeowner silent < class window: still SUBMITTED", OR.getOrder(o2.id).escrow.state === "SUBMITTED");
  OR.sweepOrders(t1 + win + 60000);
  check("homeowner silent for the class window: auto-released by the system, counts as completed, review window open",
    OR.getOrder(o2.id).escrow.state === "RETENSI_DITAHAN" && OR.getOrder(o2.id).completion.by === "system" && OR.getOrder(o2.id).reviews.closesAt === t1 + win + 48 * 3600000 && CH.getThread(o2.id).some((m) => m.key === "chat.sys.autoReleased"));
  // Dispute: a third order, the homeowner disputes instead of confirming.
  const o3 = OR.bookOrder({ tukang: pick, date: BK.addDays(BK.isoDay(Date.now()), 12), days: 1, skill: pick.skills[0], now: Date.now() + 1003 });
  OR.approveTukangNow(o3.id); OR.approveOwnerNow(o3.id, Object.fromEntries(SC.quizFor(o3.scope).map((q) => [q.id, q.correct]))); OR.payDepositNow(o3.id);
  OR.fundStageNow(o3.id, 1);
  OR.startWorkNow(o3.id, [PHOTO]);
  walkStages(o3.id);
  const w3 = OR.getOrder(o3.id);
  OR.submitCompletionNow(o3.id, { after: w3.work.before.map((b) => ({ beforeId: b.id, src: PHOTO, sameAngle: true })), checks: CP.checklistOf(w3), note: "ok" });
  check("dispute (reason + photo) -> DISPUTED, release frozen, audit entry", OR.raiseDisputeNow(o3.id, { by: "owner", reason: "quality", photos: [PHOTO] }).ok
    && OR.getOrder(o3.id).escrow.state === "DISPUTED" && OR.getOrder(o3.id).escrow.log.at(-1).reason === "dispute" && OR.confirmCompletionNow(o3.id, CP.checklistOf(w3)).ok === false
    && (OR.sweepOrders(Date.now() + 100 * 3600000), OR.getOrder(o3.id).escrow.state === "DISPUTED") && go(`#/complete/${o3.id}`).includes(id["cp.dp.frozenTitle"]));
}

// English: no Indonesian leaking on the new screens
click("lang");
for (const hh of ["#/post?step=package", "#/orders", "#/posted/" + post.id, "#/posted/" + demoPost.id, "#/redirect/leaking_roof", "#/home"]) {
  const out = go(hh);
  check(`${hh} in English`, !out.includes(id["wc.title"]) && !out.includes(id["wc.source.ahsp"]) && !out.includes(id["wc.source.demo"]) && !out.includes(id["wc.hist.title"]) && !out.includes(id["jobStatus.open"]) && !out.includes(id["gp.package.lead"]) && !out.includes(id["redirect.why.leaking_roof"]) && !out.includes(id["avail.todayTitle"]) && (els.nav.innerHTML.match(/class="tl">[^<]+/g) || []).map((x) => x.slice(11)).join() === (["#/orders", "#/home"].includes(hh) ? "Home,Orders,Chat" : ""));
}
click("lang");
check("guided-posting, AHSP, work-class and matching files are cached offline (v27)", (() => { const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  // Direction C P5 (brief §5.6, §8): v32, and no photo is precached any more.
  return sw.includes('"v44"') && !/assets\/photos|\.jpg"/.test(sw) && ["lib/interest.js", "lib/matching/index.js", "lib/matching/rank.js", "components/match-card.js", "data/places.js"].every((f) => sw.includes(`"${f}"`)) && ["lib/work-class/index.js", "lib/work-class/classify.js", "lib/work-class/inputs.js", "lib/work-class/lock.js", "components/work-class.js"].every((f) => sw.includes(`"${f}"`)) && ["lib/pricing/map.js", "lib/pricing/wages.js", "lib/pricing/engine.js", "lib/pricing/traffic.js", "components/ahsp-card.js", "data/ahsp.js", "data/ahsp-se47-2026.json", "lib/estimate.js", "lib/posting.js", "lib/availability.js", "pages/post.js", "pages/posted.js", "pages/redirect.js", "pages/requests.js", "components/post-entry.js", "data/catalog.js", "assets/icons/dark/beranda.svg"].every((f) => sw.includes(`"${f}"`)); })());

// Role clarity (spec .kiro/specs/role-clarity/ E4): a posting walk that reads ONLY the summary card,
// then a role switch both ways through the router.
{
  const POST = await import(at("pages/post.js"));
  const STR = await import(at("lib/store.js"));
  STR.setRole("homeowner");
  PO.clearDraft();
  let steps = 0;
  for (let hs = go("#/post?step=package"); !hs.includes("data-summary-card") && steps < 30; steps++) {
    const d = PO.getDraft();
    if (d.step === "photo") PO.answer({ photo: "data:image/jpeg;base64,AAAA" });
    // The first choice on the screen that is not "don't know" (a tap on it).
    const pickM = [...hs.matchAll(/data-set="(package|trade|job|date)" data-val="([^"]+)"/g)].find((m) => m[2] !== "flex" || m[1] !== "date");
    const radio = [...hs.matchAll(/name="([^"]+)" value="([^"]+)" data-answer="[^"]+"( data-num="1")?/g)].filter((m) => m[2] !== "unknown");
    const byName = new Map();
    for (const m of radio) if (!byName.has(m[1])) byName.set(m[1], m);
    // Package: the owner picks Finishing (Renovasi asks the referral test instead).
    if (d.step === "package") PO.answer({ package: "finishing" });
    else if (pickM && d.step !== "photo") PO.answer({ [pickM[1]]: pickM[2] });
    for (const [name, m] of byName) {
      const v = m[3] ? Number(m[2]) : name === "surveyOptIn" ? m[2] === "yes" : m[2];
      const [k, sub] = name.split(".");
      PO.answer(sub ? { [k]: { [sub]: v } } : { [k]: v });
    }
    const r = POST.next(PO.getDraft());
    hs = go("#/post?step=" + (r.step || PO.getDraft().step));
  }
  const hs = go("#/post?step=review");
  const card = hs.slice(hs.indexOf("data-summary-card"), hs.indexOf("<details", hs.indexOf("data-summary-card")));
  // Direction C (mockup posting-estimate.html): the lines are ul.lines rows.
  const lines = [...card.matchAll(/<li><span class="meta">([^<]+)<\/span><span>([\s\S]*?)<\/span><\/li>/g)].map((m) => [m[1], m[2].replace(/<[^>]*>/g, "")]);
  const d = PO.getDraft();
  const total = PO.draftTotal(d);
  check("summary-only walk: every screen answered with one decision, the summary card has 5 plain lines",
    steps > 8 && lines.length === 5 && lines.map((l) => l[0]).join() === ["sum.what", "sum.total", "sum.deposit", "sum.dates", "sum.who"].map((k) => id[k]).join()
    && lines[1][1] === rupiahFmt(total) && lines[2][1] === rupiahFmt(PO.draftMoney(d).deposit) && !/AHSP|\bOH\b|escrow/i.test(card.replace(/<[^>]*>/g, " ")));
  check("summary-only walk: the full detail is one tap deeper, closed by default", hs.includes('<details class="layer" data-layer="more">') && hs.includes(id["gp.review.more"]) && hs.indexOf(id["gp.sum.class"]) > hs.indexOf('data-layer="more"'));
  const pub = PO.publish();
  check("summary-only walk: publish works without opening the detail", Boolean(pub) && PO.getPost(pub.id) && go("#/orders").includes(pub.id));
  const before = { posts: PO.getPosts().length, bookings: BK.getBookings().length, nav: (go("#/orders"), els.nav.innerHTML) };
  const ownerIds = BK.getBookings().map((b) => b.id);
  STR.setRole("tukang");
  const tOrders = go("#/orders");
  check("role switch homeowner -> tukang: no homeowner job, order, chat or badge", !tOrders.includes(pub.id) && PO.getPosts().length === 0 && !BK.getBookings().some((b) => ownerIds.includes(b.id))
    && R.navBadges("tukang").orders === BK.activeBookingCount() && !ownerIds.some((x) => tOrders.includes(x)) && !go("#/chat").includes(pub.id));
  IN.sayYes("s4", "t03");
  STR.setRole("homeowner");
  go("#/orders");
  check("role switch tukang -> homeowner: everything back, nothing lost, tukang answer not shown", PO.getPosts().length === before.posts && BK.getBookings().length === before.bookings && els.nav.innerHTML === before.nav && !IN.getInterest().some((e) => e.postId === "s4"));
}

// Leaderboard, stage escrow and earnings (spec leaderboard-escrow E1-E3)
{
  const STR = await import(at("lib/store.js"));
  const go = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  const cnt = (s, sub) => s.split(sub).length - 1;
  STR.setRole("homeowner");
  let hs = go("#/account");
  check("Akun drawer: leaderboard link for the homeowner, no earnings link", hs.includes('href="#/leaderboard"') && !hs.includes('href="#/earnings"'));
  hs = go("#/leaderboard");
  // K-14: ONE filter bar (City / Skill buttons opening search sheets) instead of two chip scrollers.
  check("leaderboard opens on the homeowner's own city (Kota Bandung) and a skill; one filter bar for city and skill, no national board",
    hs.includes(`data-open-sheet="lb-city">${id["lb.cityIs"].replace("{city}", id["city.kota_bandung"])}`) && hs.includes("lb-row") && hs.includes(`<p class="foot">${id["lb.foot"]}</p>`)
    && !/nasional|national/i.test(hs.replace(`<p class="foot">${id["lb.foot"]}</p>`, "")) && cnt(hs, '<div class="lb-filter') === 1 && !hs.includes('class="scroller"') && cnt(hs, 'aria-current="page"') === 2);
  check("leaderboard (E-22): only tukang with 5 jobs from 3 homeowners are ranked; gate rule shown; five plain meanings; weights in the detail layer",
    !hs.includes('data-new="1"') && !hs.includes('data-tukang="t18"') && hs.includes('data-tukang="t13"') && hs.includes("data-gate") && ["quality", "punctuality", "honesty", "warranty", "response"].every((c) => hs.includes(id["lb.m." + c]))
    && hs.indexOf(tfill(id["lb.weight"], { pct: 30 })) > hs.indexOf("<details"));
  hs = go("#/worker/t19");
  check("below the gate: not on its own board (Kab. Bandung painting)", !go("#/leaderboard?city=kab_bandung&skill=painting").includes('data-tukang="t19"') && go("#/leaderboard?city=kab_bandung&skill=painting").includes('data-tukang="t16"'));
  hs = go("#/worker/t19");
  // E-25: the profile is separate from the board (badge + rating only); the progress is the tukang's own standing view.
  check("below the gate: the profile shows no rank and no progress (badge + rating only)", !hs.includes(tfill(id["lb.progress"], { jobs: 3, needJobs: 5, owners: 2, needOwners: 3 })) && !hs.includes("data-lb-badge"));
  hs = go("#/worker/t18");
  check("no paid job yet: the Tukang Baru badge on the profile", hs.includes(id["lb.new"]));
  {
    const PRF = await import(at("lib/profile.js"));
    STR.setRole("tukang"); PRF.setProfileTukangId("t19");
    // Feature map §4.3: the own standing moved from Beranda to the Akun row "Peringkatmu".
    check("below the gate: the tukang's own Akun 'Peringkatmu' row shows the progress in plain words", go("#/account").includes(tfill(id["lb.progress"], { jobs: 3, needJobs: 5, owners: 2, needOwners: 3 })) && !go("#/home").includes("data-lb-entry"));
    PRF.setProfileTukangId("t03"); STR.setRole("homeowner");
  }
  hs = go("#/home");
  check("owner leaderboard entry lives in Akun, not on Rumah (feature map §4.5)", !hs.includes('data-lb-entry="owner"') && go("#/account").includes('href="#/leaderboard"'));
  STR.setRole("tukang");
  // Feature map §4.3: the earnings and rank cards left Beranda; they are the Akun rows "Penghasilan" and "Peringkatmu".
  hs = go("#/account");
  const earnHome = Number((hs.match(/data-earn-entry="(\d+)"/) || [])[1]);
  const earnPage = Number((go("#/earnings").match(/data-earn-total="(\d+)"/) || [])[1]);
  check("tukang Akun: 'Penghasilan' row = the Earnings hero total, opens #/earnings; not on Beranda", earnHome > 0 && earnHome === earnPage && hs.includes('href="#/earnings" data-row="earnings" data-earn-entry=') && hs.includes(`<strong>${id["earn.title"]}</strong>`) && !go("#/home").includes("data-earn-entry"));
  hs = go("#/account");
  check("tukang Akun: 'Peringkatmu' row with the own standing, opens the board; not on Beranda", hs.includes('data-lb-entry="tukang"') && hs.includes(id["home.lbTukangTitle"]) && hs.includes("#/leaderboard?city=") && !go("#/home").includes("data-lb-entry"));
  {
    // The tukang scope emptied for this check only, then restored.
    const keep = Object.fromEntries(Object.keys(store).filter((k) => /^mytukang:tukang:(bookings|notifications)$/.test(k)).map((k) => [k, store[k]]));
    for (const k of Object.keys(keep)) delete store[k];
    hs = go("#/orders");
    check("tukang Pesanan empty state: tukang copy + 'Lihat pekerjaan di dekatmu' to the tukang home, never 'Cari tukang'",
      hs.includes('data-empty="tukang"') && hs.includes(id["orders.tk.emptyTitle"]) && hs.includes(id["orders.tk.emptyText"]) && hs.includes(`href="#/home">${id["orders.tk.cta"]}`) && !hs.includes(id["orders.cta"]) && !hs.includes('href="#/search"'));
    Object.assign(store, keep);
  }
  hs = go("#/account");
  check("Akun drawer (tukang): earnings link", hs.includes('href="#/earnings"'));
  hs = go("#/earnings");
  check("earnings: hero total, Monday-first grid, legend, per-day sheets, penalty only as a deduction, no platform line",
    hs.includes('<section class="surface sec" data-earn-total="') && hs.includes(">" + id["cal.wd1"] + "<") && hs.indexOf(id["cal.wd1"]) < hs.indexOf(id["cal.wd0"]) && hs.includes(id["earn.legend.penalty"])
    && cnt(hs, 'data-open-sheet="day-') === cnt(hs, 'class="sheet-wrap"') && !/platform/i.test(hs) && hs.includes('data-deduction="penalty"'));
  const total = Number(hs.match(/data-earn-total="(\d+)"/)[1]);
  check("earnings: the hero total equals the Total row", hs.includes(`<span class="price">${rupiahFmt(total)}</span></li>\n</ul>`));
  hs = go("#/earnings?m=-1");
  check("earnings: previous month, next arrow back to this month", hs.includes('href="#/earnings?m=0"') && hs.includes('href="#/earnings?m=-2"'));
  click("lang");
  const idOnly = Object.entries(id).filter(([k, v]) => /^(lb|earn|st|cash|cal)\./.test(k) && v !== en[k] && v.length > 6 && !/[{}]/.test(v)).map(([, v]) => v);
  for (const h of ["#/earnings", "#/leaderboard", "#/account"]) {
    const out = go(h);
    check(`${h} in English (tukang): no Indonesian P9 copy`, idOnly.every((v) => !out.includes(v)));
  }
  STR.setRole("homeowner");
  check("#/leaderboard in English (homeowner): no Indonesian P9 copy", idOnly.every((v) => !go("#/leaderboard").includes(v)));
  click("lang");
}

// The exact count (design §16.3).
console.log(`smoke: ${nOk} OK, ${nFail} FAIL`);
process.exit(ok ? 0 : 1);
