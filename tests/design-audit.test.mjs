// Design audit (spec .kiro/specs/design-audit/): Akun as an index of labelled
// rows with the long tail on sub-pages (content unchanged), semantic palette
// tokens with no hardcoded violet, inline icons that keep the final files'
// geometry, and Halloween placement / off state.
// Run: node --test
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const R = await import(at("lib/router.js"));
await R.preload();
const ST = await import(at("lib/store.js"));
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const T = await import(at("lib/theme.js"));
const PR = await import(at("lib/profile.js"));
const HP = await import(at("components/homeowner-profile.js"));
const TP = await import(at("components/tukang-profile.js"));
const SH = await import(at("components/icon-shapes.js"));
const TOK = await import(at("lib/tokens.js"));
const { contrast } = await import(at("lib/contrast.js"));
const { DEMO_HOMEOWNER } = await import(at("data/account.js"));
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));

const page = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };
const rows = (h) => [...h.matchAll(/data-row="([a-z]+)"/g)].map((m) => m[1]);
A.requestOtp("0812 0000 1234");
A.verifyOtp("123456");
R.start();

// Direction C (design §10.6, mockup account.html): the identity head, then ONE
// surface of rows in the §10.6 order, row 1 the side switch, Keluar last.
const OWNER_ROWS = ["switch", "settings", "history", "ratings", "leaderboard", "protection", "security", "about", "logout"];
const WORKER_ROWS = ["switch", "settings", "earnings", "work", "strikes", "history", "leaderboard", "security", "about", "logout"];
test("R2 (design §10.6): one index of rows in the §10.6 order, switch first, Keluar last; each row icon + title + summary + chevron", () => {
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    ST.setRole("homeowner");
    let h = page("#/account");
    assert.deepEqual(rows(h), OWNER_ROWS);
    assert.equal((h.match(/data-index/g) || []).length, 1, "one menu index");
    for (const li of h.split('<ul class="surface idx sec" data-index>')[1].split("</ul>")[0].split(/<li[^>]*>/).slice(1)) {
      assert.match(li, /^<(a class="rowlink" href="#\/[a-z/?=&;-]+"|button type="button" class="rowlink")[^>]*><span class="ico" aria-hidden="true"><svg class="ic"[\s\S]*<strong>[^<]+<\/strong><span class="meta">[^<]+<\/span><\/span><svg class="ic chev"/, li.slice(0, 80));
    }
    ST.setRole("tukang");
    h = page("#/account");
    assert.deepEqual(rows(h), WORKER_ROWS);
    // Identity head, then the index whose first row is the switch.
    assert.ok(h.indexOf('class="face lg"') < h.indexOf("data-index") && h.indexOf("data-index") < h.indexOf('data-open-sheet="role-sheet"'));
  }
  I.setLang("id");
  ST.setRole("homeowner");
});

test("R3: the sub-pages carry the profile parts (work = the C profile); nothing of the old page is lost", () => {
  ST.setRole("homeowner");
  // K-01 (combined fix session 2): Akun shows the number masked everywhere.
  const phone = "+62 812-••••-1234";
  assert.equal(HP.homeownerProfile(DEMO_HOMEOWNER, phone), [HP.homeownerHead(DEMO_HOMEOWNER, phone), HP.homeownerJobs(), HP.homeownerRatings()].join("\n"));
  const index = page("#/account");
  assert.ok(index.includes(HP.homeownerHead(DEMO_HOMEOWNER, phone)));
  assert.ok(page("#/account/history").includes(HP.homeownerJobs()));
  // Penilaian Pemilik (brief §5b): one page with the reputation card AND the ratings given; "reputation" is its alias.
  for (const sec of ["ratings", "reputation"]) {
    const rep = page("#/account/" + sec);
    assert.ok(rep.includes(HP.homeownerRatings()), sec);
    assert.ok(rep.includes(`<h2 class="grow">${id["rep.title"]}</h2><span class="sim">${id.sim}</span>`) && rep.includes(id["rep.homeowner"]) && rep.includes(id["rep.tukang"]) && rep.includes(id["rep.note"]), sec);
    assert.ok(els.top.innerHTML.includes(`<span class="title">${id["acct.ownerRatings"]}</span>`), sec);
  }
  // Cara uang Anda dilindungi: the former Rumah protection card.
  const pr = page("#/account/protection");
  assert.ok(pr.includes(id["home.protectTitle"]) && pr.includes(id["home.protectText"]) && pr.includes(`<span class="sim">${id.sim}</span>`));
  assert.ok(page("#/account/about").includes(id["profile.aboutText"]));
  const sec = page("#/account/security");
  // K-01/K-17: masked number + change number, sessions + log out, the coming-soon notice, delete
  // account; no raw session-expiry date, no password/2FA control.
  assert.ok(sec.includes(phone) && !sec.includes("+62 812 0000 1234") && sec.includes('data-change="open"') && sec.includes("data-sec-sessions")
    && sec.includes('data-open-sheet="logout-sheet"') && sec.includes(id["sec.soonTitle"]) && sec.includes('data-open-sheet="delete-sheet"'));
  const soon = /<section[^>]*data-sec-soon>[\s\S]*?<\/section>/.exec(sec)?.[0] || "";
  assert.ok(soon && !/<button|<a |<input/.test(soon), "the coming-soon notice is a notice, no controls");
  assert.ok(!sec.includes("Tetap masuk sampai") && !/kata sandi<\/(button|a)/i.test(sec), "no session-expiry date, no password control");
  assert.ok(index.includes('data-open-sheet="logout-sheet"') && index.includes(id["logout.text"].replace("{phone}", phone)));
  // Every sub-page has a way back to the index: the back button of the pushed-screen header (design §10.3).
  for (const s of ["history", "ratings", "reputation", "protection", "about", "security"]) { page("#/account/" + s); assert.ok(els.top.innerHTML.includes('class="back" href="#/account"'), s); }
  ST.setRole("tukang");
  for (const s of ["history", "work", "reputation", "strikes", "about", "security"]) { page("#/account/" + s); assert.ok(els.top.innerHTML.includes('class="back" href="#/account"'), s); }
  const strip = (h) => h.replace(/<p class="meta plain"[\s\S]*?<\/p>/g, "");
  for (const tid of ["t03", "t04", "t12"]) {
    PR.setProfileTukangId(tid);
    const whole = TP.tukangProfile(phone);
    const parts = [TP.tukangHead(phone), TP.tukangWorkProfile(), TP.tukangPortfolio()];
    // Every part is on a page (the work page is the Direction C profile, brief §5b; the
    // plain-word explanation layer is added on the page, so it is taken out to compare).
    assert.ok(page("#/account").includes(parts[0]) && strip(page("#/account/work")).includes(parts[1]) && page("#/account/history").includes(parts[2]), tid);
    for (const p of parts) for (const chunk of p.split("\n")) assert.ok(whole.includes(chunk), `${tid}: ${chunk.slice(0, 40)}`);
    // The worker's reputation card is on Profil saya ("reputation" is its alias).
    assert.ok(strip(page("#/account/reputation")).includes(parts[1]) && page("#/account/work").includes(id["rep.tukang"]), tid);
    // Nothing of the old page is lost: head, work (skills, area, rate, hours, overtime),
    // ladder, team, verification, BPJS and portfolio content are all on the Akun pages.
    const x = PR.getProfileTukang();
    const all = ["", "/work", "/history"].map((s) => page("#/account" + s)).join("\n");
    const fmt = (n) => "Rp" + n.toLocaleString("id-ID");
    const want = [x.name, ...x.skills.map((k) => id["skill." + k]), ...(x.areas || [x.city]).map((c) => id["city." + c]), fmt(x.dailyRate), fmt(x.overtimeRate),
      x.hours.start.replace(":", "."), x.hours.end.replace(":", "."), id["tp.ladderTitle"], id["role." + x.role], id["tp.teamTitle"],
      `<strong>${id["verify." + x.verification.path]}</strong>`, id["tp.bpjsLabel"], id["bpjs." + x.bpjsBpu], id["tp.portfolioTitle"],
      ...(x.portfolio || []).map((w) => id["portfolio.title." + w.id]), ...(x.references || []).map((r) => r.name)];
    for (const w of want) assert.ok(all.includes(w), `${tid}: ${w}`);
  }
  PR.setProfileTukangId("t03");
  ST.setRole("homeowner");
});

test("R3.2: row summaries come from the sub-page data (id + en)", () => {
  ST.setRole("homeowner");
  const jobs = DEMO_HOMEOWNER.jobs.length;
  let h = page("#/account");
  assert.ok(h.includes(id["acct.history.sumOwner"].replace("{n}", jobs)), "jobs done");
  // Penilaian Pemilik is fact-based, not stars (Final AD-12, §3.x two-sided rating): the row counts the
  // assessments; the mockup's "4,8 dari 6" star summary is not adopted (Final > mockup). The sub-page
  // shows the fact record, no homeowner star average (owner decision A2, 22 Nov 2026).
  const sum = id["acct.ownerRatings.sum"].replace("{n}", jobs);
  assert.equal(sum, "Dari tukang: 6 penilaian, berdasarkan kejadian nyata");
  assert.ok(h.includes(sum), "reputation received");
  const rp = page("#/account/ratings");
  const ownerLine = rp.slice(rp.indexOf('<li class="stack"'), rp.indexOf("</li>", rp.indexOf('<li class="stack"')));
  assert.ok(ownerLine.includes(id["rep.homeowner"]) && !/star|<strong>|\d,\d/.test(ownerLine) && !rp.includes(`6 ${id["rep.reviews"]}`), "no homeowner star average");
  assert.ok(rp.includes('<span class="facts" data-owner-record>\n<span>Bayar tepat waktu 6 dari 6</span>\n<span>5 dari 6 pekerjaan terakhir menyediakan makan</span>\n<span>Membatalkan 0× dalam 90 hari</span>\n</span>'));
  // The average of the ratings given stays on the same sub-page.
  const rated = DEMO_HOMEOWNER.jobs.filter((j) => j.ratingGiven != null);
  const avg = (rated.reduce((s, j) => s + j.ratingGiven, 0) / rated.length).toFixed(1).replace(".", ",");
  assert.equal(avg, "4,7");
  assert.ok(page("#/account/ratings").includes(`<strong>${avg}</strong>`));
  h = page("#/account");
  // Settings row names the appearance (spec direction-c-implementation R15; was: the palette).
  assert.ok(h.includes(`${id["appearance." + T.getAppearance()]} · `), "settings summary names the appearance");
  T.setAppearance("gelap");
  T.setContrast(true);
  assert.ok(page("#/account").includes(`${id["appearance.gelap"]} · ${id["settings.contrastOn"]} · `));
  T.setContrast(false);
  // Palette brief: the summary names the new keys in the reading language.
  T.setAppearance("hijau");
  assert.ok(page("#/account").includes(`${id["appearance.hijau"]} · `));
  T.setAppearance("biru");
  I.setLang("en");
  assert.ok(page("#/account").includes(`${en["appearance.biru"]} · `) && en["appearance.biru"] === "Blue");
  I.setLang("id");
  T.setAppearance("halloween");
  I.setLang("en");
  h = page("#/account");
  assert.ok(h.includes(en["acct.history.sumOwner"].replace("{n}", jobs)) && h.includes(en["acct.ownerRatings"]) && !h.includes(id["acct.ownerRatings"]));
  I.setLang("id");
});

test("R8: new copy in id + en, no banned words, no 'best' label", () => {
  const keys = Object.keys(id).filter((k) => /^(acct\.|appearance\.)/.test(k));
  assert.ok(keys.length >= 15);
  for (const k of keys) {
    assert.ok(k in en && en[k], k);
    for (const v of [id[k], en[k]]) assert.ok(!/terbaik|dijamin 100%|nomor satu|\bbest\b/i.test(v), `${k}: ${v}`);
  }
});

test("R5: the eight appearance token sets in CSS = lib/tokens.js; every text class measured (spec direction-c-implementation R15, R3.7; palette brief)", () => {
  const CSS = readFileSync(join(ROOT, "css/app.css"), "utf8");
  const block = (sel) => { const i = CSS.indexOf(sel + "{"); assert.ok(i >= 0, sel); return CSS.slice(i, CSS.indexOf("}", i)); };
  const rows = [];
  for (const a of TOK.APPEARANCES) for (const hc of [false, true]) {
    const sel = TOK.selectorOf(a, hc);
    const css = block(sel);
    const v = TOK.TOKENS[a][hc ? "hc" : "base"];
    assert.deepEqual(Object.keys(v).sort(), Object.keys(TOK.VARS).sort(), `${a}/${hc} complete`);
    for (const [k, name] of Object.entries(TOK.VARS)) assert.ok(css.includes(`${name}:${v[k]}`), `${sel} ${name}:${v[k]}`);
    const need = (fg, bg, min, what) => { const c = contrast(v[fg] || fg, v[bg] || bg); rows.push(`${a}${hc ? "+hc" : ""} ${what} ${fg}/${bg} ${c.toFixed(2)}`); assert.ok(c >= min, `${a}${hc ? "+hc" : ""} ${what} ${fg} on ${bg} ${c.toFixed(2)} < ${min}`); };
    for (const bg of ["bg", "sheet", "sunk"]) { need("text", bg, 7, "body"); need("meta", bg, 7, "meta"); need("edge", bg, 3, "edge"); }
    for (const bg of ["bg", "sheet"]) { need("brandText", bg, 4.5, "link"); need("brand", bg, 3, "selected edge"); }
    need("brandText", "brandSoft", 4.5, "tag/avatar");
    need("ok", "okBg", 4.5, "tag"); need("warn", "warnBg", 4.5, "tag DEMO"); need("bad", "badBg", 4.5, "tag");
    need("onBrand", "brand", 4.5, "button");
  }
  assert.equal(rows.filter((r) => / body text\/bg /.test(r)).length, 8, "eight states measured");
  // Palette brief: no terracotta or cream left in any chrome token set.
  assert.ok(!/A3461F|F6EEE1/i.test(JSON.stringify(TOK.TOKENS)) && !/A3461F|F6EEE1/i.test(CSS), "no terracotta #A3461F or cream #F6EEE1");
  assert.ok(contrast(TOK.BADGE.text, TOK.BADGE.bg) >= 4.5, "badge");
  assert.ok(CSS.includes(`--badge:${TOK.BADGE.bg}`));
  console.log(rows.join("\n"));
});

test("R5.3: no hardcoded violet outside the token blocks and the logo assets", () => {
  const VIOLET = /#(5B21B6|A78BFA|7C3AED|DDD6FE|EDE9FE|2E1065|F5F0FF|1A1033|221544|2A1B4E|46335E|E8DEF8|060510|3B2F5C|C4B5FD|8B5CF6|6D28D9|4C1D95)\b|rgba?\((91,\s*33,\s*182|26,\s*16,\s*51|34,\s*21,\s*68)/i;
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!/^(\.git|node_modules|mockup|tests|assets|\.kiro|docs)$/.test(f)) walk(p); } else if (/\.(js|css|html|webmanifest)$/.test(f)) files.push(p); } };
  walk(ROOT);
  const hits = [];
  for (const f of files) {
    const rel = relative(ROOT, f);
    if (rel === "lib/tokens.js" || rel === "components/icon-shapes.js") continue;
    let src = readFileSync(f, "utf8");
    if (rel === "css/app.css") src = src.slice(src.indexOf("/* ---- Base ---- */"));
    // The favicon is the logo mark (a logo image, inline in index.html).
    if (rel === "index.html") src = src.replace(/<link rel="icon"[^>]*>/, "");
    // lib/contrast.js documents its input format with an example value.
    if (rel === "lib/contrast.js") src = src.replace(/^\/\/.*$/gm, "");
    src.split("\n").forEach((line, i) => { if (VIOLET.test(line)) hits.push(`${rel}:${i + 1}`); });
  }
  assert.deepEqual(hits, []);
});

test("R5: inline icons keep the final files' geometry and take their colours from the appearance tokens", () => {
  const parse = (f) => [...readFileSync(join(ROOT, "assets/icons", f), "utf8").matchAll(/<(path|polygon|circle|rect)\b([^>]*)\/>/g)].map((m) => m[2]);
  const check = (file, shapes) => {
    const els0 = parse(file);
    assert.equal(els0.length, shapes.length, file);
    shapes.forEach(([, attrs], i) => assert.equal(els0[i].replace(/\sfill="#[0-9A-Fa-f]{6}"/, "").trim(), attrs, `${file} #${i} geometry`));
  };
  for (const [n, shapes] of Object.entries(SH.BASE)) {
    check(`dark/${n}.svg`, shapes);
    try { statSync(join(ROOT, "assets/icons", n + ".svg")); check(`${n}.svg`, shapes); } catch { /* nav icons have no light file */ }
    check(`halloween/${n}.svg`, SH.HALLOWEEN_SHAPES[n]);
  }
  T.setAppearance("biru");
  ST.setRole("homeowner");
  const h = page("#/home");
  assert.ok(/<svg class="cat-ic" data-icon="cat"[^>]*>(<(path|polygon) fill="var\(--ic-[12]\)"[^>]*\/>)+<\/svg>/.test(h), "tile icon from tokens");
  assert.ok(!/<img[^>]*assets\/icons\//.test(h + els.nav.innerHTML), "no fixed-colour icon file in the page or the nav");
  T.setAppearance("halloween");
});

test("R6: Biru, Hijau and Gelap render nothing seasonal; no Halloween element ever sits in the header (spec direction-c-implementation R17.3)", () => {
  for (const ap of ["biru", "hijau", "gelap"]) {
    T.setAppearance(ap);
    for (const role of ["homeowner", "tukang"]) {
      ST.setRole(role);
      for (const h of ["#/home", "#/search", "#/orders", "#/chat", "#/account", "#/account/history", "#/account/ratings", "#/settings", "#/leaderboard", "#/earnings", "#/requests"]) {
        const m = page(h);
        assert.ok(!/class="hw[ -]|hw-stage|--hw-(ic|tile)-|halloween\//.test(m + els.top.innerHTML + els.nav.innerHTML), `${ap} ${role} ${h}`);
      }
    }
  }
  T.setAppearance("halloween");
  for (const role of ["homeowner", "tukang"]) {
    ST.setRole(role);
    for (const h of ["#/home", "#/orders", "#/chat", "#/account", "#/settings"]) { page(h); assert.ok(!/hw/.test(els.top.innerHTML), `header ${role} ${h}`); }
  }
  ST.setRole("homeowner");
  // Ratings stay functional stars under Halloween.
  assert.ok(!page("#/account/ratings").includes("hw-pumpkin"));
  delete store["mytukang:appearance"];
});
