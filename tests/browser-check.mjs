// Browser check (spec .kiro/specs/role-clarity/ D1-D6, E5). Not part of
// `node --test`: it needs a headless Chromium and a static server.
// Run: PW=<path to the playwright package> node tests/browser-check.mjs
// (it serves the repo itself on a free local port; BASE=<url> uses another server).
// It logs in through the real OTP screen, builds one job, one order and one
// chat through the app's own modules, then checks every screen at 360, 390 and
// 412 px: no horizontal scroll, every tappable element >= 48 x 48, the last
// content clear of the floating nav and of the sticky bar, no text clipped at
// 200% text size. Then it switches roles end to end (both directions, id and
// en, 390 px) and checks that no item, status, draft or badge leaks across.
// Exit code 1 on any failure or console error.
const PW = process.env.PW || "/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright/index.js";
const { createServer } = await import("node:http");
const { readFile } = await import("node:fs/promises");
const { extname, join, normalize } = await import("node:path");
const ROOT = new URL("..", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  try {
    const body = await readFile(join(ROOT, path.endsWith("/") ? path + "index.html" : path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = process.env.BASE || `http://127.0.0.1:${server.address().port}/`;
const pw = await import(PW);
const chromium = pw.chromium || pw.default.chromium;

let fails = 0;
const check = (name, ok, extra = "") => {
  console.log(ok ? "OK  " : "FAIL", name, ok ? "" : extra);
  if (!ok) fails++;
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const page = await context.newPage();
const consoleMsgs = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) consoleMsgs.push(`${m.type()}: ${m.text()}`); });
page.on("pageerror", (e) => consoleMsgs.push("pageerror: " + e.message));

const go = async (hash) => {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await page.waitForTimeout(60);
};
const app = (fn, arg) => page.evaluate(fn, arg);

// ---- Login through the real screens ----------------------------------------
await page.goto(BASE + "index.html");
await page.evaluate(() => localStorage.clear());
await page.reload();
// Palette + welcome brief (22 Nov 2026): the welcome face, then Masuk opens the phone step.
await page.waitForSelector("[data-welcome-face]");
check("logged out: the welcome face, no header", await page.isVisible("[data-welcome-face]") && !(await page.isVisible("header#top")));
await page.click('[data-welcome="fingerprint"]');
check("fingerprint: the coming-soon notice, no session", (await page.textContent("#fp-note")).length > 10 && !(await app(() => localStorage.getItem("mytukang:session"))));
await page.click('[data-open-sheet="help-sheet"]');
check("Bantuan opens the help sheet", await page.isVisible("#help-sheet .sheet"));
await page.click("#help-sheet [data-close-sheet].btn");
await page.click('[data-welcome="lang"]');
// The English dictionary loads on first use; the face re-renders after it.
await page.waitForFunction(() => document.documentElement.lang === "en" && document.querySelector(".wl-head")?.textContent.startsWith("Trusted"), null, { timeout: 5000 }).catch(() => {});
check("language pill switches to English", (await app(() => document.documentElement.lang)) === "en" && (await page.textContent(".wl-head")).startsWith("Trusted"));
await page.click('[data-welcome="lang"]');
await page.waitForFunction(() => document.documentElement.lang === "id" && document.querySelector(".wl-head")?.textContent.startsWith("Tukang"), null, { timeout: 5000 });
await page.click('[data-welcome="demo"]');
await page.waitForSelector("nav#nav:not([hidden])");
check("Coba demo: Rumah on the demo account, no OTP", (await app(() => JSON.parse(localStorage.getItem("mytukang:session")).phone)) === "+6281200001234" && await page.isVisible("main [data-house]"));
await app(async () => { (await import("./lib/auth.js")).logout(); localStorage.clear(); location.hash = "#/home"; });
await page.reload();
await page.click('[data-entry="signin"]');
await page.waitForSelector("#phone");
await page.fill("#phone", "081200001234");
await page.press("#phone", "Enter");
await page.waitForSelector("#otp");
await page.fill("#otp", "123456");
// Six digits submit by themselves; Enter only if the form is still there.
if (await page.$("#otp")) await page.press("#otp", "Enter").catch(() => {});
await page.waitForSelector("nav#nav:not([hidden])");
check("real OTP login opens the app", await page.isVisible("nav#nav"));

// ---- Seed: one job (homeowner), simulated answers, one order, one chat line --
const ids = await app(async () => {
  const PO = await import("./lib/posting.js");
  const IN = await import("./lib/interest.js");
  const OR = await import("./lib/order.js");
  const CH = await import("./lib/chat.js");
  const { byId } = await import("./data/tukang.js");
  PO.clearDraft();
  PO.answer({ package: "finishing" }); PO.answer({ trade: "painting" }); PO.answer({ job: "paint_interior" });
  PO.answer({ type: "repair", photo: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==", room: "bedroom", floor: 1, size: { length: 3, width: 4 }, condition: "faded", materials: { p05: "standard" }, design: "white" });
  PO.answer({ pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
  const post = PO.publish();
  IN.simulateReplies(post);
  const o = OR.bookOrder({ tukang: byId("t13"), postId: post.id });
  CH.simulateReply(o.id);
  // A fresh draft so the posting screens render.
  PO.answer({ package: "repair" }); PO.answer({ trade: "painting" }); PO.answer({ job: "damp_wall" });
  return { post: post.id, order: o.id };
});

const ROUTES = ["#/home", "#/search", "#/search?trade=painting", "#/orders", "#/chat", "#/chat/" + ids.order, "#/account", "#/settings",
  "#/worker/t13", "#/book/t13?post=" + ids.post, "#/book/t13?post=" + ids.post + "&step=offer", "#/booking/" + ids.order, "#/escrow/" + ids.order, "#/posted/" + ids.post,
  "#/post?step=package", "#/post?step=trade", "#/post?step=job", "#/post?step=photo", "#/post?step=room", "#/post?step=floor",
  "#/post?step=size", "#/post?step=condition", "#/post?step=material", "#/post?step=pay", "#/post?step=team", "#/post?step=schedule",
  "#/post?step=time", "#/post?step=access", "#/post?step=location", "#/post?step=meals", "#/post?step=survey", "#/power-out", "#/partners", "#/partners?city=kab_bandung", "#/leaderboard",
  // Spec design-audit R3: the Akun sub-pages.
  "#/account/history", "#/account/ratings", "#/account/reputation", "#/account/about", "#/account/security"];
const TUKANG_ROUTES = ["#/home", "#/orders", "#/chat", "#/account", "#/account/history", "#/account/reputation", "#/account/work", "#/account/about", "#/account/security"];

// Measures one screen. Opens every detail layer first, so the deep views are measured too.
const audit = () => page.evaluate(() => {
  const out = { hscroll: 0, small: [], n: 0 };
  document.querySelectorAll("main details").forEach((d) => { d.open = true; });
  const doc = document.documentElement;
  out.hscroll = doc.scrollWidth - doc.clientWidth;
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest("[hidden]") && !el.closest(".sr-only");
  };
  // Tappable: links, buttons, summaries, option labels; a hidden input counts through its label.
  for (const el of document.querySelectorAll("a[href], button, summary, label.opt, label.photo-pick, input.switch, select, input:not([type=radio]):not([type=checkbox]):not([type=file]):not([type=hidden])")) {
    if (!vis(el)) continue;
    out.n++;
    const r = el.getBoundingClientRect();
    // A switch is tapped through its whole labelled row.
    const row = el.matches("input.switch") ? el.closest(".switch-row") : null;
    const h = row ? row.getBoundingClientRect().height : r.height;
    const w = row ? row.getBoundingClientRect().width : r.width;
    if (Math.round(h) < 48 || Math.round(w) < 48) out.small.push(`${el.tagName.toLowerCase()}.${el.className || ""} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(w)}x${Math.round(h)}`);
  }
  return out;
});

// Last content above the nav (and above the sticky bar when there is one).
const clearance = () => page.evaluate(() => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  const main = document.querySelector("main");
  const kids = [...main.querySelectorAll(":scope > *")].filter((el) => !el.matches(".sticky-cta, .bar, .sheet-wrap") && el.getBoundingClientRect().height > 0);
  const last = kids[kids.length - 1];
  if (!last) return 0;
  const nav = document.querySelector("nav#nav");
  const bar = main.querySelector(":scope .sticky-cta, :scope > .bar");
  const limit = Math.min(nav && !nav.hidden ? nav.getBoundingClientRect().top : innerHeight, bar ? bar.getBoundingClientRect().top : innerHeight);
  return Math.round(last.getBoundingClientRect().bottom - limit);
});

// 200% text: every font size and px line height doubled; no text may be clipped.
const bigText = () => page.evaluate(() => {
  document.querySelectorAll("main details").forEach((d) => { d.open = true; });
  const all = [...document.querySelectorAll("body *")];
  const sizes = all.map((el) => [el, getComputedStyle(el)]).map(([el, s]) => [el, parseFloat(s.fontSize), s.lineHeight]);
  for (const [el, fs, lh] of sizes) {
    el.style.fontSize = fs * 2 + "px";
    if (/px$/.test(lh)) el.style.lineHeight = parseFloat(lh) * 2 + "px";
  }
  const clipped = [];
  for (const el of document.querySelectorAll("main *, nav#nav *")) {
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!text || el.closest(".sr-only, [hidden], .ell, .wk-work, svg")) continue;
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden") continue;
    if (/(hidden|clip)/.test(s.overflow + s.overflowY) && el.scrollHeight > el.clientHeight + 2) clipped.push(`${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 30)}"`);
    // A fixed-height parent that the text spills out of.
    const p = el.parentElement;
    if (p && /px$/.test(getComputedStyle(p).height) && p.style.height === "" && /(hidden|clip)/.test(getComputedStyle(p).overflow) && el.getBoundingClientRect().bottom > p.getBoundingClientRect().bottom + 2) clipped.push(`in ${p.className}: "${el.textContent.trim().slice(0, 30)}"`);
  }
  return clipped;
});

for (const width of [360, 390, 412]) {
  await page.setViewportSize({ width, height: 800 });
  for (const role of ["homeowner", "tukang"]) {
    await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
    for (const h of role === "homeowner" ? ROUTES : TUKANG_ROUTES) {
      await go(h);
      const a = await audit();
      check(`${width}px ${role} ${h}: no horizontal scroll`, a.hscroll <= 0, `${a.hscroll}px`);
      check(`${width}px ${role} ${h}: ${a.n} tappable elements, all >= 48x48`, a.n > 0 && a.small.length === 0, a.small.slice(0, 6).join(" | "));
      const c = await clearance();
      check(`${width}px ${role} ${h}: last content clear of the nav / sticky bar`, c <= 0, `${c}px under`);
    }
  }
  await app(async () => (await import("./lib/store.js")).setRole("homeowner"));
}

// 200% text at 390 px (fresh render per screen).
await page.setViewportSize({ width: 390, height: 800 });
for (const h of ["#/home", "#/orders", "#/booking/" + ids.order, "#/book/t13?post=" + ids.post, "#/book/t13?post=" + ids.post + "&step=offer", "#/posted/" + ids.post, "#/post?step=room", "#/chat/" + ids.order, "#/search?trade=painting"]) {
  await go(h);
  const clipped = await bigText();
  check(`200% text ${h}: no clipped text`, clipped.length === 0, clipped.slice(0, 5).join(" | "));
  await page.evaluate(() => { location.hash = "#/settings"; });
  await page.waitForTimeout(40);
}

// Bottom-nav labels at 200% text (owner decision A3, 22 Nov 2026). The check used to
// flag a label sticking out of the 4-tab nav; what is tested now is that every label
// stays on screen (inside the viewport, the nav and its own tab, tabs not overlapping)
// at 200% text, with the label scale capped at 130%, the icons unchanged (24 px) and
// body text still at 200%. Both roles, id + en, 360/390/412 px; sizes are read after
// the nav has reacted to the new text size (two frames).
const navAt200 = () => page.evaluate(async () => {
  const nav = document.querySelector("nav#nav");
  const base = [...nav.querySelectorAll(".tab .tl")].map((l) => parseFloat(getComputedStyle(l).fontSize));
  const bodyEl = document.querySelector("main p");
  const body0 = parseFloat(getComputedStyle(bodyEl).fontSize);
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    const fs = parseFloat(s.fontSize), lh = s.lineHeight;
    el.style.fontSize = fs * 2 + "px";
    if (/px$/.test(lh)) el.style.lineHeight = parseFloat(lh) * 2 + "px";
  }
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await new Promise((r) => setTimeout(r, 60));
  const bad = [];
  const nr = nav.getBoundingClientRect();
  const tabs = [...nav.querySelectorAll(".tab")].map((tab, i) => {
    const l = tab.querySelector(".tl"), lr = l.getBoundingClientRect(), tr = tab.getBoundingClientRect();
    const name = l.textContent.trim();
    if (lr.left < 0 || lr.right > innerWidth || lr.top < nr.top || lr.bottom > nr.bottom) bad.push(`${name} off screen/nav`);
    if (lr.left < tr.left - 0.5 || lr.right > tr.right + 0.5 || lr.top < tr.top - 0.5 || lr.bottom > tr.bottom + 0.5) bad.push(`${name} outside its tab`);
    if (l.scrollWidth > l.clientWidth + 1) bad.push(`${name} truncated`);
    const k = parseFloat(getComputedStyle(l).fontSize) / base[i];
    if (k > 1.3 + 0.01) bad.push(`${name} scaled ${k.toFixed(2)} > 1.3`);
    const ic = tab.querySelector("svg").getBoundingClientRect();
    if (Math.round(ic.width) !== 24 || Math.round(ic.height) !== 24) bad.push(`${name} icon ${ic.width}x${ic.height}`);
    return tr;
  });
  tabs.forEach((a, i) => { const b = tabs[i + 1]; if (b && a.right > b.left + 0.5) bad.push(`tabs ${i}/${i + 1} overlap`); });
  const body = parseFloat(getComputedStyle(bodyEl).fontSize) / body0;
  if (Math.abs(body - 2) > 0.01) bad.push(`body text at ${body.toFixed(2)}x, not 2x`);
  return bad;
});
for (const lang of ["id", "en"]) {
  await app(async (l) => { await (await import("./lib/i18n.js")).setLang(l); }, lang);
  for (const width of [360, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    for (const role of ["homeowner", "tukang"]) {
      await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
      await go("#/settings");
      await go("#/home");
      const bad = await navAt200();
      check(`200% text ${lang} ${width}px ${role}: nav labels on screen, capped at 130%, icons 24 px, body text 200%`, bad.length === 0, bad.join(" | "));
      await page.reload();
      await page.waitForSelector("nav#nav:not([hidden])");
    }
  }
}
await app(async () => { await (await import("./lib/i18n.js")).setLang("id"); (await import("./lib/store.js")).setRole("homeowner"); });

// Audit B1 (22 Nov 2026): on the Scope of Work screen the total in the sticky bar was covered
// by "Bayar deposit" at 390 px ("Rp2.62…"). The total must be fully readable: its whole text
// inside the viewport, not clipped, and not overlapped by the button. id + en, 360/390/412 px.
for (const lang of ["id", "en"]) {
  await app(async (l) => { await (await import("./lib/i18n.js")).setLang(l); }, lang);
  for (const width of [360, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    await go("#/booking/" + ids.order);
    const r = await page.evaluate(() => {
      const bar = document.querySelector("main > .bar");
      // K-09: before both approvals the bar holds the waiting status instead of the deposit button.
      const p = bar?.querySelector(".price"), b = bar?.querySelector(".btn, .gate-wait");
      if (!p || !b) return "no total or button/status in the bar";
      const pr = p.getBoundingClientRect(), br = b.getBoundingClientRect();
      const range = document.createRange(); range.selectNodeContents(p); const tr = range.getBoundingClientRect();
      const out = [];
      if (tr.left < 0 || tr.right > innerWidth || tr.right > pr.right + 0.5) out.push(`text ${Math.round(tr.left)}-${Math.round(tr.right)} outside its box/viewport`);
      if (p.scrollWidth > p.clientWidth + 1) out.push("clipped");
      if (!(tr.right <= br.left || br.right <= tr.left || tr.bottom <= br.top || br.bottom <= tr.top)) out.push("covered by the button");
      return out.join(", ");
    });
    check(`${lang} ${width}px scope: the total in the sticky bar is fully readable`, r === "", r);
  }
}
await app(async () => { await (await import("./lib/i18n.js")).setLang("id"); });
await page.setViewportSize({ width: 390, height: 800 });
await go("#/home");

// The doubled sizes sit on the shell elements too: start clean.
await page.reload();
// The docked nav shows on tab roots only (spec direction-c-implementation R17).
await page.evaluate(() => { location.hash = "#/home"; });
await page.waitForSelector("nav#nav:not([hidden])");

// ---- Summary-only posting walk: the 5 lines are enough to publish -------------
await app(async () => {
  const PO = await import("./lib/posting.js");
  PO.answer({ photo: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==", room: "bedroom", floor: 1, condition: "peeling", materials: { p05: "standard", p01: "unknown" } });
  PO.answer({ pay: "daily", date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
});
await go("#/post?step=review");
const sum = await page.evaluate(() => {
  const card = document.querySelector("[data-summary-card]");
  const lines = card ? [...card.querySelectorAll(":scope > ul.lines > li")].map((d) => d.textContent.replace(/\s+/g, " ").trim()) : [];
  const layer = card?.querySelector("details.layer");
  return { lines, closed: layer ? !layer.open : false, publish: Boolean(document.querySelector('[data-action="publish"]')) };
});
check("posting summary: 5 plain lines, detail closed, Publish reachable", sum.lines.length === 5 && sum.closed && sum.publish, JSON.stringify(sum));
for (const width of [360, 390, 412]) {
  await page.setViewportSize({ width, height: 800 });
  await go("#/settings");
  await go("#/post?step=review");
  const a = await audit();
  check(`${width}px #/post?step=review: no horizontal scroll, ${a.n} tappable >= 48x48`, a.hscroll <= 0 && a.n > 0 && a.small.length === 0, `${a.hscroll} ${a.small.slice(0, 4).join(" | ")}`);
  const c = await clearance();
  check(`${width}px #/post?step=review: last content clear of the sticky bar`, c <= 0, `${c}px under`);
}
await page.setViewportSize({ width: 390, height: 844 });
// Screenshots for the visual check (SHOTS=<dir>), default view and opened layers.
if (process.env.SHOTS) {
  for (const [name, h] of [["review", "#/post?step=review"], ["book", "#/book/t13?post=" + ids.post], ["order", "#/booking/" + ids.order], ["job", "#/posted/" + ids.post], ["orders", "#/orders"], ["room", "#/post?step=room"]]) {
    await go("#/settings");
    await go(h);
    await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: true });
    await page.evaluate(() => document.querySelectorAll("main details.layer").forEach((d) => { d.open = true; }));
    await page.screenshot({ path: `${process.env.SHOTS}/${name}-open.png`, fullPage: true });
  }
}

// ---- Role switch end to end, both directions, id + en, 390 px ----------------
const navBadges = () => page.evaluate(() => [...document.querySelectorAll("nav#nav .tab")].map((a) => a.getAttribute("aria-label")).join(" | "));
const switchRole = async () => {
  await go("#/account");
  await page.click('[data-open-sheet="role-sheet"]');
  await page.click('[data-confirm="switch-role"]');
  await page.waitForTimeout(60);
};
const roleNow = () => app(async () => (await import("./lib/store.js")).getRole());
for (const lang of ["id", "en"]) {
  await app(async (l) => { (await import("./lib/i18n.js")).setLang(l); }, lang);
  await app(async () => (await import("./lib/store.js")).setRole("homeowner"));
  await go("#/orders");
  const ownerOrders = await page.innerHTML("main");
  const ownerBadges = await navBadges();
  check(`${lang}: homeowner Pesanan lists the job and the order, badges set`, ownerOrders.includes(ids.post) && ownerOrders.includes(ids.order) && /\d/.test(ownerBadges), ownerBadges);
  await go("#/home");
  const ownerDraft = (await page.innerHTML("main")).includes("draft-card");
  // homeowner -> tukang
  await switchRole();
  check(`${lang}: switched to tukang through Akun`, (await roleNow()) === "tukang");
  const tBadges = await navBadges();
  check(`${lang}: tukang nav has no badge from the homeowner`, !/\d/.test(tBadges), tBadges);
  await go("#/orders");
  let m = await page.innerHTML("main");
  check(`${lang}: tukang Pesanan shows none of the homeowner's jobs or orders`, !m.includes(ids.post) && !m.includes(ids.order));
  await go("#/chat");
  m = await page.innerHTML("main");
  check(`${lang}: tukang Chat shows none of the homeowner's threads`, !m.includes(ids.order));
  await go("#/home");
  m = await page.innerHTML("main");
  check(`${lang}: tukang Home has no homeowner draft`, !m.includes("draft-card"));
  // K-13: Permintaan is the top of Beranda (the page read just above).
  check(`${lang}: Beranda's Permintaan never lists the account's own post`, !m.includes(ids.post));
  // tukang acts: Libur on and off again would be neutral; switch Libur on to test status isolation.
  await go("#/home");
  await page.click("#off-switch");
  await page.waitForTimeout(60);
  const off = await app(async () => (await import("./lib/availability.js")).offIds());
  check(`${lang}: tukang Libur set in the tukang role`, off.length === 1);
  // tukang -> homeowner
  await switchRole();
  check(`${lang}: switched back to homeowner`, (await roleNow()) === "homeowner");
  await go("#/orders");
  m = await page.innerHTML("main");
  check(`${lang}: homeowner items intact after the round trip`, m.includes(ids.post) && m.includes(ids.order) && (await navBadges()) === ownerBadges, await navBadges());
  const hOff = await app(async () => (await import("./lib/availability.js")).offIds());
  check(`${lang}: the tukang's Libur status never shows in the homeowner role`, hOff.length === 0);
  await go("#/home");
  check(`${lang}: homeowner draft still there`, (await page.innerHTML("main")).includes("draft-card") === ownerDraft);
  // tidy the tukang role for the next language
  await app(async () => {
    const S = await import("./lib/store.js");
    S.setRole("tukang");
    (await import("./lib/availability.js")).setOff((await import("./lib/profile.js")).getProfileTukangId(), false);
    S.setRole("homeowner");
  });
}

// ---- P9: leaderboard, stage escrow money view, earnings (spec leaderboard-escrow E2) ----
// A staged order waiting for stage 2 funding, one with stage 2 proof waiting, and a paid one.
await page.reload();
// The docked nav shows on tab roots only (spec direction-c-implementation R17).
await page.evaluate(() => { location.hash = "#/home"; });
await page.waitForSelector("nav#nav:not([hidden])");
const p9 = await app(async () => {
  const OR = await import("./lib/order.js");
  const SC = await import("./lib/scope.js");
  const CP = await import("./lib/completion.js");
  const S = await import("./lib/store.js");
  const { byId } = await import("./data/tukang.js");
  S.setRole("homeowner");
  const PH = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==";
  const mk = (t, k, stop) => {
    const id = OR.bookOrder({ tukang: byId(t), days: 4, now: Date.now() - 100000 + k }).id;
    OR.approveTukangNow(id);
    OR.approveOwnerNow(id, Object.fromEntries(SC.quizFor(OR.getOrder(id).scope).map((q) => [q.id, q.correct])));
    OR.payDepositNow(id);
    OR.fundStageNow(id, 1); // Stage-1 top-up (Keputusan Final §2.10)
    OR.startWorkNow(id, [PH]);
    OR.submitStageProofNow(id, 1, [PH]);
    OR.confirmStageNow(id, 1);
    if (stop === "fund") return id;
    for (let n = 2; n < OR.getOrder(id).stages.length; n++) { OR.fundStageNow(id, n); OR.startStageNow(id, n); OR.submitStageProofNow(id, n, [PH]); if (stop === "proof") return id; OR.confirmStageNow(id, n); }
    const N = OR.getOrder(id).stages.length;
    OR.fundStageNow(id, N); OR.startStageNow(id, N);
    const o = OR.getOrder(id);
    OR.submitCompletionNow(id, { after: o.work.before.map((b) => ({ beforeId: b.id, src: PH, sameAngle: true })), checks: CP.checklistOf(o), note: "Selesai" });
    OR.confirmCompletionNow(id, CP.checklistOf(o));
    return id;
  };
  return { fund: mk("t13", 1, "fund"), proof: mk("t22", 2, "proof"), paid: mk("t14", 3, "paid") };
});
// P12 residuals: a materials request waiting (K-6), a failed stage payout (F-18),
// a disputed stage with the mediator card (§3.13), the Tier 2 booking (EL-01).
const p12 = await app(async () => {
  const OR = await import("./lib/order.js");
  const SC = await import("./lib/scope.js");
  const PO = await import("./pages/power-out.js");
  const { byId } = await import("./data/tukang.js");
  const PH = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==";
  const mk = (t, k) => {
    const id = OR.bookOrder({ tukang: byId(t), days: 4, now: Date.now() - 200000 + k }).id;
    OR.approveTukangNow(id);
    OR.approveOwnerNow(id, Object.fromEntries(SC.quizFor(OR.getOrder(id).scope).map((q) => [q.id, q.correct])));
    OR.payDepositNow(id);
    OR.fundStageNow(id, 1);
    return id;
  };
  const mat = mk("t16", 1);
  OR.submitMaterialsNow(mat, { kind: "list", items: ["Cat tembok 5 kg", "Kuas 3 inci"], amount: 350000 });
  const pf = mk("t20", 2);
  OR.startWorkNow(pf, [PH]); OR.submitStageProofNow(pf, 1, [PH]);
  OR.simulatePayoutFailureNow(pf, true); OR.confirmStageNow(pf, 1);
  const md = mk("t21", 3);
  OR.startWorkNow(md, [PH]); OR.submitStageProofNow(md, 1, [PH]);
  OR.raiseDisputeNow(md, { by: "owner", reason: "quality", photos: [PH] });
  PO.setAnswer("inside");
  return { mat, pf, md };
});
const P12_OWNER = ["#/booking/" + p12.mat, "#/booking/" + p12.pf, "#/escrow/" + p12.pf, "#/complete/" + p12.md, "#/escrow/" + p12.md, "#/chat/" + p12.mat,
  "#/power-out", "#/book/t23?job=power_out"];
const P9_OWNER = [...P12_OWNER, "#/home", "#/leaderboard", "#/leaderboard?city=kab_bandung&skill=painting", "#/escrow/" + p9.fund, "#/escrow/" + p9.proof, "#/escrow/" + p9.paid,
  "#/booking/" + p9.fund, "#/complete/" + p9.fund, "#/complete/" + p9.proof, "#/account", "#/account/history", "#/account/ratings", "#/account/reputation", "#/account/security",
  // Flow simplification (P11): the booking and chat screens in id + en x the eight appearance states x 360 / 390 / 412.
  "#/book/t13?post=" + ids.post, "#/book/t13?post=" + ids.post + "&step=offer", "#/booking/" + ids.order, "#/chat/" + ids.order, "#/chat", "#/escrow/" + ids.order];
const P9_TUKANG = ["#/home", "#/orders", "#/earnings", "#/earnings?m=-1", "#/leaderboard", "#/account", "#/account/work", "#/account/history"];
const style = () => page.evaluate(() => {
  const bad = [];
  // Native <option> rows are drawn by the system picker, not by the app's CSS.
  for (const el of document.querySelectorAll("main *:not(option)")) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el);
    if (s.display === "none" || el.closest("[hidden]")) continue;
    if (parseFloat(s.fontSize) < 12 || Number(s.fontWeight) < 500 || Number(s.opacity) < 1) bad.push(`${el.tagName}.${el.className} ${s.fontSize}/${s.fontWeight}`);
  }
  // Not filled: the pre-C tonal / outline / danger variants and Direction C's quiet button.
  const filled = [...document.querySelectorAll("main .btn")].filter((b) => !b.closest(".sheet-wrap") && !/(tonal|outline|danger|quiet)/.test(b.className)).length;
  return { bad, filled };
});
// The eight appearance states (owner decision 4.4; palette brief 22 Nov 2026): Biru / Hijau / Gelap / Kostum Halloween x Kontras tinggi.
const STATES = [["biru", false], ["biru", true], ["hijau", false], ["hijau", true], ["gelap", false], ["gelap", true], ["halloween", false], ["halloween", true]];
const stName = ([a, hc]) => a + (hc ? "+hc" : "");
const setLook = (a, hc, l) => app(async ([a, hc, l]) => {
  const T = await import("./lib/theme.js");
  T.setAppearance(a); T.setContrast(hc);
  (await import("./lib/i18n.js")).setLang(l);
}, [a, hc, l]);
for (const lang of ["id", "en"]) {
  for (const st of STATES) {
    const mode = stName(st);
    await setLook(st[0], st[1], lang);
    for (const width of [360, 390, 412]) {
      await page.setViewportSize({ width, height: 800 });
      for (const role of ["homeowner", "tukang"]) {
        await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
        for (const h of role === "homeowner" ? P9_OWNER : P9_TUKANG) {
          await go(h);
          const tag = `P9 ${lang} ${mode} ${width}px ${role} ${h}`;
          const a = await audit();
          check(`${tag}: no horizontal scroll`, a.hscroll <= 0, `${a.hscroll}px`);
          check(`${tag}: ${a.n} tappable, all >= 48x48`, a.n > 0 && a.small.length === 0, a.small.slice(0, 6).join(" | "));
          const c = await clearance();
          check(`${tag}: clear of the nav`, c <= 0, `${c}px under`);
          const st = await style();
          check(`${tag}: text >= 12px / 500 / opaque, at most one filled button`, st.bad.length === 0 && st.filled <= 1, st.bad.slice(0, 4).join(" | ") + ` filled ${st.filled}`);
          if (width === 390) await page.screenshot({ path: `${process.env.SHOTS || "/projects/sandbox/shots"}/${lang}-${mode}-${role}-${h.replace(/[#/?=&]+/g, "_")}.png`, fullPage: true });
        }
      }
      await app(async () => (await import("./lib/store.js")).setRole("homeowner"));
    }
  }
}
await setLook("biru", false, "id");
// Akun entry rows (the leaderboard stays in Akun, decision 4.3): one tap opens the leaderboard (both roles); tukang Pesanan empty state.
for (const role of ["homeowner", "tukang"]) {
  await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
  await page.setViewportSize({ width: 360, height: 800 });
  await go("#/account");
  // The worker row carries data-lb-entry; the owner row is the plain Akun row to #/leaderboard.
  const card = await page.$('[data-lb-entry], main a[href^="#/leaderboard"]');
  const box = card ? await card.boundingBox() : null;
  check(`P9 Akun ${role}: leaderboard row present, >= 48 px tall, inside 360 px`, Boolean(box) && box.height >= 48 && box.x >= 0 && box.x + box.width <= 360, JSON.stringify(box));
  if (card) {
    await card.click();
    await page.waitForTimeout(80);
    check(`P9 Akun ${role}: the row opens the leaderboard`, (await page.evaluate(() => location.hash)).startsWith("#/leaderboard") && Boolean(await page.$(".lb-podium")));
  }
}
// Tukang Akun: the earnings row shows the Earnings total and opens it.
await page.setViewportSize({ width: 360, height: 800 });
await go("#/account");
const ec = await page.$("[data-earn-entry]");
const ebox = ec ? await ec.boundingBox() : null;
const eAmount = ec ? await ec.getAttribute("data-earn-entry") : null;
check("P9 Akun tukang: earnings row present, >= 48 px tall, inside 360 px", Boolean(ebox) && ebox.height >= 48 && ebox.x >= 0 && ebox.x + ebox.width <= 360, JSON.stringify(ebox));
if (ec) {
  await ec.click();
  await page.waitForTimeout(80);
  const hero = await page.evaluate(() => document.querySelector("[data-earn-total]")?.dataset.earnTotal);
  check("P9 Akun tukang: the earnings row opens #/earnings with the same total", (await page.evaluate(() => location.hash)) === "#/earnings" && hero === eAmount, `${hero} vs ${eAmount}`);
}
await go("#/orders");
const emptyTk = await page.evaluate(() => { const e = document.querySelector("[data-empty]"); return e ? { who: e.dataset.empty, href: e.querySelector("a.btn")?.getAttribute("href") } : null; });
check("P9 tukang Pesanan: tukang empty state with the link to the tukang home", !emptyTk || (emptyTk.who === "tukang" && emptyTk.href === "#/home"), JSON.stringify(emptyTk));
await app(async () => (await import("./lib/store.js")).setRole("homeowner"));
// Escrow screens: the SIMULASI label, the four money lines, cash only behind a disclosure.
await go("#/escrow/" + p9.fund);
const es = await page.evaluate(() => ({
  label: document.querySelector("main").textContent.includes("SIMULASI — bukan escrow bank sungguhan"),
  lines: ["held", "released", "remaining", "retention"].every((k) => document.querySelector(`[data-m="${k}"]`)),
  // Cash is never shown open by default (the Rincian uang screen may omit it: brief §4.3).
  cashClosed: !document.querySelector("details.cash")?.open,
  fund: Boolean(document.querySelector('[data-action="fund"]')),
}));
check("P9 escrow: SIMULASI label, held / released / remaining / retention lines, cash closed by default, fund button for stage 2", es.label && es.lines && es.cashClosed && es.fund, JSON.stringify(es));
await page.click('[data-action="fund"]');
await page.waitForTimeout(80);
check("P9 escrow: funding stage 2 from the screen moves one ledger row", await app(async (id) => (await import("./lib/order.js")).getOrder(id).escrow.ledger.some((m) => m.key === id + ":stage:2:fund"), p9.fund));
// Earnings: 7 columns >= 48 px at 360, a penalty tile opens its sheet with the deduction.
await app(async () => (await import("./lib/store.js")).setRole("tukang"));
await page.setViewportSize({ width: 360, height: 800 });
await go("#/earnings");
const cols = await page.evaluate(() => [...document.querySelectorAll(".cal .d-cell, .cal .d.none")].map((e) => Math.round(e.getBoundingClientRect().width)));
check("P9 earnings at 360px: every day column >= 48 px wide", cols.length >= 28 && Math.min(...cols) >= 48, String(Math.min(...cols)));
const pen = await page.$('[data-day-type="penalty"]');
check("P9 earnings: a penalty day exists in the sample month", Boolean(pen));
if (pen) {
  await pen.click();
  await page.waitForTimeout(60);
  const sh = await page.evaluate(() => { const w = [...document.querySelectorAll(".sheet-wrap")].find((x) => !x.hidden); return w ? { ded: Boolean(w.querySelector('.ded, [data-deduction="penalty"]')), text: w.textContent } : null; });
  check("P9 earnings: the day sheet opens with the penalty as a deduction, no platform line", sh && sh.ded && !/platform/i.test(sh.text), JSON.stringify(sh));
  await page.keyboard.press("Escape");
}
const types = await page.evaluate(() => [...document.querySelectorAll(".cal .d")].filter((d) => !d.classList.contains("pad")).map((d) => ({ red: getComputedStyle(d).backgroundColor === "rgb(254, 226, 226)", type: d.dataset.dayType || (d.classList.contains("none") ? "none" : "?") })));
check("P9 earnings: red tiles are exactly the penalty days", types.filter((x) => x.red).length > 0 && types.every((x) => x.red === (x.type === "penalty")), JSON.stringify(types.filter((x) => x.red)));
// 200% text on the new screens.
await page.setViewportSize({ width: 390, height: 800 });
for (const [role, h] of [["tukang", "#/earnings"], ["homeowner", "#/leaderboard"], ["homeowner", "#/escrow/" + p9.proof], ["homeowner", "#/complete/" + p9.proof]]) {
  await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
  await go(h);
  const clipped = await bigText();
  check(`P9 200% text ${h}: no clipped text`, clipped.length === 0, clipped.slice(0, 5).join(" | "));
  await page.reload();
  // Pushed screens have no nav (R17): wait for the rendered page instead.
  await page.waitForFunction(() => !document.querySelector("main .loading") && document.querySelector("main").children.length > 0);
}
await app(async () => (await import("./lib/store.js")).setRole("homeowner"));

// ---- Demo actions go through the demo panel (spec direction-c-implementation R18, decision 4.3) ----
// A new order waiting for the tukang: no approve control on the page; DEMO (header) opens the
// panel; its SIMULASI approval moves the order with the same lib/order transition.
await page.setViewportSize({ width: 390, height: 844 });
const dOrder = await app(async () => (await import("./lib/order.js")).bookOrder({ tukang: (await import("./data/tukang.js")).byId("t16"), now: Date.now() - 300000 }).id);
await go("#/booking/" + dOrder);
check("demo panel: no approve-tukang control on the order page itself", !(await page.$('main [data-demo="approve-tukang"]')));
await page.click('header#top [data-action="demo"]');
await page.waitForSelector('#demo:not([hidden]) [data-demo="approve-tukang"]');
await page.click('#demo [data-demo="approve-tukang"]');
const approved = await page.waitForFunction(async (id) => Boolean((await import("./lib/order.js")).getOrder(id)?.approvals?.tukang), dOrder, { timeout: 3000 }).then(() => true, () => false);
check("demo panel: SIMULASI approve-tukang from the panel approves the order", approved, await app(async (id) => JSON.stringify((await import("./lib/order.js")).getOrder(id)?.approvals), dOrder));
await page.keyboard.press("Escape");
await page.reload();
await page.evaluate(() => { location.hash = "#/home"; });
await page.waitForSelector("nav#nav:not([hidden])");

// ---- Design audit (spec .kiro/specs/design-audit/) -----------------------------
await page.reload();
// The docked nav shows on tab roots only (spec direction-c-implementation R17).
await page.evaluate(() => { location.hash = "#/home"; });
await page.waitForSelector("nav#nav:not([hidden])");
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; };
const TOK = await app(async () => (await import("./lib/tokens.js")).TOKENS);
// R4: the Akun index height at 390 x 844, both roles, id + en; Pengaturan in the first viewport.
await page.setViewportSize({ width: 390, height: 844 });
for (const lang of ["id", "en"]) {
  await setLook("biru", false, lang);
  for (const role of ["homeowner", "tukang"]) {
    await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
    await go("#/home");
    await go("#/account");
    const m = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("[data-index] [data-row]")].map((r) => r.dataset.row);
      const set = document.querySelector('[data-row="settings"]').getBoundingClientRect();
      // Akun is a pushed screen without the nav (R17): the limit is the viewport bottom then.
      const nav = document.querySelector("nav#nav");
      return { h: document.documentElement.scrollHeight, rows, settingsBottom: Math.round(set.bottom), navTop: Math.round(nav.hidden ? innerHeight : nav.getBoundingClientRect().top) };
    });
    console.log(`INFO design-audit Akun ${lang} ${role}: ${m.h}px tall (before: homeowner 2656, tukang 3670); Pengaturan bottom ${m.settingsBottom} / nav top ${m.navTop}`);
    // Design §10.6 (account.html order): the side switch, then Pengaturan, ..., Keluar last.
    const order = role === "tukang" ? ["switch", "settings", "earnings", "work", "strikes", "history", "leaderboard", "security", "about", "logout"]
      : ["switch", "settings", "history", "ratings", "leaderboard", "protection", "security", "about", "logout"];
    check(`design-audit Akun ${lang} ${role}: index rows in design §10.6 order, Pengaturan right after the switch, Keluar last`, JSON.stringify(m.rows) === JSON.stringify(order), m.rows.join(","));
    check(`design-audit Akun ${lang} ${role}: <= 1320 px at 390 x 844, Pengaturan visible in the first viewport`, m.h <= 1320 && m.settingsBottom <= m.navTop, JSON.stringify(m));
  }
}
await app(async () => (await import("./lib/store.js")).setRole("homeowner"));
// R5: the eight appearance states x widths x languages; page, surfaces, tile icon, nav indicator and
// primary button follow the tokens of the state (lib/tokens.js TOKENS[appearance][base|hc]).
const looks = {};
for (const st0 of STATES) for (const lang of ["id", "en"]) {
  const [p, hc] = st0, mode = hc ? "hc" : "base";
  await setLook(p, hc, lang);
  for (const width of [360, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    for (const role of ["homeowner", "tukang"]) {
      await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
      for (const h of role === "homeowner" ? ["#/home", "#/account", "#/account/ratings", "#/settings", "#/search"] : ["#/home", "#/account", "#/account/work", "#/earnings"]) {
        await go(h);
        const tag = `design-audit ${p} ${mode} ${lang} ${width}px ${role} ${h}`;
        const a = await audit();
        const st = await style();
        // One visible DEMO marker (the header DEMO button's pill, .demo).
        const demo = await page.evaluate(() => [...document.querySelectorAll(".demo")].filter((e) => e.getBoundingClientRect().width > 0 && !e.closest("[hidden]")).length);
        check(`${tag}: no horizontal scroll, tappable >= 48, text >= 12/500, <= 1 filled button, 1 DEMO badge`,
          a.hscroll <= 0 && a.small.length === 0 && st.bad.length === 0 && st.filled <= 1 && demo === 1, `${a.hscroll} ${a.small.slice(0, 3).join(" | ")} ${st.bad.slice(0, 3).join(" | ")} filled ${st.filled} demo ${demo}`);
        if (h === "#/home" && role === "homeowner") {
          const c = await page.evaluate(() => ({
            bg: getComputedStyle(document.body).backgroundColor,
            surface: getComputedStyle(document.querySelector(".tr-list a")).backgroundColor,
            tile: getComputedStyle(document.querySelector(".tr-list .cat-ic > :first-child")).fill,
            tile2: getComputedStyle(document.querySelector(".tr-list .cat-ic > :last-child")).fill,
            ind: getComputedStyle(document.querySelector('nav#nav .tab[aria-current="page"]')).backgroundColor,
            label: getComputedStyle(document.querySelector('nav#nav .tab[aria-current="page"]')).color,
            btn: getComputedStyle(document.querySelector("main [data-posting]")).backgroundColor,
          }));
          const T0 = TOK[p][mode];
          // Kostum Halloween draws its own trade shapes (--hw-*), so the tile icon check is for Biru / Hijau / Gelap.
          check(`${tag}: page, surfaces, tile icon, nav indicator and primary button use the ${stName(st0)} tokens`,
            c.bg === rgb(T0.bg) && c.surface === rgb(T0.sheet) && (p === "halloween" || (c.tile === rgb(T0.ic1) && c.tile2 === rgb(T0.ic2)))
            && c.ind === rgb(T0.brand) && c.label === rgb(T0.onBrand) && c.btn === rgb(T0.brand), JSON.stringify(c));
          looks[stName(st0)] = JSON.stringify(c);
          if (width === 390 && lang === "id") await page.screenshot({ path: `${process.env.SHOTS || "/projects/sandbox/shots"}/audit-${stName(st0)}-home.png`, fullPage: true });
        }
        if (width === 390 && h === "#/account") {
          const ht = await page.evaluate(() => document.documentElement.scrollHeight);
          check(`${tag}: Akun index <= 1320 px tall`, ht <= 1320, `${ht}px`);
        }
        if (width === 390 && lang === "id" && h === "#/account") await page.screenshot({ path: `${process.env.SHOTS || "/projects/sandbox/shots"}/audit-${stName(st0)}-${role}-account.png`, fullPage: true });
      }
    }
  }
}
check("design-audit: the eight appearance states give eight different looks on Rumah", new Set(STATES.map((x) => looks[stName(x)])).size === 8, Object.keys(looks).join(","));
await app(async () => (await import("./lib/store.js")).setRole("homeowner"));
// R6 (brief §2, design §16.2): residents live only on the drawn house. On every route under
// Kostum Halloween: residents only inside .house, none in the header, none on a route where the
// house is not drawn, none over text / buttons / prices / faces / warnings, none at the top edge.
// Biru, Hijau and Gelap: nothing seasonal.
const hwAudit = () => page.evaluate(() => {
  window.scrollTo(0, 0);
  const out = { bad: [], n: 0 };
  const visRect = (el) => {
    let r = el.getBoundingClientRect();
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(hidden|clip)/.test(s.overflow + s.overflowX + s.overflowY)) {
        const q = p.getBoundingClientRect();
        box = { l: Math.max(box.l, q.left), t: Math.max(box.t, q.top), r: Math.min(box.r, q.right), b: Math.min(box.b, q.bottom) };
      }
    }
    return box.r - box.l > 1 && box.b - box.t > 1 ? box : null;
  };
  const hit = (a, b) => a.l < b.right - 1 && a.r > b.left + 1 && a.t < b.bottom - 1 && a.b > b.top + 1;
  const guarded = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    if (!n.textContent.trim() || n.parentElement.closest(".hw, .sr-only, [hidden], nav#nav, .sheet-wrap, script, style")) continue;
    // Invisible text (the house's measuring probe) cannot be covered.
    if (getComputedStyle(n.parentElement).visibility === "hidden") continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) guarded.push({ r, el: n.parentElement, what: `text "${n.textContent.trim().slice(0, 20)}"` });
  }
  for (const el of document.querySelectorAll("main a[href], main button, main input, main select, main .price, main .warn, main .warn-line, main .warn-card, main .chat-warn, main img, main .avatar")) {
    if (el.closest(".sheet-wrap, [hidden]")) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.height) guarded.push({ r, el, what: el.tagName.toLowerCase() + "." + el.className });
  }
  for (const el of document.querySelectorAll(".hw")) {
    if (getComputedStyle(el).display === "none" || el.closest("[hidden], .sheet-wrap")) continue;
    const box = visRect(el);
    if (!box) continue;
    // A character that sits inside a link (the brand pumpkin) is part of it, not over it.
    const own = el.closest("a, button");
    out.n++;
    // A character drawn wholly inside a fixed bar (the chat composer lip) sits on the bar's own opaque
    // surface; content scrolling behind the bar is not under the character.
    const bar = el.closest(".sticky-cta, .bar");
    const br = bar && bar.getBoundingClientRect();
    const onBar = br && box.l >= br.left && box.r <= br.right && box.t >= br.top && box.b <= br.bottom;
    const g = guarded.find(({ r, el: x }) => hit(box, r) && !(own && own.contains(x)) && !(onBar && !bar.contains(x)));
    if (g) out.bad.push(`${el.getAttribute("class")} over ${g.what}`);
    if (box.t + window.scrollY < 1) out.bad.push(`${el.getAttribute("class")} touches the top edge`);
    if (el.closest("header#top")) out.bad.push(`${el.getAttribute("class")} in the header`);
    else if (!el.closest(".house")) out.bad.push(`${el.getAttribute("class")} outside the house`);
  }
  out.houses = document.querySelectorAll("main .house").length;
  return out;
});
for (const hc of [false, true]) for (const lang of ["id", "en"]) {
  const mode = hc ? "contrast on" : "contrast off";
  await setLook("halloween", hc, lang);
  for (const width of [360, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    for (const role of ["homeowner", "tukang"]) {
      await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
      for (const h of role === "homeowner" ? [...ROUTES, ...P9_OWNER] : [...TUKANG_ROUTES, ...P9_TUKANG]) {
        await go(h);
        const r = await hwAudit();
        check(`design-audit Halloween ${mode} ${lang} ${width}px ${role} ${h}: ${r.n} residents (${r.houses} house), all inside the house, none in the header, none over text / buttons / prices / faces / warnings, none at the top edge`,
          r.bad.length === 0 && (r.houses > 0 || r.n === 0), r.bad.slice(0, 4).join(" | "));
      }
      if (role === "homeowner") {
        await go("#/home");
        const hh = await page.evaluate(() => ({ residents: document.querySelectorAll("main .house[data-house] .ch").length, ghost: Boolean(document.querySelector("main .house .ch-ghost")) }));
        check(`design-audit Halloween ${mode} ${lang} ${width}px: Rumah's house is haunted (residents + the attic ghost)`, hh.residents >= 1 && hh.ghost, JSON.stringify(hh));
        if (width === 390 && lang === "id") await page.screenshot({ path: `${process.env.SHOTS || "/projects/sandbox/shots"}/audit-halloween-${mode}-home.png`, fullPage: true });
      }
    }
  }
}
for (const mode of ["biru", "hijau", "gelap"]) {
  await setLook(mode, false, "id");
  await page.setViewportSize({ width: 390, height: 800 });
  for (const role of ["homeowner", "tukang"]) {
    await app(async (r) => (await import("./lib/store.js")).setRole(r), role);
    for (const h of role === "homeowner" ? [...ROUTES, ...P9_OWNER] : [...TUKANG_ROUTES, ...P9_TUKANG]) {
      await go(h);
      const r = await page.evaluate(() => ({
        hw: document.querySelectorAll(".hw, .hw-stage, .ch").length,
        icons: [...document.querySelectorAll("img")].filter((i) => (i.getAttribute("src") || "").includes("halloween")).length,
        shapes: /--hw-(ic|tile)-/.test(document.body.innerHTML),
      }));
      check(`design-audit Halloween off ${mode} ${role} ${h}: zero seasonal elements`, !r.hw && !r.icons && !r.shapes, JSON.stringify(r));
    }
  }
}
await setLook("halloween", false, "id");
await app(async () => (await import("./lib/store.js")).setRole("homeowner"));

check("zero console errors or warnings", consoleMsgs.length === 0, consoleMsgs.slice(0, 5).join(" | "));
await browser.close();
server.close();
console.log(fails ? `${fails} FAILED` : "ALL OK");
process.exit(fails ? 1 : 0);
