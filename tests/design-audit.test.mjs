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

test("R2: one index, Pengaturan first, Keluar last, brief order; each row icon + title + summary + chevron", () => {
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    ST.setRole("homeowner");
    let h = page("#/account");
    assert.deepEqual(rows(h), ["settings", "leaderboard", "history", "ratings", "reputation", "about", "security", "logout"]);
    assert.equal((h.match(/data-index/g) || []).length, 1, "one menu index");
    for (const li of h.split('<ul class="card menu index" data-index>')[1].split("</ul>")[0].split("<li>").slice(1)) {
      assert.match(li, /^<(a href="#\/[a-z/]+"|button type="button")[^>]*><svg class="ic"[\s\S]*<strong>[^<]+<\/strong><span class="meta">[^<]+<\/span><\/span><svg class="ic chev"/, li.slice(0, 80));
    }
    ST.setRole("tukang");
    h = page("#/account");
    assert.deepEqual(rows(h), ["settings", "earnings", "leaderboard", "history", "reputation", "work", "about", "security", "logout"]);
    // R1: role switch, then the identity card, then the index.
    assert.ok(h.indexOf('data-open-sheet="role-sheet"') < h.indexOf('class="avatar lg"') && h.indexOf('class="avatar lg"') < h.indexOf("data-index"));
  }
  I.setLang("id");
  ST.setRole("homeowner");
});

test("R3: the sub-pages carry the profile parts (work = the C profile); nothing of the old page is lost", () => {
  ST.setRole("homeowner");
  assert.equal(HP.homeownerProfile(), [HP.homeownerHead(), HP.homeownerJobs(), HP.homeownerRatings()].join("\n"));
  const index = page("#/account");
  assert.ok(index.includes(HP.homeownerHead()));
  assert.ok(page("#/account/history").includes(HP.homeownerJobs()));
  assert.ok(page("#/account/ratings").includes(HP.homeownerRatings()));
  const rep = page("#/account/reputation");
  assert.ok(rep.includes(`${id["rep.title"]} <span class="tag sim">${id.sim}</span>`) && rep.includes(id["rep.homeowner"]) && rep.includes(id["rep.tukang"]) && rep.includes(id["rep.note"]));
  assert.ok(page("#/account/about").includes(id["profile.aboutText"]));
  const sec = page("#/account/security");
  assert.ok(sec.includes("+62 812 0000 1234") && sec.includes(id["account.until"]));
  assert.ok(index.includes('data-open-sheet="logout-sheet"') && index.includes(id["logout.text"].replace("{phone}", "+62 812 0000 1234")));
  // Every sub-page has a way back to the index: the back button of the pushed-screen header (design §10.3).
  for (const s of ["history", "ratings", "reputation", "about", "security"]) { page("#/account/" + s); assert.ok(els.top.innerHTML.includes('class="back" href="#/account"'), s); }
  ST.setRole("tukang");
  const strip = (h) => h.replace(/<p class="meta plain"[\s\S]*?<\/p>/g, "");
  for (const tid of ["t03", "t04", "t12"]) {
    PR.setProfileTukangId(tid);
    const whole = TP.tukangProfile();
    const parts = [TP.tukangHead(), TP.tukangWorkProfile(), TP.tukangPortfolio()];
    // Every part is on a page (the work page is the Direction C profile, brief §5b; the
    // plain-word explanation layer is added on the page, so it is taken out to compare).
    assert.ok(page("#/account").includes(parts[0]) && strip(page("#/account/work")).includes(parts[1]) && page("#/account/history").includes(parts[2]), tid);
    for (const p of parts) for (const chunk of p.split("\n")) assert.ok(whole.includes(chunk), `${tid}: ${chunk.slice(0, 40)}`);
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
  const rated = DEMO_HOMEOWNER.jobs.filter((j) => j.ratingGiven != null);
  const avg = (rated.reduce((s, j) => s + j.ratingGiven, 0) / rated.length).toFixed(1).replace(".", ",");
  let h = page("#/account");
  assert.ok(h.includes(id["acct.history.sumOwner"].replace("{n}", jobs)), "jobs done");
  assert.ok(h.includes(id["acct.ratings.sum"].replace("{avg}", avg).replace("{n}", rated.length)), "average given");
  assert.equal(avg, "4,7");
  // Settings row names the appearance (spec direction-c-implementation R15; was: the palette).
  assert.ok(h.includes(`${id["appearance." + T.getAppearance()]} · `), "settings summary names the appearance");
  T.setAppearance("gelap");
  T.setContrast(true);
  assert.ok(page("#/account").includes(`${id["appearance.gelap"]} · ${id["settings.contrastOn"]} · `));
  T.setContrast(false);
  T.setAppearance("halloween");
  I.setLang("en");
  h = page("#/account");
  assert.ok(h.includes(en["acct.history.sumOwner"].replace("{n}", jobs)) && h.includes(en["acct.ratings"]) && !h.includes(id["acct.ratings"]));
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

test("R5: the six appearance token sets in CSS = lib/tokens.js; every text class measured (spec direction-c-implementation R15, R3.7)", () => {
  const CSS = readFileSync(join(ROOT, "css/app.css"), "utf8");
  const block = (sel) => { const i = CSS.indexOf(sel + "{"); assert.ok(i >= 0, sel); return CSS.slice(i, CSS.indexOf("}", i)); };
  const rows = [];
  for (const a of TOK.APPEARANCES) for (const hc of [false, true]) {
    const sel = a === "terang" && hc ? ':root[data-appearance="terang"][data-contrast="on"]' : TOK.selectorOf(a, hc);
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
  T.setAppearance("terang");
  ST.setRole("homeowner");
  const h = page("#/home");
  assert.ok(/<svg class="cat-ic" data-icon="cat"[^>]*>(<(path|polygon) fill="var\(--ic-[12]\)"[^>]*\/>)+<\/svg>/.test(h), "tile icon from tokens");
  assert.ok(!/<img[^>]*assets\/icons\//.test(h + els.nav.innerHTML), "no fixed-colour icon file in the page or the nav");
  T.setAppearance("halloween");
});

test("R6: Terang and Gelap render nothing seasonal; no Halloween element ever sits in the header (spec direction-c-implementation R17.3)", () => {
  for (const ap of ["terang", "gelap"]) {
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
