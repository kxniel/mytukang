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
const { SHARED, PALETTE, PALETTES, MODES } = await import(at("lib/tokens.js"));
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
const login = () => { A.requestOtp("0812 0000 0000"); A.verifyOtp("123456"); fullDraft(); };
R.start();

// Retired palette, split so this file does not contain the literal values itself.
const RETIRED = [["08", "66ff"], ["18", "77F2"], ["f0", "f2f5"], ["1c", "1e21"], ["65", "676b"], ["da", "dde1"]].map((p) => "#" + p.join(""));

test("Gate 1: no retired palette token anywhere in CSS, JS or HTML", () => {
  const hits = CODE.flatMap((f) => RETIRED.filter((tok) => readFileSync(f, "utf8").toLowerCase().includes(tok.toLowerCase()))
    .map((tok) => `${relative(ROOT, f)}: ${tok}`));
  assert.deepEqual(hits, []);
  const steering = read(".kiro/steering/design.md").toLowerCase();
  assert.ok(RETIRED.every((tok) => !steering.includes(tok.toLowerCase())), "design.md still has a retired token");
});

test("Gate 2: filled buttons use the primary token only", () => {
  const btn = /\.btn\{([^}]*)\}/.exec(CSS)[1];
  assert.match(btn, /background:var\(--primary\)/);
  assert.match(btn, /color:var\(--on-primary\)/);
  const rules = [...CSS.matchAll(/([^{}]*\.btn[^{}]*)\{([^}]*)\}/g)];
  assert.ok(rules.length > 3);
  for (const [, sel, body] of rules) assert.ok(!/#[0-9a-f]{3,6}\b/i.test(body), `literal colour in ${sel.trim()}`);
  // App code only (spec direction-c-implementation R1.2): the mockups are not app code.
  for (const f of APP_CODE.filter((f) => /\.(js|html)$/.test(f))) assert.ok(!/class="btn[^"]*"[^>]*style=/.test(readFileSync(f, "utf8")), relative(ROOT, f));
});

test("Gate 3: four-tab floating nav per role, icon + label each, Akun from the header avatar", () => {
  login();
  assert.deepEqual(NAV.homeowner.map((i) => i.id), ["home", "search", "orders", "chat"]);
  assert.deepEqual(NAV.tukang.map((i) => i.id), ["home", "requests", "orders", "chat"]);
  assert.deepEqual(NAV.homeowner.map((i) => id["nav." + i.id]), ["Beranda", "Cari", "Pesanan", "Chat"]);
  assert.deepEqual(NAV.homeowner.map((i) => en["nav." + i.id]), ["Home", "Search", "Orders", "Chat"]);
  assert.deepEqual(NAV.tukang.map((i) => id["nav." + i.id]), ["Beranda", "Permintaan", "Pesanan", "Chat"]);
  assert.deepEqual(NAV.tukang.map((i) => en["nav." + i.id]), ["Home", "Requests", "Orders", "Chat"]);
  T.setHalloween(false);
  const { nav, top } = page("#/home");
  const items = nav.split('<a class="tab"').slice(1);
  assert.equal(items.length, 4);
  // Spec design-audit R5: the active icon is the final file's shape drawn inline with the palette's nav
  // tokens; the inactive icons stay the grey outline files.
  items.forEach((it) => assert.ok((/<svg class="ico" data-icon="[a-z-]+"[^>]*>(<(path|polygon) fill="var\(--nav-ic-[12]\)"[^>]*\/>)+<\/svg>/.test(it)
    || /<img class="ico" src="assets\/icons\/dark\/[a-z-]+-outline\.svg"/.test(it)) && /<span class="tl">[^<]+<\/span>/.test(it)));
  assert.equal((nav.match(/aria-current="page"/g) || []).length, 1);
  assert.ok(nav.includes('<svg class="ico" data-icon="beranda"') && nav.includes("dark/cari-tukang-outline.svg"), "filled active, outlined inactive");
  assert.ok(!nav.includes("#/account") && top.includes('href="#/account"'), "Akun is the header avatar");
  for (const f of ["beranda", "cari-tukang", "permintaan", "pesanan", "chat"]) {
    for (const v of [`dark/${f}.svg`, `dark/${f}-outline.svg`, `halloween/${f}.svg`]) assert.ok(statSync(join(ROOT, "assets/icons", v)).size > 0, v);
  }
  // Mockup numbers with the owner correction (bar 64px, padding 6px, indicator 56x32, icons 24px).
  assert.match(CSS, /--nav-h:64px/);
  // The pill tint, indicator and active label are palette tokens (spec design-audit R5); Violet keeps the mockup values.
  assert.match(CSS, /nav#nav\{[^}]*height:var\(--nav-h\)[^}]*padding:6px[^}]*background:rgba\(var\(--nav-rgb\),0\.60\)[^}]*backdrop-filter:blur\(18px\) saturate\(1\.4\)/);
  assert.match(CSS, /:root\[data-theme="dark"\] nav#nav\{background:rgba\(var\(--nav-rgb-dark\),0\.60\)/);
  assert.match(CSS, /:root\[data-halloween="on"\] nav#nav\{background:rgba\(var\(--nav-rgb\),0\.65\)\}/);
  assert.match(CSS, /:root\{[^}]*--nav-rgb:26,16,51;--nav-rgb-dark:34,21,68;--nav-ind:#46335E;--nav-on:#E8DEF8;/);
  assert.match(CSS, /:root\{[^}]*--hw-ind:#54331A;/);
  assert.match(CSS, /nav#nav \.ti\{[^}]*width:56px;height:32px/);
  assert.match(CSS, /nav#nav \.ico\{width:24px;height:24px;filter:drop-shadow\(0 1px 2px rgba\(0,0,0,0\.35\)\)/);
  assert.match(CSS, /\.tab\[aria-current="page"\] \.ti\{background:var\(--nav-ind\)\}/);
  assert.match(CSS, /\[data-halloween="on"\] nav#nav \.tab\[aria-current="page"\] \.ti\{background:var\(--hw-ind\)\}/);
  assert.match(CSS, /nav#nav \.tl\{margin-top:4px;font:500 12px\/16px[^}]*color:#9CA3AF;white-space:nowrap\}/);
  assert.match(CSS, /\.tab\[aria-current="page"\] \.tl\{font-weight:600;color:var\(--nav-on\)\}/);
  assert.match(CSS, /nav#nav \.dotn\{[^}]*height:16px[^}]*background:#FF3B30;color:#FFFFFF/);
  for (const bad of ["Obrolan", "Peringkat", "Profil<", "Akun<"]) assert.ok(!nav.includes(bad), bad);
  T.setHalloween(true);
  const hw = page("#/home").nav;
  assert.ok(hw.includes('<svg class="ico" data-icon="beranda"') && hw.includes("var(--hw-ic-2)") && hw.includes("dark/chat-outline.svg"), "Halloween active icon, dark outline inactive");
  ST.setRole("tukang");
  assert.ok(page("#/requests").nav.includes('href="#/requests" aria-label="Permintaan" aria-current="page"'));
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

test("Gate 5: type sizes (body 17px, h1 22px/700, nothing below 12px)", () => {
  assert.match(CSS, /body\{[^}]*font:500 17px\/1\.5/);
  assert.match(CSS, /h1\{font-size:22px/);
  assert.match(CSS, /h1,h2,h3\{font-family:var\(--font-head\);font-weight:700/);
  const sizes = [...CSS.matchAll(/font-size:(\d+(?:\.\d+)?)px/g), ...CSS.matchAll(/font:\d{3} (\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
  assert.ok(sizes.length > 20);
  assert.ok(sizes.every((n) => n >= 12), `too small: ${sizes.filter((n) => n < 12)}`);
  assert.ok(!/font-size:\s*\d*\.?\d+(em|rem)/.test(CSS), "relative sizes would hide the real px value");
});

test("Gate 6: contrast of button labels and body text in 3 themes x 2 modes (measured)", () => {
  const rows = [];
  for (const p of PALETTES) for (const m of MODES) {
    const { primary, onPrimary, tint } = PALETTE[p][m];
    const c = contrast(primary, onPrimary);
    rows.push(`${p}/${m} button ${c.toFixed(2)}`);
    assert.ok(c >= 7, `${p} ${m} button ${c.toFixed(2)}`);
    assert.ok(contrast(primary, tint) >= 4.5, `${p} ${m} primary on tint`);
  }
  // Surfaces are palette tokens since spec design-audit R5: text and status on every palette's surfaces.
  for (const p of PALETTES) for (const m of MODES) {
    const s = { ...SHARED[m], ...PALETTE[p][m] };
    for (const [fg, bg] of [["text", "surface"], ["text", "surface2"], ["text", "bg"], ["text2", "surface"], ["text2", "bg"]]) {
      const c = contrast(s[fg], s[bg]);
      rows.push(`${p}/${m} ${fg}/${bg} ${c.toFixed(2)}`);
      assert.ok(c >= 7, `${p} ${m} ${fg} on ${bg} ${c.toFixed(2)}`);
    }
    assert.ok(contrast(s.muted, s.surface) >= 4.5 && contrast(s.muted, s.bg) >= 4.5, `${p} ${m} muted`);
    assert.ok(contrast(s.accent, s.onAccent) >= 4.5, "amber + ink");
    for (const k of ["success", "warning", "danger"]) assert.ok(contrast(s[k], s.surface) >= 4.5, `${p} ${m} ${k}`);
  }
  console.log(rows.join("\n"));
  // CSS and tokens.js must agree.
  const block = (sel) => {
    const i = CSS.indexOf(sel + "{");
    assert.ok(i >= 0, sel);
    return CSS.slice(i, CSS.indexOf("}", i));
  };
  const L = block(":root"), D = block(':root[data-theme="dark"]');
  for (const [k, v] of Object.entries(PALETTE.violet.light)) assert.ok(L.includes(v), `light violet ${k}`);
  for (const [k, v] of Object.entries(PALETTE.violet.dark)) assert.ok(D.includes(v), `dark violet ${k}`);
  for (const k of ["text", "muted", "success", "warning", "danger", "accent"]) {
    assert.ok(L.includes(SHARED.light[k]), `light ${k}`);
    if (k !== "accent") assert.ok(D.includes(SHARED.dark[k]), `dark ${k}`);
  }
  for (const p of ["navy", "contrast"]) {
    assert.ok(block(`:root[data-palette="${p}"]`).includes(PALETTE[p].light.primary));
    assert.ok(block(`:root[data-theme="dark"][data-palette="${p}"]`).includes(PALETTE[p].dark.primary));
  }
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
        if (h.endsWith("review")) assert.ok(main.includes('class="card ahsp"'), `${lang} ${job} AHSP card`);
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

test("Gate 8: initials avatars on tonal containers, no grey placeholders", () => {
  login();
  assert.match(CSS, /\.avatar\{[^}]*background:var\(--primary-tint\)/);
  for (const h of ROUTES) {
    const { main } = page(h);
    // The only images allowed are the final trade icons (design.md category grid), the user's own photo
    // and the self-hosted tukang / sample-work photos (design.md "Imagery and copy"; spec find-tukang D1).
    // P12: the Beranda hero photo (approved mockup) is one more self-hosted photo.
    assert.ok(!main.includes('class="photo"') && !/<img\b(?![^>]*class="(cat-ic|thumb|photo-preview|tk-photo|tk-sample|hero-photo)")/.test(main), h);
    for (const m of main.matchAll(/<img class="(?:tk-photo|tk-sample|hero-photo)" src="([^"]+)"/g)) assert.match(m[1], /^assets\/photos\/[a-z0-9-]+\.jpg$/, `${h}: self-hosted photo`);
  }
  assert.match(page("#/worker/t03").main, /<span class="avatar lg" aria-hidden="true">JS<\/span>/);
});

test("Gate 9: Halloween toggle removes every Halloween element and restores them", () => {
  login();
  T.setTheme("dark");
  T.setHalloween(true);
  assert.equal(root.dataset.halloween, "on");
  const home = page("#/home");
  assert.ok(home.top.includes("hw-pumpkin") && home.main.includes("hw-bat") && home.main.includes("hw-moon"));
  // Spec design-audit R6.2: at most 2 characters per region, so the empty stage shows the ghost + cobweb
  // and every one of the six characters still has its home somewhere in the app.
  const empty = page("#/orders").main;
  for (const d of ["hw-ghost", "hw-web"]) assert.ok(empty.includes(d), d);
  const all = ["#/home", "#/search", "#/orders"].map((h) => { const p = page(h); return p.main + p.top; }).join("");
  for (const d of ["hw-pumpkin", "hw-ghost", "hw-cat", "hw-bat", "hw-web", "hw-moon"]) assert.ok(all.includes(d), d);
  assert.ok(page("#/settings").main.includes("hw-peek-cat"));
  T.setHalloween(false);
  assert.equal(root.dataset.halloween, "off");
  for (const h of ROUTES) {
    const { main, top } = page(h);
    assert.ok(!/class="hw[ -]/.test(main + top), h);
  }
  A.logout();
  assert.ok(!/class="hw[ -]/.test(page("#/home").main));
  login();
  T.setHalloween(true);
  assert.ok(page("#/orders").main.includes("hw-stage"));
  assert.match(CSS, /\[data-halloween="off"\] \.hw,\[data-halloween="off"\] \.hw-stage\{display:none!important\}/);
  assert.match(CSS, /@media \(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{animation:none!important/);
  assert.match(read("index.html"), /dataset\.halloween=g\("halloween"\)===false\?"off":"on"/);
  T.setTheme("light");
});

test("Gate 10: no mascot file or reference in code", () => {
  assert.deepEqual(FILES.filter((f) => /mascot/i.test(relative(ROOT, f))), []);
  assert.deepEqual(CODE.filter((f) => !f.endsWith("gates.test.mjs") && /mascot/i.test(readFileSync(f, "utf8"))).map((f) => relative(ROOT, f)), []);
});

test("Gate 11: amber discipline", () => {
  const BRIGHT = new RegExp("#" + "F59E" + "0B", "gi");
  const bright = CODE.filter((f) => readFileSync(f, "utf8").match(BRIGHT)).map((f) => relative(ROOT, f)).sort();
  assert.deepEqual(bright, ["css/app.css", "lib/tokens.js"]);
  assert.equal((CSS.match(BRIGHT) || []).length, 1, "only the --pumpkin token");
  const pumpkinUses = [...CSS.matchAll(/([^{}]+)\{[^}]*var\(--pumpkin\)[^}]*\}/g)].map((m) => m[1].trim());
  assert.ok(pumpkinUses.length && pumpkinUses.every((s) => s.includes("hw-pumpkin")), pumpkinUses.join(" | "));
  const accentBg = [...CSS.matchAll(/([^{}]+)\{[^}]*background:var\(--accent\)[^}]*\}/g)].map((m) => m[1].trim());
  // design.md "Brand" + mockup v4 (spec flow-simplification R5): amber only as the DEMO badge (dark text)
  // and rating stars, never behind a price (was: the price badge, midnight-violet R2.6).
  assert.deepEqual(accentBg, [".tag.demo"]);
  assert.match(CSS, /\.tag\.demo\{[^}]*color:var\(--on-accent\)/);
  assert.ok(!/\.btn[^{]*\{[^}]*var\(--accent\)/.test(CSS), "no amber button");
});

test("Gate 12: SIMULASI label on every simulation screen", () => {
  A.logout();
  A.requestOtp("0812 0000 0000");
  R.render();
  assert.ok(html().includes("SIMULASI — kode OTP demo: <span"));
  A.cancelOtp();
  R.render();
  assert.ok(html().includes('<span class="tag sim">SIMULASI</span>'));
  login();
  const book = page("#/book/t03").main;
  // Booking moves no money: the plain SIMULASI line (role-clarity C3); the escrow label is on the money screen.
  assert.ok(book.includes('<span class="tag sim">SIMULASI</span>') && book.includes(id["sim.noMoney"]));
  assert.ok(page("#/worker/t03").main.includes('<span class="tag sim">SIMULASI</span>'));
  assert.ok(page("#/home").main.includes('<span class="tag sim">SIMULASI</span>'));
  assert.ok(page("#/post?step=review").main.includes('<span class="tag sim">SIMULASI</span>'), "summary estimate");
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
  delete store["mytukang:homeowner:bookings"];
  delete store["mytukang:homeowner:chats"];
  console.log(JSON.stringify(counts));
  for (const [h, n] of Object.entries(counts)) assert.ok(n <= 1, `${h}: ${n}`);
  for (const h of ["#/orders", "#/chat", "#/account", "#/settings", "#/worker/t03", "#/book/t03", "#/search?q=zzzz", "#/redirect/leaking_roof",
    "#/post?step=package", "#/post?step=trade", "#/post?step=job", "#/post?step=size", "#/post?step=pay", "#/post?step=review",
    "#/booking/" + oid, "#/escrow/" + oid, "#/chat/" + oid, ...p8]) assert.equal(counts[h], 1, h);
  assert.equal(counts["#/search"], 0, "Cari shows the post-a-job card and the search bar, no filled button");
  // Permintaan lists sample jobs (role-clarity A7): one tonal "Saya bisa" per job, no filled button.
  assert.equal(counts["#/requests"], 0, "Permintaan rows use tonal buttons");
  // Home and search results: the search bar is the primary action.
  for (const h of ["#/home", "#/search"]) assert.ok(page(h).main.includes('class="search"'), h);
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
  // One exception, owner-locked on 2026-11-19 (design.md "Navigation"): the nav pill padding 6px
  // (bar 64 = 6 + 52 + 6). Recorded in STATUS.md as needing a decision against the 4/8 grid.
  const css = CSS.replace(/(nav#nav\{[^}]*?)padding:6px/, "$1");
  for (const m of css.matchAll(/(?:^|[;{])\s*((?:margin|padding)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|(?:row-|column-)?gap)\s*:\s*([^;}]+)/g)) {
    for (const v of m[2].matchAll(/(-?\d*\.?\d+)px/g)) if (Math.abs(Number(v[1])) % 4 !== 0) off.push(`${m[1]}:${m[2]}`);
  }
  assert.deepEqual([...new Set(off)], []);
});

test("Gate RC-3: card photos keep one locked aspect ratio per card type; text boxes have no fixed height", () => {
  for (const [sel, ratio] of [[".wk-ph", "6/5"], [".wk.big .wk-ph", "5/3"], [".photo-preview", "4/3"], [".thumb", "1/1"]]) {
    const rule = CSS.match(new RegExp(`(?:^|\\})${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\{([^}]*)\\}`, "m"));
    assert.ok(rule && rule[1].includes(`aspect-ratio:${ratio}`) && !/(^|;)height:\d/.test(rule[1]), `${sel} aspect-ratio ${ratio}`);
  }
  for (const sel of [".band", ".wk-flag", "nav#nav .dotn"]) {
    const rule = CSS.match(new RegExp(`(?:^|\\})${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\{([^}]*)\\}`, "m"));
    assert.ok(rule && !/(^|;)height:\d/.test(rule[1]), `${sel}: min-height, not a fixed height`);
  }
  assert.match(CSS, /--nav-clear:(10[2-9]|1[1-9]\d)px/, "bottom clearance at least 64 + 22 + 16");
});
