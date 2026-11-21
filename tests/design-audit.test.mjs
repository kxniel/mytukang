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
A.requestOtp("0812 0000 0000");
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

test("R3: the sub-pages carry the unchanged profile parts; nothing of the old page is lost", () => {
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
  assert.ok(sec.includes("+62 812 0000 0000") && sec.includes(id["account.until"]));
  assert.ok(index.includes('data-open-sheet="logout-sheet"') && index.includes(id["logout.text"].replace("{phone}", "+62 812 0000 0000")));
  // Every sub-page has a way back to the index.
  for (const s of ["history", "ratings", "reputation", "about", "security"]) assert.ok(page("#/account/" + s).includes('href="#/account"'), s);
  ST.setRole("tukang");
  for (const tid of ["t03", "t04", "t12"]) {
    PR.setProfileTukangId(tid);
    const whole = TP.tukangProfile();
    const parts = [TP.tukangHead(), TP.tukangWorkProfile(), TP.tukangPortfolio()];
    // The old page = picker, head, work, ladder, team, verification, portfolio: every part is on a page now.
    assert.ok(page("#/account").includes(parts[0]) && page("#/account/work").includes(parts[1]) && page("#/account/history").includes(parts[2]), tid);
    for (const p of parts) for (const chunk of p.split("\n")) assert.ok(whole.includes(chunk), `${tid}: ${chunk.slice(0, 40)}`);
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
  assert.ok(h.includes(`${id["palette.short.violet"]} · `), "settings summary names the palette");
  T.setPalette("navy");
  assert.ok(page("#/account").includes(`${id["palette.short.navy"]} · `));
  T.setPalette("violet");
  I.setLang("en");
  h = page("#/account");
  assert.ok(h.includes(en["acct.history.sumOwner"].replace("{n}", jobs)) && h.includes(en["acct.ratings"]) && !h.includes(id["acct.ratings"]));
  I.setLang("id");
});

test("R8: new copy in id + en, no banned words, no 'best' label", () => {
  const keys = Object.keys(id).filter((k) => /^(acct\.|palette\.short\.)/.test(k));
  assert.ok(keys.length >= 15);
  for (const k of keys) {
    assert.ok(k in en && en[k], k);
    for (const v of [id[k], en[k]]) assert.ok(!/terbaik|dijamin 100%|nomor satu|\bbest\b/i.test(v), `${k}: ${v}`);
  }
});

test("R5: palette tokens in CSS = lib/tokens.js; every pair measured", () => {
  const CSS = readFileSync(join(ROOT, "css/app.css"), "utf8");
  const block = (sel) => { const i = CSS.indexOf(sel + "{"); assert.ok(i >= 0, sel); return CSS.slice(i, CSS.indexOf("}", i)); };
  const css = { violet: { light: block(":root"), dark: block(':root[data-theme="dark"]') } };
  for (const p of ["navy", "contrast"]) css[p] = { light: block(`:root[data-palette="${p}"]`), dark: block(`:root[data-theme="dark"][data-palette="${p}"]`) };
  const VAR = { primary: "--primary", tint: "--primary-tint", surface: "--surface", surface2: "--surface-2", bg: "--bg", border: "--border",
    heroA: "--hero-a", heroB: "--hero-b", heroBlob: "--hero-blob", heroSub: "--hero-sub", brandInk: "--brand-ink", ic1: "--ic-1", ic2: "--ic-2" };
  for (const p of TOK.PALETTES) for (const m of TOK.MODES) {
    const v = TOK.PALETTE[p][m];
    for (const [k, name] of Object.entries(VAR)) assert.ok(css[p][m].includes(`${name}:${v[k]}`), `${p}/${m} ${name}:${v[k]}`);
    // Text on the hero, small hero text, brand ink on the white hero link.
    assert.ok(contrast("#FFFFFF", v.heroA) >= 7 && contrast("#FFFFFF", v.heroB) >= 7, `${p}/${m} hero text`);
    assert.ok(contrast(v.heroSub, v.heroB) >= 7 && contrast(v.brandInk, "#FFFFFF") >= 7 && contrast(v.heroB, "#FFFFFF") >= 7, `${p}/${m} hero ink`);
  }
  for (const p of TOK.PALETTES) {
    const n = TOK.NAV[p];
    const light = css[p].light;
    for (const [name, val] of [["--nav-rgb", n.pill], ["--nav-rgb-dark", n.pillDark], ["--nav-ind", n.indicator], ["--nav-on", n.onIndicator], ["--nav-ic-1", n.ic1], ["--nav-ic-2", n.ic2]]) assert.ok(light.includes(`${name}:${val}`), `${p} ${name}`);
    assert.ok(contrast(n.onIndicator, n.indicator) >= 7, `${p} nav label ${contrast(n.onIndicator, n.indicator).toFixed(2)}`);
    assert.ok(contrast(n.ic2, n.indicator) >= 4.5, `${p} nav icon`);
    const pill = "#" + n.pill.split(",").map((x) => Number(x).toString(16).padStart(2, "0")).join("");
    assert.ok(contrast("#9CA3AF", pill) >= 4.5, `${p} inactive label on the solid pill`);
    assert.ok(light.includes(`--hw-ic-1:${TOK.halloweenIc1(p)}`) || (p === "violet" && css.violet.light.includes(`--hw-ic-1:${TOK.halloweenIc1(p)}`)), `${p} Halloween icon tint`);
  }
  // Violet = the original values (pixel-identical default look).
  assert.deepEqual([TOK.NAV.violet.indicator, TOK.NAV.violet.onIndicator, TOK.PALETTE.violet.light.surface, TOK.PALETTE.violet.dark.surface], ["#46335E", "#E8DEF8", "#F5F0FF", "#1A1033"]);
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

test("R5: inline icons keep the final files' geometry; the files' colours are the Violet tokens", () => {
  const SLOT_LIGHT = { 1: TOK.PALETTE.violet.light.ic1, 2: TOK.PALETTE.violet.light.ic2 };
  const SLOT_DARK = { 1: TOK.PALETTE.violet.dark.ic1, 2: TOK.PALETTE.violet.dark.ic2 };
  const SLOT_HW = { 1: TOK.halloweenIc1("violet"), 2: TOK.HALLOWEEN.ic2, 3: TOK.HALLOWEEN.ic3 };
  const parse = (f) => [...readFileSync(join(ROOT, "assets/icons", f), "utf8").matchAll(/<(path|polygon|circle|rect)\b([^>]*)\/>/g)].map((m) => m[2]);
  const check = (file, shapes, slots) => {
    const els0 = parse(file);
    assert.equal(els0.length, shapes.length, file);
    shapes.forEach(([, attrs, slot], i) => {
      assert.equal(els0[i].replace(/\sfill="#[0-9A-Fa-f]{6}"/, "").trim(), attrs, `${file} #${i} geometry`);
      assert.ok(els0[i].toUpperCase().includes(`FILL="${slots[slot].toUpperCase()}"`), `${file} #${i} colour`);
    });
  };
  for (const [n, shapes] of Object.entries(SH.BASE)) {
    check(`dark/${n}.svg`, shapes, SLOT_DARK);
    try { statSync(join(ROOT, "assets/icons", n + ".svg")); check(`${n}.svg`, shapes, SLOT_LIGHT); } catch { /* nav icons have no light file */ }
    check(`halloween/${n}.svg`, SH.HALLOWEEN_SHAPES[n], SLOT_HW);
  }
  T.setHalloween(false);
  ST.setRole("homeowner");
  const h = page("#/home");
  assert.ok(/<svg class="cat-ic" data-icon="cat"[^>]*>(<(path|polygon) fill="var\(--ic-[12]\)"[^>]*\/>)+<\/svg>/.test(h), "tile icon from tokens");
  assert.ok(!/<img[^>]*assets\/icons\/(?!dark\/[a-z-]+-outline)/.test(h + els.nav.innerHTML), "no fixed-colour icon file in the page");
  T.setHalloween(true);
});

test("R6: Halloween off renders nothing seasonal; on, the hero has its 2 characters and the stage has 2", () => {
  T.setHalloween(false);
  for (const role of ["homeowner", "tukang"]) {
    ST.setRole(role);
    for (const h of ["#/home", "#/search", "#/orders", "#/chat", "#/account", "#/account/history", "#/account/ratings", "#/settings", "#/leaderboard", "#/earnings", "#/requests"]) {
      const m = page(h);
      assert.ok(!/class="hw[ -]|hw-stage|--hw-(ic|tile)-|halloween\//.test(m + els.top.innerHTML + els.nav.innerHTML), `${role} ${h}`);
    }
  }
  ST.setRole("homeowner");
  T.setHalloween(true);
  const hero = page("#/home").split('<section class="home-hero"')[1].split("</section>")[0];
  assert.equal((hero.match(/<svg class="hw /g) || []).length, 2, "cobweb + bat in the hero");
  const empty = page("#/orders");
  const stage = empty.includes("hw-stage") ? empty.split('<div class="hw-stage"')[1].split("</div>")[0] : "";
  assert.equal((stage.match(/<svg class="hw /g) || []).length, 2, "the empty stage draws 2 characters");
  // Ratings stay functional stars under Halloween (30 pumpkins in one card broke the 2-per-region rule).
  assert.ok(!page("#/account/ratings").includes("hw-pumpkin"));
  delete store["mytukang:halloween"];
});
