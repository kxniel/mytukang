// Objective gates from the rebuild brief section 7 that a script can check
// (gates 14 and 15 need a real browser and are run separately).
// Run: node --test
import { store, els, root, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  if (f === ".git" || f === "node_modules") return [];
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const FILES = walk(ROOT);
const CODE = FILES.filter((f) => /\.(css|js|mjs|html)$/.test(f));
// App code only: the approved mockup and its icon build scripts are not app code.
const APP_CODE = CODE.filter((f) => !relative(ROOT, f).startsWith("mockup"));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const CSS = read("css/app.css");

const R = await import(at("lib/router.js"));
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const T = await import(at("lib/theme.js"));
const I = await import(at("lib/i18n.js"));
const A = await import(at("lib/auth.js"));
const ST = await import(at("lib/store.js"));
const BK = await import(at("lib/booking.js"));
const { contrast } = await import(at("lib/contrast.js"));
const TOK = await import(at("lib/tokens.js"));
const { NAV } = await import(at("components/bottom-nav.js"));
const PO = await import(at("lib/posting.js"));
const OR = await import(at("lib/order.js"));
const SC = await import(at("lib/scope.js"));
const CP = await import(at("lib/completion.js"));
// An order walked through the flow up to `stop` (spec completion-review): "SUBMITTED" or "PAID".
// Order ids come from the booking millisecond, so each test order gets its own.
let tick = 0;
const flowOrder = (tukang, stop) => {
  const id = OR.bookOrder({ tukang, now: Date.now() + 1000 + ++tick }).id;
  OR.approveTukangNow(id);
  OR.approveOwnerNow(id, Object.fromEntries(SC.quizFor(OR.getOrder(id).scope).map((q) => [q.id, q.correct])));
  OR.payDepositNow(id);
  OR.fundStageNow(id, 1); // Stage-1 top-up: the deposit counts toward Stage 1 (Final §2.10)
  OR.startWorkNow(id, ["data:image/jpeg;base64,AAAA"]);
  // P9: every stage before the last is proofed, confirmed, then the next funded and started.
  for (let n = 1; n < (OR.getOrder(id).stages || []).length; n++) {
    OR.submitStageProofNow(id, n, ["data:image/jpeg;base64,AAAA"]);
    OR.confirmStageNow(id, n);
    OR.fundStageNow(id, n + 1);
    OR.startStageNow(id, n + 1);
  }
  const o = OR.getOrder(id);
  OR.submitCompletionNow(id, { after: o.work.before.map((b) => ({ beforeId: b.id, src: "data:image/jpeg;base64,AAAA", sameAngle: true })), checks: CP.checklistOf(o), note: "ok" });
  if (stop === "PAID") OR.confirmCompletionNow(id, CP.checklistOf(o));
  return id;
};
const { TUKANG } = await import(at("data/tukang.js"));
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));

const ROUTES = ["#/home", "#/search", "#/search?trade=tiling", "#/search?q=zzzz", "#/orders", "#/chat", "#/account",
  "#/settings", "#/worker/t03", "#/book/t03",
  "#/requests", "#/leaderboard", "#/leaderboard?city=kab_bandung&skill=tiling", "#/earnings", "#/redirect/leaking_roof", "#/power-out", "#/post?step=package", "#/post?step=trade", "#/post?step=job", "#/post?step=size", "#/post?step=pay", "#/post?step=review"];
// A complete draft (Perbaikan > Cat > damp wall) so every post route renders its own step.
const fullDraft = () => {
  PO.clearDraft();
  PO.answer({ package: "repair" }); PO.answer({ trade: "painting" }); PO.answer({ job: "damp_wall" });
  PO.answer({ photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, condition: "peeling", materials: { p05: "standard", p01: "unknown" } });
  PO.answer({ pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
};
const html = () => els.main.innerHTML;
const page = (hash) => { location.hash = hash; R.render(); return { main: els.main.innerHTML, top: els.top.innerHTML, nav: els.nav.innerHTML }; };
const login = () => { A.requestOtp("0812 0000 1234"); A.verifyOtp("123456"); fullDraft(); };
R.start();

// Retired palette, split so this file does not contain the literal values itself.
const RETIRED = [["08", "66ff"], ["18", "77F2"], ["f0", "f2f5"], ["1c", "1e21"], ["65", "676b"], ["da", "dde1"]].map((p) => "#" + p.join(""));

test("Gate 1: no retired palette value anywhere in CSS, JS or HTML; no pre-C token name in app code (design §7.1)", () => {
  const hits = CODE.flatMap((f) => RETIRED.filter((tok) => readFileSync(f, "utf8").toLowerCase().includes(tok.toLowerCase()))
    .map((tok) => `${relative(ROOT, f)}: ${tok}`));
  assert.deepEqual(hits, []);
  const steering = read(".kiro/steering/design.md").toLowerCase();
  assert.ok(RETIRED.every((tok) => !steering.includes(tok.toLowerCase())), "design.md still has a retired token");
  // Direction C P5 (design §7.1, §16.2): the pre-C token names (the former alias block, the hero
  // and nav tokens, the old radius names) appear nowhere in css/app.css or app code.
  const names = ["primary", "on-primary", "primary-tint", "on-tint", "halloween", "on-halloween", "accent", "on-accent", "pumpkin",
    "success", "warning", "danger", "on-danger", "surface", "surface-2", "text-2", "muted", "border", "shadow", "shadow-2", "raise",
    "hero-[a-z]+", "nav-rgb", "nav-ic-[0-9]", "brand-ink", "ok-ink", "warn-ink", "bad-ink", "pen-tint", "on-pen", "none-tile", "on-none",
    "hw-ind", "hw-ic-[0-9]", "hw-glow-[a-z]", "hw-tile-[0-9]", "radius", "r-card", "r-card-lg", "r-btn", "pill"];
  const retiredName = new RegExp(`--(${names.join("|")})(?![\\w-])`);
  const app = APP_CODE.filter((f) => /^(pages|components|lib|data|css)\//.test(relative(ROOT, f)) || ["index.html", "sw.js"].includes(relative(ROOT, f)));
  assert.deepEqual(app.filter((f) => retiredName.test(readFileSync(f, "utf8"))).map((f) => `${relative(ROOT, f)}: ${readFileSync(f, "utf8").match(retiredName)[0]}`), []);
});

test("Gate 2: filled buttons use the brand token only (design §7.1: --brand / --on-brand)", () => {
  const btn = /\.btn\{([^}]*)\}/.exec(CSS)[1];
  assert.match(btn, /background:var\(--brand\)/);
  assert.match(btn, /color:var\(--on-brand\)/);
  const rules = [...CSS.matchAll(/([^{}]*\.btn[^{}]*)\{([^}]*)\}/g)];
  assert.ok(rules.length > 3);
  for (const [, sel, body] of rules) assert.ok(!/#[0-9a-f]{3,6}\b/i.test(body), `literal colour in ${sel.trim()}`);
  // App code only (spec direction-c-implementation R1.2): the mockups are not app code.
  for (const f of APP_CODE.filter((f) => /\.(js|html)$/.test(f))) assert.ok(!/class="btn[^"]*"[^>]*style=/.test(readFileSync(f, "utf8")), relative(ROOT, f));
});

test("Gate 3: docked nav, owner 3 tabs and worker 3 (owner decision K-13, 22 Nov 2026, replacing the 4 tabs of Final §3.5), icon + label each, tab roots only; Akun from the header avatar (spec direction-c-implementation R17)", () => {
  login();
  assert.deepEqual(NAV.homeowner.map((i) => i.id), ["home", "orders", "chat"]);
  assert.deepEqual(NAV.tukang.map((i) => i.id), ["home", "orders", "chat"]);
  assert.deepEqual(NAV.homeowner.map((i) => id[i.label]), ["Rumah", "Pesanan", "Chat"]);
  assert.deepEqual(NAV.homeowner.map((i) => en[i.label]), ["Home", "Orders", "Chat"]);
  assert.deepEqual(NAV.tukang.map((i) => id[i.label]), ["Beranda", "Pesanan", "Chat"]);
  assert.deepEqual(NAV.tukang.map((i) => en[i.label]), ["Home", "Orders", "Chat"]);
  ST.setRole("homeowner");
  const { nav, top } = page("#/home");
  const items = nav.split('<a class="tab"').slice(1);
  assert.equal(items.length, 3);
  items.forEach((it) => assert.ok(/<svg class="ic"/.test(it) && /<span class="tl">[^<]+<\/span>/.test(it)));
  assert.equal((nav.match(/aria-current="page"/g) || []).length, 1);
  assert.ok(nav.includes('aria-label="Rumah" aria-current="page"'));
  assert.ok(!nav.includes("#/search") && !nav.includes("#/account") && top.includes('href="#/account"'), "no search tab; Akun is the header avatar");
  // Tab roots only: a pushed screen has no nav.
  for (const h of ["#/search", "#/worker/t03", "#/post", "#/settings", "#/account"]) assert.equal(page(h).nav, "", h);
  // Docked and solid: no floating inset, no blur, no alpha.
  const rule = CSS.match(/nav#nav\{([^}]*)\}/)[1];
  assert.match(rule, /bottom:0/);
  assert.match(rule, /background:var\(--bg\)/);
  assert.ok(!/backdrop-filter|rgba\(/.test(CSS.match(/nav#nav[^{]*\{[^}]*\}/g).join("")), "no frosted nav");
  assert.match(CSS, /nav#nav \.tab\[aria-current="page"\]\{background:var\(--brand\);color:var\(--on-brand\)/);
  assert.match(CSS, /nav#nav \.tab\{[^}]*min-height:56px/);
  assert.match(CSS, /nav#nav \.dotn\{[^}]*background:var\(--badge\);color:var\(--on-badge\)/);
  ST.setRole("tukang");
  // The old #/requests link opens Beranda (its content is the top of Beranda).
  const w = page("#/requests").nav;
  assert.equal(w.split('<a class="tab"').length - 1, 3);
  assert.ok(w.includes('href="#/home" aria-label="Beranda" aria-current="page"') && !w.includes("#/requests"));
  ST.setRole("homeowner");
});

test("Gate 4: no thin or faded text", () => {
  for (const f of APP_CODE) {
    const s = readFileSync(f, "utf8");
    assert.ok(!/font-weight\s*:\s*(100|200|300|400|normal|lighter)\b/i.test(s), `${relative(ROOT, f)} thin weight`);
    assert.ok(!/font\s*:\s*(100|200|300|400|normal)\s/i.test(s), `${relative(ROOT, f)} thin font shorthand`);
    assert.ok(!/opacity\s*:\s*0?\.\d|opacity\s*:\s*0\s*[;}]/i.test(s), `${relative(ROOT, f)} faded opacity`);
  }
});

test("Gate 5: type sizes (feature map §8.5: body 16px/1.5, h1 28px/700, nothing below 12px)", () => {
  assert.match(CSS, /body\{[^}]*font:500 16px\/1\.5/);
  assert.match(CSS, /h1\{font-size:28px/);
  assert.match(CSS, /h1,h2,h3\{font-family:var\(--font-head\);font-weight:700/);
  const sizes = [...CSS.matchAll(/font-size:(\d+(?:\.\d+)?)px/g), ...CSS.matchAll(/font:\d{3} (\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
  assert.ok(sizes.length > 20);
  assert.ok(sizes.every((n) => n >= 12), `too small: ${sizes.filter((n) => n < 12)}`);
  assert.ok(!/font-size:\s*\d*\.?\d+(em|rem)/.test(CSS), "relative sizes would hide the real px value");
});

test("Gate 6: button labels and body text in all eight appearance states (measured)", () => {
  const rows = [];
  for (const a of TOK.APPEARANCES) for (const k of ["base", "hc"]) {
    const v = TOK.TOKENS[a][k];
    for (const [fg, bg, min] of [["onBrand", "brand", 4.5], ["text", "sheet", 7], ["text", "bg", 7], ["meta", "sheet", 7], ["meta", "bg", 7]]) {
      const c = contrast(v[fg], v[bg]);
      rows.push(`${a}/${k} ${fg}/${bg} ${c.toFixed(2)}`);
      assert.ok(c >= min, `${a} ${k} ${fg} on ${bg} ${c.toFixed(2)}`);
    }
  }
  console.log(rows.join("\n"));
  // CSS and tokens.js agree (the full mirror is design-audit R5).
  assert.equal(rows.length, 8 * 5, "eight states x five pairs");
  assert.ok(CSS.includes(`:root{color-scheme:light;--bg:${TOK.TOKENS.biru.base.bg};`));
  assert.ok(CSS.includes(`:root[data-appearance="hijau"]{color-scheme:light;--bg:${TOK.TOKENS.hijau.base.bg};`));
  assert.ok(CSS.includes(`:root[data-appearance="halloween"]{color-scheme:dark;--bg:${TOK.TOKENS.halloween.base.bg};`));
});

test("Gate 7: every screen fully in id and en, no hardcoded UI text in pages/components", () => {
  assert.deepEqual(Object.keys(id).sort(), Object.keys(en).sort());
  // Text between tags in templates, with ${...} expressions removed, must be empty.
  const files = [...FILES.filter((f) => /[/\\](pages|components)[/\\][^/\\]+\.js$/.test(f))].filter((f) => !f.endsWith("lucide.js"));
  for (const f of files) {
    const src = readFileSync(f, "utf8").replace(/^\s*\/\/.*$/gm, "");
    let s = src;
    for (let i = 0; i < 8; i++) s = s.replace(/\{[^{}]*\}/g, "");
    s = s.replace(/\$/g, "");
    s = (s.match(/`[^`]*`/g) || []).join("\n"); // template literals only
    const texts = [...s.matchAll(/>([^<>`]*[A-Za-z]{2,}[^<>`]*)</g)].map((m) => m[1].trim()).filter((x) => x && !/^[\s—·–,:()]*$/.test(x));
    assert.deepEqual(texts, [], relative(ROOT, f));
  }
  login();
  BK.saveBooking(BK.makeBooking(TUKANG[2], { now: Date.UTC(2026, 10, 18, 3) }));
  const bid = BK.getBookings()[0].id;
  // An order (spec booking-chat): its order, escrow and chat screens.
  const oid = OR.bookOrder({ tukang: TUKANG[2] }).id;
  const sid = flowOrder(TUKANG[6], "SUBMITTED");
  const pid = flowOrder(TUKANG[7], "PAID");
  const orderRoutes = ["#/booking/" + oid, "#/escrow/" + oid, "#/chat/" + oid, "#/complete/" + oid,
    "#/complete/" + sid, "#/booking/" + sid, "#/complete/" + pid, "#/review/" + pid, "#/booking/" + pid, "#/escrow/" + pid];
  const idOnly = Object.entries(id).filter(([k, v]) => v !== en[k] && v.length > 6 && !/^(city|portfolio|store|price|holiday)\./.test(k)).map(([, v]) => v);
  const enOnly = Object.entries(en).filter(([k, v]) => v !== id[k] && v.length > 6 && !/^(city|portfolio|store|price|holiday)\./.test(k)).map(([, v]) => v);
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const other = lang === "id" ? enOnly : idOnly;
    for (const h of [...ROUTES, "#/booking/" + bid, ...orderRoutes]) {
      const { main, nav } = page(h);
      // Whole words only: English "Standard" contains Indonesian "Standar" but is not a leak.
      const word = (v) => new RegExp(`(^|[^\\p{L}])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "u");
      const leak = other.filter((v) => !/[{}]/.test(v) && (word(v).test(main) || word(v).test(nav)));
      assert.deepEqual(leak, [], `${lang} ${h}`);
    }
    // AHSP breakdown (spec ahsp-estimate) for mapped jobs: no leak, no raw key or slug.
    const mapped = [["painting", "paint_interior", { type: "repair", condition: "faded", design: "warm", materials: { p05: "premium" } }],
      ["masonry", "brick_wall", { type: "install", condition: "new_area", materials: { p03: "standard", p01: "standard", p02: "economy" } }],
      ["carpentry", "door_install", { type: "install", condition: "new_area", design: "panel", materials: { door_set: "standard" } }],
      ["ceiling", "ceiling_new", { type: "install", condition: "new_area", design: "flat", cornice: "yes", materials: { gypsum_board: "standard", p07: "standard" } }],
      ["painting", "paint_wood_metal", { type: "repair", condition: "faded", design: "white", surface: "wood", materials: { p05: "economy" } }]];
    for (const [trade, job, extra] of mapped) {
      PO.clearDraft();
      PO.answer({ package: job === "brick_wall" ? "renovation" : "finishing", reno: { structure: "no", addFloor: "no", large: "no", oneRoom: "yes" } }); PO.answer({ trade }); PO.answer({ job });
      PO.answer({ photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, pay: "borongan", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false, ...extra });
      for (const h of ["#/post?step=review", "#/post?step=design"]) {
        const { main } = page(h);
        if (h.endsWith("review")) assert.ok(main.includes('class="surface sunk ahsp"'), `${lang} ${job} AHSP card`);
        const word = (v) => new RegExp(`(^|[^\\p{L}])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "u");
        assert.deepEqual(other.filter((v) => !/[{}]/.test(v) && word(v).test(main)), [], `${lang} ${job} ${h}`);
        assert.ok(!/ahsp\.|gp\.extra|[a-z]+_[a-z]+(?![^<]*>)/.test(main.replace(/<[^>]*>/g, " ")), `${lang} ${job} ${h}: raw key or slug`);
      }
    }
    fullDraft();
  }
  I.setLang("id");
  delete store["mytukang:homeowner:bookings"];
  delete store["mytukang:homeowner:chats"];
});

test("Gate 8: initials avatars on tonal containers, no grey placeholders, no stock photos (brief §5.6)", () => {
  login();
  assert.match(CSS, /\.avatar\{[^}]*background:var\(--brand-soft\)/);
  for (const h of ROUTES) {
    const { main } = page(h);
    // Direction C (brief §5.6): the stock tukang, sample-work and hero photos are gone. The only
    // images allowed are the drawn trade icons and the user's own photos (preview, thumbnails).
    assert.ok(!main.includes('class="photo"') && !/<img\b(?![^>]*class="(cat-ic|thumb|photo-preview)")/.test(main), h);
    assert.ok(!main.includes("assets/photos"), `${h}: no assets/photos image`);
  }
  // No assets/photos reference anywhere in app code (pages, components, lib, data, css, index.html, sw.js).
  const app = APP_CODE.filter((f) => /^(pages|components|lib|data|css)\//.test(relative(ROOT, f)) || ["index.html", "sw.js"].includes(relative(ROOT, f)));
  assert.ok(app.length > 50);
  assert.deepEqual(app.filter((f) => readFileSync(f, "utf8").includes("assets/photos")).map((f) => relative(ROOT, f)), []);
  // Direction C worker profile (mockup worker-profile.html .ph.lg): the initials circle is .face.lg.
  assert.match(page("#/worker/t03").main, /<span class="face lg" aria-hidden="true">JS<\/span>/);
});

test("Gate 9: Kostum Halloween shows the residents, never in the header; Biru, Hijau and Gelap remove every Halloween element", () => {
  login();
  T.setAppearance("halloween");
  assert.equal(root.dataset.halloween, "on");
  const home = page("#/home");
  assert.ok(!/hw/.test(home.top), "no character in the header (feature map §4.1)");
  assert.ok(home.main.includes("hw-bat"));
  // Residents only inside the drawn house (design §10.4 Empty states, design-audit R6). Audit B4
  // (22 Nov 2026): the Pesanan empty state draws the house again, door open, and the residents
  // gather at the door (design.md Halloween; mockup empty-halloween.html) - inside the house only.
  const empty = page("#/orders").main;
  const drawn = empty.slice(empty.indexOf('<div class="house empty"'), empty.indexOf("data-empty"));
  assert.ok(empty.includes("data-empty") && drawn.length > 0, "the house is drawn on the Pesanan empty state");
  for (const r of ["hw-bat", "hw-ghost", "hw-pumpkin", "hw-web", "hw-moon"]) assert.ok(drawn.includes(r), `${r} gathers at the door`);
  assert.ok(!/class="hw[ -]|hw-stage/.test(empty.slice(empty.indexOf("data-empty"))), "no resident outside the drawn house");
  assert.ok(!/class="hw/.test(page("#/settings").main), "no character on a control");
  for (const ap of ["biru", "hijau", "gelap"]) {
    T.setAppearance(ap);
    assert.equal(root.dataset.halloween, "off");
    for (const h of ROUTES) {
      const { main, top } = page(h);
      assert.ok(!/class="hw[ -]/.test(main + top), `${ap} ${h}`);
    }
  }
  A.logout();
  assert.ok(!/class="hw[ -]/.test(page("#/home").main));
  login();
  T.setAppearance("halloween");
  assert.ok(page("#/home").main.includes("ch-ghost") && !page("#/orders").main.includes("hw-stage"));
  // The .hw-stage (the pre-C empty-screen stage) is gone with its dead stage() function (audit C, 22 Nov 2026).
  assert.match(CSS, /\[data-halloween="off"\] \.hw\{display:none!important\}/);
  assert.ok(!/hw-stage/.test(CSS));
  assert.match(CSS, /@media \(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{animation:none!important/);
  assert.match(read("index.html"), /r\.dataset\.halloween=a==="halloween"\?"on":"off"/);
  T.setAppearance("biru");
});

test("Gate 10: no mascot file or reference in code", () => {
  assert.deepEqual(FILES.filter((f) => /mascot/i.test(relative(ROOT, f))), []);
  assert.deepEqual(CODE.filter((f) => !f.endsWith("gates.test.mjs") && /mascot/i.test(readFileSync(f, "utf8"))).map((f) => relative(ROOT, f)), []);
});

test("Gate 11: the DEMO marker uses the C warn tokens; the retired amber is gone (mockup c-full .demo)", () => {
  const BRIGHT = new RegExp("#" + "F59E" + "0B", "gi");
  assert.deepEqual(APP_CODE.filter((f) => readFileSync(f, "utf8").match(BRIGHT)).map((f) => relative(ROOT, f)), []);
  const AMBER = new RegExp("#" + "D977" + "06", "i");
  assert.deepEqual(APP_CODE.filter((f) => AMBER.test(readFileSync(f, "utf8"))).map((f) => relative(ROOT, f)), [], "no retired amber accent");
  assert.match(CSS, /\.demo\{[^}]*background:var\(--warn-bg\);color:var\(--warn\)/);
  assert.ok(!/\.btn[^{]*\{[^}]*var\(--warn/.test(CSS), "no warn-coloured button");
});

test("Gate 12: SIMULASI label on every simulation screen", () => {
  A.logout();
  A.requestOtp("0812 0000 1234");
  R.render();
  assert.ok(html().includes('<p class="simbox-pills"><span class="sim">SIMULASI</span></p>') && html().includes('<strong><span class="nowrap">123456</span></strong> — kode OTP demo.'));
  A.cancelOtp();
  R.render();
  assert.ok(html().includes('<span class="sim">SIMULASI</span>'));
  login();
  const book = page("#/book/t03").main;
  // Booking moves no money: the plain SIMULASI line (role-clarity C3); the escrow label is on the money screen.
  // Direction C (mockup scope.html): the .sim pill on "Uang".
  assert.ok(book.includes(`<h2 class="grow">${id["sc.money"]}</h2><span class="sim">SIMULASI</span>`) && book.includes(id["sim.noMoney"]));
  // Direction C worker profile: the mockup's .sim pill on "Hasil kerja".
  assert.ok(page("#/worker/t03").main.includes('<span class="sim">SIMULASI</span>'));
  // The protection card moved off Rumah (feature map §4.5): Rumah is not a simulation screen.
  // Direction C (mockup posting-estimate.html): the .sim pill on "Perkiraan biaya".
  assert.ok(page("#/post?step=review").main.includes(`<h2 class="grow">${id["gp.review.estTitle"]}</h2><span class="sim">SIMULASI</span>`), "summary estimate");
  assert.ok(ST.get("postDraft")?.job === "damp_wall");
});

test("Gate 13: at most one filled button per screen; exactly one where a button is the main action", () => {
  login();
  const filled = (s) => {
    const noSheets = s.replace(/<div class="sheet-wrap"[\s\S]*?<\/button>\n<\/div>\n<\/div>/g, "");
    return (noSheets.match(/class="btn(?: block)?"/g) || []).length;
  };
  const counts = {};
  for (const h of [...ROUTES]) counts[h] = filled(page(h).main);
  const oid = OR.bookOrder({ tukang: TUKANG[2] }).id;
  const sid = flowOrder(TUKANG[6], "SUBMITTED");
  const pid = flowOrder(TUKANG[7], "PAID");
  const p8 = ["#/complete/" + sid, "#/booking/" + sid, "#/complete/" + pid, "#/review/" + pid, "#/booking/" + pid];
  for (const h of ["#/booking/" + oid, "#/escrow/" + oid, "#/chat/" + oid, ...p8]) counts[h] = filled(page(h).main);
  // K-09: while the both-parties gate is open the bar shows a waiting status (the quiz is the
  // action, answered with radio options); once both approve, "Bayar deposit" is the one button.
  OR.approveOwnerNow(oid, Object.fromEntries(SC.quizFor(OR.getOrder(oid).scope).map((q) => [q.id, q.correct])));
  OR.approveTukangNow(oid);
  const paying = filled(page("#/booking/" + oid).main);
  // K-13: the worker Beranda (with Permintaan on top) uses tonal buttons only.
  ST.setRole("tukang");
  const beranda = filled(page("#/home").main);
  ST.setRole("homeowner");
  delete store["mytukang:homeowner:bookings"];
  delete store["mytukang:homeowner:chats"];
  console.log(JSON.stringify(counts));
  for (const [h, n] of Object.entries(counts)) assert.ok(n <= 1, `${h}: ${n}`);
  // Direction C (mockup account.html): Akun is an index of rows; the switch is a row, so no filled button.
  assert.equal(counts["#/account"], 0, "Akun: rows only");
  // Direction C (mockup settings.html, design §10.3): choices save at once; back is in the header, no "Selesai" button.
  assert.equal(counts["#/settings"], 0, "Pengaturan: options only");
  for (const h of ["#/orders", "#/chat", "#/worker/t03", "#/book/t03", "#/search?q=zzzz", "#/redirect/leaking_roof",
    "#/post?step=package", "#/post?step=trade", "#/post?step=job", "#/post?step=size", "#/post?step=pay", "#/post?step=review",
    "#/escrow/" + oid, "#/chat/" + oid, ...p8]) assert.equal(counts[h], 1, h);
  assert.equal(counts["#/booking/" + oid], 0, "gate open: a waiting status, no dead button");
  assert.equal(paying, 1, "both approved: Bayar deposit");
  assert.equal(counts["#/search"], 0, "Cari shows the post-a-job card and the search bar, no filled button");
  // Beranda lists sample jobs (role-clarity A7): one tonal "Saya bisa" per job, no filled button.
  assert.equal(beranda, 0, "worker Beranda rows use tonal buttons");
  // Rumah (Direction C): "Posting Paket" is the one filled button; search is a field, not a tab.
  assert.equal(counts["#/home"], 1, "Rumah: Posting Paket");
  assert.ok(page("#/home").main.includes('class="rumah-field" href="#/search" role="search"'));
  assert.ok(page("#/search").main.includes('class="search"'));
  A.logout();
  R.render();
  assert.equal(filled(html()), 1, "login");
});

test("Gate 16 (part): every JS file is valid ES syntax", async () => {
  const { execFileSync } = await import("node:child_process");
  for (const f of CODE.filter((f) => /\.(js|mjs)$/.test(f))) execFileSync(process.execPath, ["--check", f]);
});

// ---- Role clarity (spec .kiro/specs/role-clarity/ C1-C2, D2) ---------------

const { TERMS, DETAIL_TERMS } = await import(at("components/summary-card.js"));
// Cuts every <details>...</details> block (nested ones too): what is left is the default view.
// Fixed text that Keputusan Final v1.1 prescribes word for word (data-fixed,
// e.g. the §3.7 anti-bypass warning that names escrow) is not counted; it must
// still carry its plain explanation (checked below like every other term).
const defaultView = (raw) => {
  const s = String(raw).replace(/<div class="bypass" data-fixed="[^"]*">[\s\S]*?<\/div>/g, "");
  let out = "";
  let depth = 0;
  for (const part of s.split(/(<details\b[^>]*>|<\/details>)/)) {
    if (/^<details\b/.test(part)) depth++;
    else if (part === "</details>") depth = Math.max(0, depth - 1);
    else if (depth === 0) out += part;
  }
  return out;
};
const visibleText = (s) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ");
const termsOf = (s, list = TERMS) => Object.keys(list).filter((k) => list[k].test(visibleText(s)));

test("Gate RC-1: no role-clarity term in default views; every glossary term explained on the same screen (id + en, both roles)", () => {
  login();
  const post = (() => {
    PO.clearDraft();
    PO.answer({ package: "finishing" }); PO.answer({ trade: "painting" }); PO.answer({ job: "paint_interior" });
    PO.answer({ type: "repair", photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, size: { length: 3, width: 4 }, condition: "faded", materials: { p05: "standard" }, design: "white" });
    PO.answer({ pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
    return PO.publish();
  })();
  fullDraft();
  const oid = OR.bookOrder({ tukang: TUKANG[2], now: Date.now() + 5000 }).id;
  const sid = flowOrder(TUKANG[6], "SUBMITTED");
  const pid = flowOrder(TUKANG[7], "PAID");
  const steps = PO.ALL_STEPS.map((s) => "#/post?step=" + s);
  const routes = [...ROUTES, ...steps, "#/posted/" + post.id, "#/book/t13?post=" + post.id, "#/worker/t13",
    "#/booking/" + oid, "#/chat/" + oid, "#/complete/" + sid, "#/booking/" + sid, "#/complete/" + pid, "#/review/" + pid, "#/booking/" + pid, "#/orders", "#/chat"];
  // The money screen is itself the detail layer of the deposit (C2): terms allowed, explanation required.
  const detailScreens = ["#/escrow/" + oid, "#/escrow/" + pid];
  const bad = [];
  for (const role of ["homeowner", "tukang"]) {
    ST.setRole(role);
    for (const lang of ["id", "en"]) {
      I.setLang(lang);
      for (const h of [...routes, ...detailScreens]) {
        const { main, nav } = page(h);
        if (!detailScreens.includes(h)) {
          // The 5 role-clarity terms stay out of default views; the 7 surface terms
          // (spec flow-simplification R3) may be there, explained on the same screen.
          const hit = termsOf(defaultView(main) + nav, DETAIL_TERMS);
          if (hit.length) bad.push(`${role} ${lang} ${h}: ${hit.join(", ")} in the default view`);
        }
        for (const k of termsOf(main)) if (!main.includes(`data-plain="${k}"`)) bad.push(`${role} ${lang} ${h}: ${k} not explained`);
      }
    }
  }
  I.setLang("id");
  ST.setRole("homeowner");
  delete store["mytukang:homeowner:bookings"];
  delete store["mytukang:homeowner:chats"];
  delete store["mytukang:homeowner:jobPosts"];
  assert.deepEqual(bad, []);
});

test("Gate RC-2: spacing (margin, padding, gap) on the 4 px grid", () => {
  const off = [];
  // The docked nav (spec direction-c-implementation R17) has no off-grid exception.
  const css = CSS;
  for (const m of css.matchAll(/(?:^|[;{])\s*((?:margin|padding)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|(?:row-|column-)?gap)\s*:\s*([^;}]+)/g)) {
    for (const v of m[2].matchAll(/(-?\d*\.?\d+)px/g)) if (Math.abs(Number(v[1])) % 4 !== 0) off.push(`${m[1]}:${m[2]}`);
  }
  assert.deepEqual([...new Set(off)], []);
});

test("Gate RC-3: no stock-photo classes; the user's own photos keep one locked aspect ratio; text boxes have no fixed height", () => {
  // Direction C (brief §5.6, R21.2): worker cards (.wcard) carry no photo and every stock-photo rule is gone.
  assert.ok(!/(^|\})[^{}]*\.(wk-ph|wk|tk-photo|tk-sample|hero-photo|home-hero)[{ .,:]/m.test(CSS.replace(/\/\*[\s\S]*?\*\//g, "")) && !/(^|;|\{)height:\d/.test(CSS.match(/(?:^|\})\.wcard\{([^}]*)\}/m)[1]), ".wcard: no photo box, no fixed height; no stock-photo class");
  assert.ok(!/object-position/.test(CSS), "no photo focus rules");
  for (const [sel, ratio] of [[".photo-preview", "4/3"], [".thumb", "1/1"]]) {
    const rule = CSS.match(new RegExp(`(?:^|\\})${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\{([^}]*)\\}`, "m"));
    assert.ok(rule && rule[1].includes(`aspect-ratio:${ratio}`) && !/(^|;)height:\d/.test(rule[1]), `${sel} aspect-ratio ${ratio}`);
  }
  for (const sel of [".ctag", ".sim", "nav#nav .dotn"]) {
    const rule = CSS.match(new RegExp(`(?:^|\\})${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\{([^}]*)\\}`, "m"));
    assert.ok(rule && !/(^|;)height:\d/.test(rule[1]), `${sel}: min-height, not a fixed height`);
  }
  // The docked bar is 76px; content clears it by 96 = 76 + 20 (spec direction-c-implementation R17).
  assert.match(CSS, /--nav-h:76px;--nav-clear:96px/, "bottom clearance at least the docked bar + 16");
});
