// Palette (4 appearances) + welcome face (brief of 22 Nov 2026, owner-approved mockup).
// Run: node --test
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const CSS = read("css/app.css");
const id = (await import(at("lib/i18n/id.js"))).default;
const en = (await import(at("lib/i18n/en.js"))).default;
const TOK = await import(at("lib/tokens.js"));
const T = await import(at("lib/theme.js"));
const ST = await import(at("lib/store.js"));
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const CFG = await import(at("lib/config.js"));
const HS = await import(at("components/house.js"));
const R = await import(at("lib/router.js"));
await R.preload();

const clear = () => { for (const k of Object.keys(store)) delete store[k]; };
const show = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };
const inOrder = (h, parts) => {
  let at0 = -1;
  for (const p of parts) { const i = h.indexOf(p, at0 + 1); assert.ok(i > at0, `in order: ${p}`); at0 = i; }
};

// ---- Part A: the palette ----

test("A: four appearances in Settings order, a fresh install opens in Kostum Halloween, Biru is the plain :root", () => {
  assert.deepEqual(TOK.APPEARANCES, ["biru", "hijau", "gelap", "halloween"]);
  assert.equal(TOK.DEFAULT_APPEARANCE, "halloween");
  clear();
  assert.equal(T.getAppearance(), "halloween");
  assert.equal(TOK.selectorOf("biru", false), ":root");
  assert.deepEqual(TOK.SWATCH, { biru: "#005BAA", hijau: "#00AA13", gelap: "#5EB1EF", halloween: "#8B5CF6" });
  // The brand values of the brief (the five floor nudges are recorded in lib/tokens.js and the PR).
  assert.deepEqual([TOK.TOKENS.biru.base.brand, TOK.TOKENS.hijau.base.brand, TOK.TOKENS.gelap.base.brand, TOK.TOKENS.halloween.base.brand], ["#005BAA", "#00850E", "#5EB1EF", "#8B5CF6"]);
  assert.equal(TOK.TOKENS.halloween.base.brandText, "#C4B5FD", "the bat outline matches --brand-text");
  for (const a of TOK.APPEARANCES) for (const k of ["base", "hc"]) {
    for (const v of Object.values(TOK.TOKENS[a][k])) assert.ok(!["#A3461F", "#F6EEE1", "#F97316", "#FB923C"].includes(v), `${a}/${k}: no terracotta, cream or pumpkin chrome`);
  }
});

test("A: a saved 'terang' becomes 'biru' (store and pre-paint script); gelap and halloween keep their keys", () => {
  for (const [saved, want] of [["terang", "biru"], ["gelap", "gelap"], ["halloween", "halloween"]]) {
    clear();
    store["mytukang:appearance"] = JSON.stringify(saved);
    assert.equal(T.getAppearance(), want, `${saved} reads as ${want}`);
    ST.migrateAppearance();
    assert.equal(JSON.parse(store["mytukang:appearance"]), want, `${saved} stored as ${want}`);
  }
  assert.match(read("index.html"), /if\(a==="terang"\)a="biru";/);
  clear();
});

test("A: house palettes: each light appearance has its own day house in its theme family (K-23), Gelap the night house, Halloween the violet night with the black cat", () => {
  const block = (sel) => CSS.match(new RegExp(sel.replace(/[[\]]/g, "\\$&") + "\\{--sky[^}]*\\}"))[0];
  assert.match(block(":root"), /--sky:#E3EEF7;.*--roof:#B4532A;.*--wall:#F4F8FC;--paint:#BCD6EE;.*--cat:#E08A3C;/);
  assert.match(block(':root[data-appearance="hijau"]'), /--sky:#E2F2E2;--ground:#C6E3C6;.*--wall:#F4FAF4;--paint:#AFDDB2;/, "Hijau has its own day house in the green family (K-23)");
  assert.match(block(':root[data-appearance="gelap"]'), /--sky:#1B1530;--ground:#211B15;--roof:#3B2A3F;/);
  const hw = block(':root[data-appearance="halloween"]');
  for (const kv of ["--sky:#221238", "--ground:#1A1226", "--roof:#5B21B6", "--roof-2:#451488", "--ceil:#33254D", "--ceil-line:#47356B", "--wall:#2A1E42", "--paint:#382A55",
    "--wood:#4A3220", "--wood-2:#5A3D27", "--glass:#5A4A72", "--brick:#6B3A5E", "--mortar:#2A1E42", "--tile:#2A1E42", "--tile-line:#47356B", "--tool:#1F3B33", "--knob:#F3D27A",
    "--pin:#1E1833", "--pin-text:#F4F1FA", "--cat:#17102A", "--cat-eye:#FF5A5A", "--cat-line:#C4B5FD"]) assert.ok(hw.includes(kv + ";") || hw.includes(kv + "}"), kv);
  // Pumpkin orange stays in the costume artwork only.
  assert.match(CSS, /--hw-pumpkin:#F97316;/);
  assert.match(CSS, /\.hw-pumpkin \.body\{fill:var\(--hw-pumpkin\)\}/);
});

test("A: the welcome field tokens mirror lib/tokens.js FIELD", () => {
  assert.match(CSS, new RegExp(`:root\\{--field-1:${TOK.FIELD.biru[0]};--field-2:${TOK.FIELD.biru[1]};--on-field:#FFFFFF\\}`));
  for (const a of ["hijau", "gelap", "halloween"]) assert.ok(CSS.includes(`:root[data-appearance="${a}"]{--field-1:${TOK.FIELD[a][0]};--field-2:${TOK.FIELD[a][1]}}`), a);
  assert.deepEqual(TOK.FIELD, { biru: ["#0063B8", "#005BAA"], hijau: ["#00B815", "#00850E"], gelap: ["#17344E", "#0D1622"], halloween: ["#6D28D9", "#3B1473"] });
});

// ---- Part B: the welcome face ----

test("B: the face, top to bottom as the approved mockup; no header; nothing in the top centre; id and en", () => {
  for (const [lang, d] of [["id", id], ["en", en]]) {
    clear();
    I.setLang(lang);
    const h = show("#/home");
    assert.equal(els.top.innerHTML, "");
    assert.equal(els.top.hidden, true);
    assert.equal(els.main.className, "bare");
    inOrder(h, ['<div class="welcome" data-welcome-face>', '<div class="wl-field">', '<div class="wl-top">', 'data-welcome="lang"', `src="assets/flags/${lang}.svg"`, `>${d["lang.short"]}</span>`,
      'data-open-sheet="help-sheet"', `<span>${d["welcome.help"]}</span></button></div>`,
      '<div class="wl-brand"><img class="wl-mark" src="assets/mytukang-mark.svg"', `<span class="wl-word">${d["app.name"]}</span>`,
      `<h1 class="wl-head">${d["welcome.headline"]}</h1>`, '<div class="wl-hero"><div class="house hero" aria-hidden="true">', '<svg class="wl-wave"',
      '<div class="wl-body">', `<p class="wl-lead">${d["welcome.lead"]}</p>`, '<div class="wl-actions">', `<button type="button" class="btn" data-welcome="demo">${d["welcome.demo"]}</button>`,
      `data-welcome="fingerprint" aria-label="${d["welcome.fingerprint"]}"`, '<p class="callout sec" id="fp-note" role="status"></p>',
      `<a class="link" href="#/home?entry=signin" data-entry="signin">${d["welcome.signin"]}</a><span aria-hidden="true">·</span><a class="link" href="#/home?entry=signup" data-entry="signup">${d["welcome.signup"]}</a>`,
      `<div class="callout simbox wl-foot"><p class="simbox-pills"><span class="demo">${d["app.demo"]}</span><span class="sim">${d.sim}</span></p><p class="simbox-text">${d["login.noSms"]} ${d["login.noPassword"]}</p></div>`,
      `<h2 id="help-sheet-title">${d["acct.about"]}</h2>`, `<p class="meta">${d["profile.aboutText"]}</p>`]);
    // The top row holds exactly the two pills: left language, right Bantuan.
    const top = h.slice(h.indexOf('<div class="wl-top">'), h.indexOf('<div class="wl-brand">'));
    assert.equal(top.split("<button").length - 1, 2);
    assert.match(CSS, /\.wl-top\{display:flex;justify-content:space-between;/);
    assert.ok(!/position:(absolute|fixed)/.test(CSS.match(/\.wl-brand\{[^}]*\}/)[0]), "the lockup is in flow");
    assert.ok(!/<form|type="tel"|id="otp"/.test(h), "no form and no OTP on the face");
  }
  assert.equal(id["welcome.demo"], "Coba demo");
  assert.equal(en["welcome.demo"], "Try demo");
  assert.equal(id["welcome.headline"], "Tukang tepercaya, dekat rumah Anda.");
  assert.equal(en["welcome.fingerprintSoon"], "Coming soon — the app is still in beta.");
  for (const k of Object.keys(id).filter((k) => k.startsWith("welcome.") || k === "login.signup.note")) {
    assert.ok(en[k], k);
    for (const v of [id[k], en[k]]) assert.ok(!/terbaik|dijamin 100%|nomor satu|daftar sebagai|\bbest\b/i.test(v), `${k}: ${v}`);
  }
  I.setLang("id");
  clear();
});

test("B: the hero house has no sky and no ground band, no pins or dots, the cat on the plinth in front of the wall; Rumah has the same plinth cat (K-18)", () => {
  for (const ap of ["biru", "halloween"]) {
    T.setAppearance(ap);
    const hero = HS.heroHouse();
    assert.ok(!hero.includes('fill="var(--sky)"') && !hero.includes('fill="var(--ground)"'), `${ap}: transparent edges`);
    assert.ok(!/data-pin|class="pin|dot|slide/.test(hero), `${ap}: static, no pins`);
    assert.ok(hero.includes('<g transform="translate(68 270) scale(0.62)">') && !hero.includes("translate(66 66)"), `${ap}: cat on the plinth`);
    assert.ok(hero.indexOf("translate(68 270)") > hero.indexOf('fill="var(--wall)"') && hero.indexOf("translate(68 270)") > hero.indexOf('fill="var(--tile)"'), `${ap}: painted in front of the wall`);
    const rumah = HS.house((t) => "#/search?trade=" + t);
    assert.ok(rumah.includes('<g transform="translate(68 270) scale(0.62)">') && !rumah.includes("translate(66 66)") && rumah.includes('fill="var(--sky)"'), `${ap}: Rumah carries the same house, cat on the plinth (K-18)`);
  }
  T.setAppearance("halloween");
  const night = HS.heroHouse();
  for (const r of ["hw-moon", "hw-bat", "hw-peek-ghost", "hw-web", "hw-pumpkin"]) assert.ok(night.includes(r), r);
  T.setAppearance("biru");
  assert.ok(!/class="hw/.test(HS.heroHouse()), "the ginger cat only by day");
  assert.match(CSS, /\.house\.hero\{margin:0;border-radius:0;overflow:visible;background:none\}/);
  clear();
});

test("B: Coba demo starts the demo account with no form and no OTP and lands on Rumah; the fingerprint never authenticates", () => {
  clear();
  assert.equal(A.isLoggedIn(), false);
  const s = A.startDemo();
  assert.equal(s.phone, CFG.ACCOUNT.demoPhone);
  assert.equal(store["mytukang:otp"], undefined, "no OTP challenge");
  assert.equal(ST.getRole(), "homeowner");
  assert.equal(A.needsSide(), false, "no side gate for the demo account");
  const h = show("#/home");
  assert.ok(h.includes("data-house") && !h.includes("data-welcome-face"), "Rumah");
  // The fingerprint button is display only: its handler shows the notice and nothing else.
  const src = read("pages/login.js");
  const fp = src.slice(src.indexOf('what === "fingerprint"'), src.indexOf("});", src.indexOf('what === "fingerprint"')));
  assert.ok(fp.includes('t("welcome.fingerprintSoon")') && !/startDemo|verifyOtp|requestOtp|session|credentials|navigator/.test(fp));
  clear();
});

test("B: Masuk and Daftar open the existing phone step with their heading; Daftar adds the one new-number line; a live session skips the face", () => {
  clear();
  let h = show("#/home?entry=signin");
  assert.ok(h.includes(`<h1 class="sec">${id["welcome.signin"]}</h1>`) && h.includes('id="phone-form"') && !h.includes("data-signup-note"));
  assert.equal(els.top.hidden, false, "the steps keep the header");
  h = show("#/home?entry=signup");
  inOrder(h, [`<h1 class="sec">${id["welcome.signup"]}</h1>`, `<p class="lead">${id["login.sub"]}</p>`, `<p class="hint" data-signup-note>${id["login.signup.note"]}</p>`, '<form class="sec" id="phone-form" novalidate>']);
  // A new number then meets the side gate (existing behaviour).
  A.requestOtp("0812 9999 0001");
  assert.ok(show("#/home?entry=signup").includes('id="otp-form"') && els.main.innerHTML.includes(`<strong><span class="nowrap">123456</span></strong> — ${id["otp.demoCode"]}.`), "the OTP step keeps the demo code hint");
  A.verifyOtp("123456");
  assert.ok(show("#/home").includes('id="side-form"'), "side gate for a new number");
  // A live session with a side skips the face.
  ST.setRole("homeowner");
  A.chooseSide("homeowner");
  assert.ok(!show("#/home").includes("data-welcome-face"));
  assert.equal(els.top.hidden, false);
  location.hash = "#/home";
  clear();
});
