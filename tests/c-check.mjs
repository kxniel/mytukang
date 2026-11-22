// Direction C app check (spec direction-c-implementation brief §9, design §16.3).
// Ported from mockup/directions/c-full/check.mjs, run against the live app instead of
// the mockups. Not part of `node --test`: it needs a headless Chromium.
// Run: PW=<path to playwright/index.js> node tests/c-check.mjs [--quick] [--role=homeowner|tukang] [--conc=N]
//   --quick   390 px only, Biru and Kostum Halloween (contrast off), for fast iteration
//   --role=   one role only (split a full run); --conc= parallel browser contexts (default 4)
//   --widths=360,390 / --states=biru,gelap+hc   a subset of the matrix
//   CC_SHOTS=<dir> writes a full-page screenshot of every view; CC_DEBUG=1 adds the
//   parent chain and text of each overflowing element to the report
// Exit code 1 on any issue.
//
// Coverage. Routes: the route table in lib/router.js plus the #/account/<section>
// sub-pages of pages/account.js, parameterised routes with seed ids and with data made
// in the page through the app's own modules (a published job, a booked order, a PAID
// order; the review-step draft only for #/post?step=review). Owner-only routes (search,
// worker, book, post, posted, redirect, power-out, partners) run in the homeowner role,
// worker-only routes (earnings, account/work, account/strikes) in the tukang
// role, everything else in both. Logged-out views (login, OTP step, side choice of a
// fresh number) are driven through the real login form, then the drawn demo account
// (+6281200001234, both sides active) is seeded into localStorage the way lib/auth.js
// writes it. Matrix: role x id/en x eight appearance states (biru, hijau, gelap, halloween x
// Kontras tinggi off/on) x 360/390/412 px, one browser context per combination, routes
// opened by setting location.hash (every page module preloaded, so render is
// synchronous). Then a 200% text pass at 390 px, Biru, id, every route, both roles.
//
// Checks per view (all <details> in main opened first, as browser-check does):
//   - overflow: documentElement.scrollWidth > viewport width
//   - text: every visible text node's element >= 12 px and weight >= 500
//   - contrast, per class, fg (composited with ancestor opacity) against the nearest
//     opaque background (translucent layers composited; skipped where an ancestor has a
//     background-image). Class = the first match walking up from the text's element:
//       button  .btn, button, [role=button], summary (a disclosure control) >= 4.5:1
//       link    a, .ctag, .tag, .sim, .demo, .face, .avatar, .link        >= 4.5:1
//       meta    .meta, .small, .src, or computed colour == var(--meta)  >= 7:1
//       body    anything else                                             >= 7:1
//     (the --meta colour rule is tested on the text's own element only)
//   - control edges >= 3:1: inputs (not radio/checkbox/file/hidden), select, textarea,
//     .input, .cchip, .btn.quiet, .switch. Edge = an inset box-shadow or an outer ring
//     (0 offset, 0 blur, spread > 0), else the border colour when the border is drawn, else
//     the control's own background (a filled control); a bare field inside a wrapper that
//     draws the field (the search box) takes the wrapper's edge (up to 3 levels). Compared
//     with the background around the control (or wrapper): its parent's.
//   - exactly one visible DEMO marker
//   - targets >= 48 x 48: a[href], button, [role=button], summary, select; inputs are
//     skipped (as check.mjs) but every visible-or-visually-hidden checkbox/radio is
//     measured through its label (wrapping label or label[for])
//   - Halloween residents (.ch, .hw, .hw-stage): only inside .house, none in the header,
//     none overlapping a link, button, .price, .callout.warn, .callout.bad, .ctag.bad, .btn
//   - console errors, page errors, failed requests, HTTP >= 400 (no filter: index.html has
//     a data: favicon, so nothing is exempt)
//   - Rumah (#/home, homeowner, 390, Biru, id, no draft card): document height <= 1,240 px
//     (scrollHeight at 390 x 844, before details are opened, as check.mjs measures);
//     the arrival line and draft state are recorded with it.
// 200% pass: every font size and px line height doubled (tests/browser-check.mjs
// bigText); then no overflow, and where the house is drawn its pins hide
// (.house[data-pins="off"]) and the plain list (.tr-list) stays visible.
const PW = process.env.PW || "/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright/index.js";
const { createServer } = await import("node:http");
const { readFile } = await import("node:fs/promises");
const { extname, join, normalize } = await import("node:path");
const ROOT = new URL("..", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg" };
const server = createServer(async (req, res) => {
  const p0 = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const path = p0.endsWith("/") ? p0 + "index.html" : p0;
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const pw = await import(PW);
const chromium = pw.chromium || pw.default.chromium;
const browser = await chromium.launch();
const T_START = Date.now();

const argv = process.argv.slice(2);
const QUICK = argv.includes("--quick");
const ONLY_ROLE = (argv.find((a) => a.startsWith("--role=")) || "").slice(7) || null;
const CONC = Number((argv.find((a) => a.startsWith("--conc=")) || "").slice(7)) || 4;
const opt = (k) => (argv.find((a) => a.startsWith(`--${k}=`)) || "").slice(k.length + 3) || null;
const WIDTHS = opt("widths") ? opt("widths").split(",").map(Number) : QUICK ? [390] : [360, 390, 412];
const stateName = ([a, hc]) => a + (hc ? "+hc" : "");
const STATES0 = QUICK ? [["biru", false], ["halloween", false]]
  : [["biru", false], ["biru", true], ["hijau", false], ["hijau", true], ["gelap", false], ["gelap", true], ["halloween", false], ["halloween", true]];
const STATES = opt("states") ? STATES0.filter((x) => opt("states").split(",").includes(stateName(x))) : STATES0;
const LANGS = ["id", "en"];
const ROLES = ONLY_ROLE ? [ONLY_ROLE] : ["homeowner", "tukang"];

// ---- Routes ----
// Route labels use placeholders for ids made in the page: <post>, <booked>, <paid>.
const BOTH = ["#/home", "#/orders", "#/chat", "#/chat/<booked>", "#/account", "#/account/history", "#/account/about", "#/account/security", "#/account/add-side",
  "#/settings", "#/leaderboard", "#/booking/<booked>", "#/booking/<paid>", "#/escrow/<booked>", "#/escrow/<paid>", "#/complete/<paid>", "#/review/<paid>"];
const OWNER = [...BOTH, "#/account/ratings", "#/account/protection", "#/search", "#/search?trade=painting", "#/worker/t13", "#/book/t13", "#/post",
  "#/posted/<post>", "#/redirect/new_build", "#/power-out", "#/partners", "#/partners?city=kab_bandung", "#/post?step=review"];
// #/requests is no route since owner decision K-13 (Permintaan is the top of #/home).
const TUKANG = [...BOTH, "#/account/work", "#/account/strikes", "#/earnings"];
// Palette + welcome brief (22 Nov 2026): the welcome face first; Masuk / Daftar open the phone step.
const GATES = ["welcome face (#/home, no session)", "login OTP step", "side choice (fresh number)", "sign-in step (#/home?entry=signin)", "sign-up step (#/home?entry=signup)"];

const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==";
const DEMO_PHONE = "+6281200001234";
const seedAccount = () => {
  const now = Date.now();
  return {
    session: JSON.stringify({ phone: DEMO_PHONE, createdAt: now, expiresAt: now + 365 * 864e5 }),
    accounts: JSON.stringify({ [DEMO_PHONE]: { phone: DEMO_PHONE, createdAt: now, reputation: { tukang: { rating: 4.6, reviewCount: 14 } }, schema: 2,
      sides: { homeowner: { active: true, since: now }, tukang: { active: true, since: now, profileId: "t03", status: "complete" } } } }),
  };
};

// ---- The per-view audit (runs in the page) ----
const AUDIT = () => {
  const out = [];
  const W = innerWidth;
  const de = document.documentElement;
  document.querySelectorAll("main details").forEach((d) => { d.open = true; });
  const culprits = (W) => {
    const all = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 0.5 && !e.closest("svg *"); });
    const deep = all.filter((e) => !all.some((x) => x !== e && e.contains(x)));
    const nm = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : "");
    const chain = (e) => { const c = []; for (let x = e.parentElement; x && x !== document.body && c.length < 4; x = x.parentElement) c.push(nm(x)); return c.join(" < "); };
    return deep.slice(0, 3).map((e) => nm(e) + "@" + Math.round(e.getBoundingClientRect().right) + (window.CC_DEBUG ? ` [in ${chain(e)}] "${e.textContent.trim().slice(0, 30)}"` : "")).join(", ");
  };
  if (de.scrollWidth > W) out.push(`horizontal overflow ${de.scrollWidth}px > ${W}px (${culprits(W)})`);
  const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
  const desc = (el) => el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "");
  const txt = (el) => (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 32);
  const parse = (c) => {
    if (!c) return null;
    let m = c.match(/rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = c.match(/color\(srgb ([^)]+)\)/);
    if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    m = c.trim().match(/^#([0-9a-f]{6})$/i);
    if (m) { const n = parseInt(m[1], 16); return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 }; }
    return null;
  };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = ({ r, g, b }) => { const ch = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const pageBg = () => { const c = parse(getComputedStyle(document.body).backgroundColor); return c && c.a > 0.99 ? c : (parse(getComputedStyle(de).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 }); };
  // Nearest opaque background, translucent layers composited; null under a background image.
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e && e !== de; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== "none") return null;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a > 0.99) break; }
    }
    let base = layers.length && layers[layers.length - 1].a > 0.99 ? layers.pop() : pageBg();
    while (layers.length) base = over(layers.pop(), base);
    return base;
  };
  const opacityOf = (el) => { let o = 1; for (let e = el; e && e !== de; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const visible = (el) => {
    if (el.closest("[hidden], .sr-only")) return false;
    const b = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0 && b.right > 0 && b.left < W;
  };
  const metaColour = parse(getComputedStyle(de).getPropertyValue("--meta"));
  const same = (a, b) => a && b && Math.abs(a.r - b.r) < 1 && Math.abs(a.g - b.g) < 1 && Math.abs(a.b - b.b) < 1;
  const CLASSES = [["button", ".btn, button, [role=button], summary", 4.5], ["link", "a, .ctag, .tag, .sim, .demo, .face, .avatar, .link", 4.5], ["meta", ".meta, .small, .src", 7]];
  const classOf = (el) => {
    if (same(parse(getComputedStyle(el).color), metaColour) && !el.matches(CLASSES[0][1] + "," + CLASSES[1][1])) return ["meta", 7];
    for (let e = el; e && e !== document.body; e = e.parentElement) for (const [k, sel, min] of CLASSES) if (e.matches(sel)) return [k, min];
    return ["body", 7];
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const n = walker.currentNode; if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || el.closest("script, style, noscript, option") || !visible(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const label = n.textContent.replace(/\s+/g, " ").trim().slice(0, 30);
    const size = parseFloat(s.fontSize), w = +s.fontWeight;
    if (size < 12) out.push(`text ${size}px: "${label}"`);
    if (w < 500) out.push(`weight ${w}: "${label}"`);
    const fg0 = parse(s.color), bg = bgOf(el);
    if (!fg0 || !bg) continue;
    const op = opacityOf(el);
    const fg = over({ ...fg0, a: fg0.a * op }, bg);
    const [k, min] = classOf(el);
    const r = ratio(fg, bg);
    if (r < min - 0.005) out.push(`contrast ${k} ${r.toFixed(2)} < ${min}: ${desc(el)} ${hex(fg)} on ${hex(bg)} "${label}"`);
  }
  // Control edges. A drawn edge = an inset shadow, or an outer ring (0 offset, 0 blur, spread > 0).
  const ring = (bs) => (bs && bs !== "none" ? bs.split(/,(?![^(]*\))/).find((x) => /inset/.test(x) || /\)\s*0px 0px 0px [1-9]/.test(x)) : null);
  const CTRL = "input:not([type=hidden]):not([type=radio]):not([type=checkbox]):not([type=file]), select, textarea, .input, .cchip, .btn.quiet, .switch";
  for (const el of document.querySelectorAll(CTRL)) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    let around = bgOf(el.parentElement) || pageBg();
    let edge = null;
    const inset = ring(s.boxShadow);
    if (inset) edge = parse(inset);
    if (!edge && parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none") edge = parse(s.borderTopColor);
    if (!edge || edge.a === 0) edge = parse(s.backgroundColor);
    // A bare field inside a wrapper that draws the field (the search box): the wrapper's edge.
    let host = el;
    for (let i = 0, p = el.parentElement; (!edge || edge.a === 0) && p && i < 3; i++, p = p.parentElement) {
      const q = getComputedStyle(p);
      const ins = ring(q.boxShadow);
      edge = ins ? parse(ins) : parseFloat(q.borderTopWidth) > 0 && q.borderTopStyle !== "none" ? parse(q.borderTopColor) : null;
      host = p;
    }
    if (host !== el) around = bgOf(host.parentElement) || pageBg();
    if (!edge || edge.a === 0) { out.push(`control edge none: ${el.tagName.toLowerCase()}.${el.className} "${txt(el)}"`); continue; }
    const r = ratio(over(edge, around), around);
    if (r < 3 - 0.005) out.push(`control edge ${r.toFixed(2)} < 3: ${desc(el)} ${hex(over(edge, around))} on ${hex(around)} "${txt(el)}"`);
  }
  // One DEMO marker.
  const demos = [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && e.textContent.trim() === "DEMO" && visible(e));
  if (demos.length !== 1) out.push(`DEMO markers: ${demos.length}`);
  // Targets.
  const small = (el, b, what) => { if (Math.round(b.width) < 48 || Math.round(b.height) < 48) out.push(`target ${Math.round(b.width)}x${Math.round(b.height)}: ${what} "${txt(el)}"`); };
  for (const el of document.querySelectorAll("a[href], button, [role=button], summary, select")) {
    if (el.tagName === "INPUT" || !visible(el)) continue;
    small(el, el.getBoundingClientRect(), el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ")[0] : ""));
  }
  for (const el of document.querySelectorAll("input[type=checkbox], input[type=radio]")) {
    if (el.closest("[hidden]") || getComputedStyle(el).display === "none") continue;
    const lab = el.closest("label") || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`));
    if (!lab) { if (visible(el)) out.push(`${el.type} without a label: "${el.name || el.id}"`); continue; }
    if (!visible(lab)) continue;
    small(lab, lab.getBoundingClientRect(), `label of ${el.type}`);
  }
  // Halloween residents.
  const visRect = (el) => {
    const r = el.getBoundingClientRect();
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) { const q = p.getBoundingClientRect(); box = { l: Math.max(box.l, q.left), t: Math.max(box.t, q.top), r: Math.min(box.r, q.right), b: Math.min(box.b, q.bottom) }; }
    }
    return box.r - box.l > 1 && box.b - box.t > 1 ? box : null;
  };
  const guarded = [...document.querySelectorAll("a[href], button, .price, .callout.warn, .callout.bad, .ctag.bad, .btn")].filter(visible);
  for (const c of document.querySelectorAll(".ch, .hw, .hw-stage")) {
    if (c.matches(".hw") && c.parentElement?.closest(".ch, .hw-stage")) continue;
    if (c.closest("[hidden]") || getComputedStyle(c).display === "none") continue;
    const a = visRect(c);
    if (!a) continue;
    const name = (c.querySelector(".hw") || c).getAttribute("class").split(" ").find((x) => x.startsWith("hw-")) || c.getAttribute("class");
    if (c.closest("header#top")) out.push(`resident ${name} in the header`);
    else if (!c.closest(".house")) out.push(`resident ${name} outside the house`);
    for (const g of guarded) {
      if (g.contains(c)) continue;
      const b = g.getBoundingClientRect();
      if (a.l < b.right - 1 && a.r > b.left + 1 && a.t < b.bottom - 1 && a.b > b.top + 1) out.push(`resident ${name} overlaps "${txt(g).slice(0, 24)}"`);
    }
  }
  return out;
};

// Rumah: height before the details are opened, with the arrival / draft state.
const RUMAH = () => ({ h: Math.round(document.documentElement.scrollHeight), arrival: Boolean(document.querySelector("main .arrival")), draft: Boolean(document.querySelector("main [data-draft], main .draft-card, main .draft")) });

// 200%: double every font size and px line height (tests/browser-check.mjs bigText).
const BIG = async () => {
  const all = [...document.querySelectorAll("body *")];
  const sizes = all.map((el) => [el, getComputedStyle(el)]).map(([el, s]) => [el, parseFloat(s.fontSize), s.lineHeight, el.style.fontSize, el.style.lineHeight]);
  for (const [el, fs, lh] of sizes) { el.style.fontSize = fs * 2 + "px"; if (/px$/.test(lh)) el.style.lineHeight = parseFloat(lh) * 2 + "px"; }
  const restore = () => { for (const [el, , , f0, l0] of sizes) { el.style.fontSize = f0; el.style.lineHeight = l0; } };
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await new Promise((r) => setTimeout(r, 60));
  const out = [];
  const de = document.documentElement;
  const culprits = (W) => {
    const all = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 0.5 && !e.closest("svg *"); });
    const deep = all.filter((e) => !all.some((x) => x !== e && e.contains(x)));
    const nm = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : "");
    const chain = (e) => { const c = []; for (let x = e.parentElement; x && x !== document.body && c.length < 4; x = x.parentElement) c.push(nm(x)); return c.join(" < "); };
    return deep.slice(0, 3).map((e) => nm(e) + "@" + Math.round(e.getBoundingClientRect().right) + (window.CC_DEBUG ? ` [in ${chain(e)}] "${e.textContent.trim().slice(0, 30)}"` : "")).join(", ");
  };
  if (de.scrollWidth > innerWidth) out.push(`200%: horizontal overflow ${de.scrollWidth}px > ${innerWidth}px (${culprits(innerWidth)})`);
  const h = document.querySelector("main .house[data-house]");
  if (h) {
    if (h.dataset.pins !== "off") out.push(`200%: house pins still shown (data-pins="${h.dataset.pins}")`);
    const list = document.querySelector("main .tr-list");
    const r = list?.getBoundingClientRect();
    if (!list || !r.height || getComputedStyle(list).display === "none") out.push("200%: plain trade list missing");
  }
  restore();
  return out;
};

// ---- Helpers per page ----
const settle = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
});
const go = async (page, hash) => {
  await page.evaluate(async (h) => {
    if (location.hash !== h) {
      const done = new Promise((r) => addEventListener("hashchange", () => setTimeout(r, 0), { once: true }));
      location.hash = h;
      await done;
    }
    // A render that still loads a module (should not happen after preload) resolves later.
    for (let i = 0; i < 50 && document.querySelector("main .loading"); i++) await new Promise((r) => setTimeout(r, 20));
  }, hash);
  await settle(page);
};
const preload = (page) => page.evaluate(async () => { await (await import("/lib/router.js")).preload(); });
const login = async (page, digits) => {
  await page.fill("#phone", digits);
  await page.press("#phone", "Enter");
  await page.waitForSelector("#otp");
};
const otp = async (page) => {
  await page.fill("#otp", "123456");
  if (await page.$("#otp")) await page.press("#otp", "Enter").catch(() => {});
};

// Data made through the app's modules in the active role.
const makeData = (page) => page.evaluate(async (PH) => {
  const ST = await import("/lib/store.js");
  const OR = await import("/lib/order.js");
  const SC = await import("/lib/scope.js");
  const CP = await import("/lib/completion.js");
  const CH = await import("/lib/chat.js");
  const PR = await import("/lib/profile.js");
  const { byId } = await import("/data/tukang.js");
  const role = ST.getRole();
  const out = {};
  let postId;
  if (role === "homeowner") {
    const PO = await import("/lib/posting.js");
    const IN = await import("/lib/interest.js");
    PO.clearDraft();
    PO.answer({ package: "finishing" }); PO.answer({ trade: "painting" }); PO.answer({ job: "paint_interior" });
    PO.answer({ type: "repair", photo: PH, room: "bedroom", floor: 1, size: { length: 3, width: 4 }, condition: "faded", materials: { p05: "standard" }, design: "white" });
    PO.answer({ pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
    const post = PO.publish();
    IN.simulateReplies(post);
    PO.clearDraft();
    out.post = postId = post.id;
  }
  const tk = role === "homeowner" ? byId("t13") : byId(PR.getProfileTukangId());
  const booked = OR.bookOrder({ tukang: tk, postId, now: Date.now() - 5000 });
  out.booked = booked.id;
  if (CH.simulateReply) try { CH.simulateReply(booked.id); } catch { /* no reply in this role */ }
  const id = OR.bookOrder({ tukang: role === "homeowner" ? byId("t08") : tk, days: 2, now: Date.now() - 4000 }).id;
  OR.approveTukangNow(id);
  OR.approveOwnerNow(id, Object.fromEntries(SC.quizFor(OR.getOrder(id).scope).map((q) => [q.id, q.correct])));
  OR.payDepositNow(id);
  OR.fundStageNow(id, 1);
  OR.startWorkNow(id, [PH]);
  for (let n = 1; n < (OR.getOrder(id).stages || []).length; n++) {
    OR.submitStageProofNow(id, n, [PH]); OR.confirmStageNow(id, n); OR.fundStageNow(id, n + 1); OR.startStageNow(id, n + 1);
  }
  const o = OR.getOrder(id);
  OR.submitCompletionNow(id, { after: o.work.before.map((b) => ({ beforeId: b.id, src: PH, sameAngle: true })), checks: CP.checklistOf(o), note: "Selesai" });
  OR.confirmCompletionNow(id, CP.checklistOf(o));
  out.paid = id;
  out.states = { booked: OR.getOrder(booked.id).escrow?.state || OR.getOrder(booked.id).status, paid: OR.getOrder(id).escrow?.state };
  return out;
}, PHOTO);
const draftForReview = (page, on) => page.evaluate(async ([PH, on]) => {
  const PO = await import("/lib/posting.js");
  PO.clearDraft();
  if (!on) return;
  PO.answer({ package: "finishing" }); PO.answer({ trade: "painting" }); PO.answer({ job: "paint_interior" });
  PO.answer({ type: "repair", photo: PH, room: "bedroom", floor: 1, size: { length: 3, width: 4 }, condition: "faded", materials: { p05: "standard" }, design: "white" });
  PO.answer({ pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
}, [PHOTO, on]);
const resolve = (route, ids) => route.replace("<post>", ids.post).replace("<booked>", ids.booked).replace("<paid>", ids.paid);

// ---- Results ----
const rows = new Map(); // route label -> { views, issues }
const issues = []; // { route, role, lang, state, width, msg }
const rumah = [];
const dataStates = new Set();
const row = (label) => { if (!rows.has(label)) rows.set(label, { views: 0, issues: 0 }); return rows.get(label); };
const record = (label, role, lang, state, width, list) => {
  const r = row(label);
  r.views++;
  const uniq = [...new Set(list)];
  r.issues += uniq.length;
  for (const msg of uniq) issues.push({ route: label, role, lang, state, width, msg });
};
const labelOf = (role, route) => (route.startsWith("login") || route.startsWith("side") ? route : `${route} [${role}]`);

const newPage = async (width, init, height = 844) => {
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width, height } });
  if (process.env.CC_DEBUG) await ctx.addInitScript(() => { window.CC_DEBUG = true; });
  await ctx.addInitScript((seed) => {
    if (sessionStorage.getItem("ccheck:seeded")) return;
    sessionStorage.setItem("ccheck:seeded", "1");
    localStorage.clear();
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
  }, init);
  const page = await ctx.newPage();
  const errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push("console: " + m.text().slice(0, 160)));
  page.on("pageerror", (e) => errs.push("pageerror: " + String(e).slice(0, 160)));
  page.on("requestfailed", (r) => errs.push(`request failed ${r.url().replace(BASE, "/")} ${r.failure()?.errorText || ""}`));
  page.on("response", (r) => r.status() >= 400 && errs.push(`HTTP ${r.status()} ${r.url().replace(BASE, "/")}`));
  const takeErrs = () => errs.splice(0);
  return { ctx, page, takeErrs };
};
const looks = (lang, [a, hc]) => ({ "mytukang:appearance": JSON.stringify(a), "mytukang:contrast": JSON.stringify(hc), "mytukang:lang": JSON.stringify(lang) });

const runCombo = async (role, lang, st, width) => {
  const state = stateName(st);
  const { ctx, page, takeErrs } = await newPage(width, looks(lang, st));
  try {
    await page.goto(BASE + "index.html#/home", { waitUntil: "networkidle" });
    await page.waitForSelector("[data-welcome-face]");
    await settle(page);
    if (role === "homeowner") {
      // Logged-out gates through the real screens: the face, its two links, then the login form.
      record(GATES[0], role, lang, state, width, [...await page.evaluate(AUDIT), ...takeErrs()]);
      await page.click('[data-entry="signup"]');
      await page.waitForSelector("#phone");
      await settle(page);
      record(GATES[4], role, lang, state, width, [...await page.evaluate(AUDIT), ...takeErrs()]);
      await page.click("[data-welcome-back]");
      await page.waitForSelector("[data-welcome-face]");
      await page.click('[data-entry="signin"]');
      await page.waitForSelector("#phone");
      await settle(page);
      record(GATES[3], role, lang, state, width, [...await page.evaluate(AUDIT), ...takeErrs()]);
      await login(page, "081299990" + String(width).slice(-3));
      await settle(page);
      record(GATES[1], role, lang, state, width, [...await page.evaluate(AUDIT), ...takeErrs()]);
      await otp(page);
      await page.waitForSelector("#side-form");
      await settle(page);
      record(GATES[2], role, lang, state, width, [...await page.evaluate(AUDIT), ...takeErrs()]);
    }
    // The drawn demo account, written the way lib/auth.js writes it.
    const acc = seedAccount();
    await page.evaluate(([acc, role]) => {
      for (const k of Object.keys(localStorage)) if (!/^mytukang:(appearance|contrast|lang)$/.test(k)) localStorage.removeItem(k);
      localStorage.setItem("mytukang:session", acc.session);
      localStorage.setItem("mytukang:accounts", acc.accounts);
      localStorage.setItem("mytukang:role", JSON.stringify(role));
    }, [acc, role]);
    await page.goto(BASE + "index.html#/settings", { waitUntil: "networkidle" });
    await page.waitForSelector("nav#nav, #main h1");
    await preload(page);
    const ids = await makeData(page);
    dataStates.add(`${role}: booked=${ids.states.booked}, paid=${ids.states.paid}`);
    takeErrs().forEach((e) => issues.push({ route: "(setup)", role, lang, state, width, msg: e }));
    for (const route of role === "homeowner" ? OWNER : TUKANG) {
      if (route === "#/post?step=review") await draftForReview(page, true);
      await go(page, resolve(route, ids));
      const list = [];
      if (route === "#/home" && role === "homeowner") {
        const m = await page.evaluate(RUMAH);
        if (width === 390 && st[0] === "biru" && !st[1] && lang === "id") {
          rumah.push(m);
          if (!m.draft && !m.arrival && m.h > 1240) list.push(`Rumah height ${m.h}px > 1240px`);
        }
      }
      list.push(...await page.evaluate(AUDIT), ...takeErrs());
      record(labelOf(role, route), role, lang, state, width, list);
      // CC_SHOTS=<dir>: a full-page screenshot of every view (details opened), for review.
      if (process.env.CC_SHOTS) {
        // A page-tall viewport, so sticky bars sit at the end as on a phone after scrolling.
        const vh = page.viewportSize().height;
        await page.setViewportSize({ width, height: Math.max(vh, await page.evaluate(() => document.documentElement.scrollHeight)) });
        await page.screenshot({ path: join(process.env.CC_SHOTS, `${role}-${lang}-${state}-${width}-${route.replace(/[#/?=&<>]+/g, "_")}.png`), fullPage: true });
        await page.setViewportSize({ width, height: vh });
      }
      if (route === "#/post?step=review") await draftForReview(page, false);
    }
  } catch (e) {
    issues.push({ route: "(run)", role, lang, state, width, msg: "script error: " + String(e).split("\n")[0] });
  } finally {
    await ctx.close();
  }
};

// The 200% pass: 390 px, Biru, id, every route, both roles; a reload before each
// route clears the doubled inline sizes.
const run200 = async (role) => {
  const { ctx, page, takeErrs } = await newPage(390, looks("id", ["biru", false]));
  try {
    await page.goto(BASE + "index.html#/home", { waitUntil: "networkidle" });
    await page.waitForSelector("[data-welcome-face]");
    await settle(page);
    if (role === "homeowner") record(GATES[0] + " 200%", role, "id", "biru", 390, [...await page.evaluate(BIG), ...takeErrs()]);
    if (role === "homeowner") {
      await page.goto(BASE + "index.html#/home?entry=signin", { waitUntil: "networkidle" });
      await page.waitForSelector("#phone");
      await settle(page);
      record(GATES[3] + " 200%", role, "id", "biru", 390, [...await page.evaluate(BIG), ...takeErrs()]);
    }
    const acc = seedAccount();
    await page.evaluate(([acc, role]) => {
      localStorage.setItem("mytukang:session", acc.session);
      localStorage.setItem("mytukang:accounts", acc.accounts);
      localStorage.setItem("mytukang:role", JSON.stringify(role));
    }, [acc, role]);
    await page.goto(BASE + "index.html#/settings", { waitUntil: "networkidle" });
    await page.waitForSelector("nav#nav, #main h1");
    await preload(page);
    const ids = await makeData(page);
    takeErrs();
    for (const route of role === "homeowner" ? OWNER : TUKANG) {
      if (route === "#/post?step=review") await draftForReview(page, true);
      await go(page, resolve(route, ids));
      record(labelOf(role, route) + " 200%", role, "id", "biru", 390, [...await page.evaluate(BIG), ...takeErrs()]);
      if (route === "#/post?step=review") await draftForReview(page, false);
    }
  } catch (e) {
    issues.push({ route: "(run 200%)", role, lang: "id", state: "biru", width: 390, msg: "script error: " + String(e).split("\n")[0] });
  } finally {
    await ctx.close();
  }
};

const jobs = [];
for (const role of ROLES) for (const lang of LANGS) for (const st of STATES) for (const width of WIDTHS) jobs.push(() => runCombo(role, lang, st, width));
for (const role of ROLES) jobs.push(() => run200(role));
let next = 0, done = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (next < jobs.length) {
    const j = jobs[next++];
    await j();
    done++;
    if (done % 6 === 0) console.error(`.. ${done}/${jobs.length} contexts, ${Math.round((Date.now() - T_START) / 1000)}s`);
  }
}));
await browser.close();
server.close();

// ---- Report ----
const order = [...rows.keys()];
let views = 0, nIssues = 0;
const out = ["| Route | Views checked | Issues |", "|---|---:|---:|"];
for (const k of order) { const r = rows.get(k); views += r.views; nIssues += r.issues; out.push(`| ${k.replace(/\|/g, "\\|")} | ${r.views} | ${r.issues} |`); }
const extra = issues.filter((i) => i.route.startsWith("("));
nIssues += extra.length;
out.push(`| **Total** (${order.length} routes) | **${views}** | **${nIssues}** |`);
console.log(`\n## c-check summary${QUICK ? " (--quick)" : ""}${ONLY_ROLE ? ` (role ${ONLY_ROLE})` : ""}\n`);
console.log(`Matrix: roles ${ROLES.join("/")} x ${LANGS.join("/")} x ${STATES.map(stateName).join(", ")} x ${WIDTHS.join("/")} px, plus 200% text at 390 px Biru id.\n`);
console.log(out.join("\n"));
const rm = rumah[0];
console.log(`\nRumah (#/home, homeowner, 390 px, Biru, id): ${rm ? `${rm.h}px (limit 1,240; draft card ${rm.draft ? "present" : "absent"}; arrival line ${rm.arrival ? "present" : "absent"})` : "not measured"}`);
console.log(`Order states checked: ${[...dataStates].join("; ")}`);
// Issues, deduplicated per (route, message); the contexts it appeared in, compacted.
const groups = new Map();
for (const i of issues) {
  const k = `${i.route}\u0000${i.msg}`;
  if (!groups.has(k)) groups.set(k, { route: i.route, msg: i.msg, where: new Map() });
  const g = groups.get(k);
  const ls = `${i.role === "homeowner" || i.role === "tukang" ? "" : i.role + " "}${i.lang}/${i.state}`;
  if (!g.where.has(ls)) g.where.set(ls, new Set());
  g.where.get(ls).add(i.width);
}
if (groups.size) {
  console.log(`\n### Issues (${groups.size} distinct)\n`);
  for (const g of groups.values()) {
    const where = [...g.where].map(([k, w]) => `${k}@${[...w].sort().join("/")}`).join(", ");
    console.log(`- ${g.route}: ${g.msg}  [${where}]`);
  }
}
console.log(`\nRuntime ${Math.round((Date.now() - T_START) / 1000)}s. ${nIssues ? `${nIssues} issue(s): FAIL` : "no issues: PASS"}`);
process.exit(nIssues ? 1 : 0);
