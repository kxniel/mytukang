// Self-check and screenshots for the Direction C mockups (design work only, not an app test).
// Run from the repo root: node mockup/directions/c-full/check.mjs [file.html ...]
// Needs Playwright; PW=<path to playwright/index.js> overrides the default path.
// For every mockup at 390 x 844 it checks:
//   - no horizontal overflow
//   - no visible text under 12 px or under weight 500
//   - exactly one visible DEMO marker
//   - every link/button at least 48 x 48 (house pins included)
//   - text contrast >= 4.5:1 against the nearest opaque background (body and meta)
//   - no Halloween character (.ch) overlapping a link, button, price or warning
// and writes shots-c/<name>-fold.png (390 x 844) and shots-c/<name>-full.png (full page).
const PW = process.env.PW || "/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright/index.js";
const { chromium } = (await import(PW)).default;
const { createServer } = await import("node:http");
const { readFile, readdir } = await import("node:fs/promises");
const { extname, join, normalize } = await import("node:path");
const ROOT = new URL("../../../", import.meta.url).pathname;
const DIR = "mockup/directions/c-full/";
const SHOTS = join(ROOT, "mockup/directions/shots-c/");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const files = process.argv.slice(2).length ? process.argv.slice(2) : (await readdir(join(ROOT, DIR))).filter((f) => f.endsWith(".html")).sort();
const exe = process.env.CHROME || "/inner_container/opt/playwright/chromium-1232/chrome-linux64/chrome";
const browser = await chromium.launch((await import("node:fs")).existsSync(exe) ? { executablePath: exe, args: ["--disable-crash-reporter", "--disable-crashpad", "--no-zygote", "--disable-gpu"] } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
let failed = 0;
const report = [];
for (const f of files) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => errors.push("request failed " + r.url()));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("favicon.ico") && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(BASE + DIR + f, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => {
    const out = { issues: [] };
    const de = document.documentElement;
    out.height = Math.round(de.scrollHeight);
    if (de.scrollWidth > 390) out.issues.push(`horizontal overflow ${de.scrollWidth}px`);
    const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = ({ r, g, b }) => { const ch = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); const c = parse(s.backgroundColor); if (c && c.a > 0.9) return c; if (s.backgroundImage !== "none") return null; } return parse(getComputedStyle(document.body).backgroundColor); };
    const visible = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0; };
    let minRatio = 99, minAt = "";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (walker.nextNode()) {
      const n = walker.currentNode; if (!n.textContent.trim()) continue;
      const el = n.parentElement; if (seen.has(el) || !visible(el)) continue; seen.add(el);
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize), w = +s.fontWeight;
      if (size < 12) out.issues.push(`text ${size}px: "${n.textContent.trim().slice(0, 30)}"`);
      if (w < 500) out.issues.push(`weight ${w}: "${n.textContent.trim().slice(0, 30)}"`);
      const fg = parse(s.color), bg = bgOf(el);
      if (fg && bg) { const k = ratio(fg, bg); if (k < minRatio) { minRatio = k; minAt = n.textContent.trim().slice(0, 30); } if (k < 4.5) out.issues.push(`contrast ${k.toFixed(2)}: "${n.textContent.trim().slice(0, 30)}"`); }
    }
    out.minContrast = `${minRatio.toFixed(2)} ("${minAt}")`;
    const demos = [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && e.textContent.trim() === "DEMO" && visible(e));
    if (demos.length !== 1) out.issues.push(`DEMO markers: ${demos.length}`);
    const taps = [...document.querySelectorAll("a[href], button, input, [role=button]")].filter(visible);
    taps.forEach((t) => { const b = t.getBoundingClientRect(); if (t.tagName === "INPUT") return; if (b.width < 47.5 || b.height < 47.5) out.issues.push(`target ${Math.round(b.width)}x${Math.round(b.height)}: "${(t.getAttribute("aria-label") || t.textContent).trim().slice(0, 30)}"`); });
    const guarded = [...document.querySelectorAll("a[href], button, .price, .note.warn, .note.bad, .tag.bad, .btn")].filter(visible);
    [...document.querySelectorAll(".ch")].filter(visible).forEach((c) => { const a = c.getBoundingClientRect(); guarded.forEach((g) => { const b = g.getBoundingClientRect(); if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) out.issues.push(`character ${c.getAttribute("src").split("/").pop()} overlaps "${(g.getAttribute("aria-label") || g.textContent).trim().slice(0, 24)}"`); }); });
    return out;
  });
  if (errors.length) r.issues.push(...errors.map((e) => "console: " + e));
  const name = f.replace(/\.html$/, "");
  await page.screenshot({ path: SHOTS + name + "-fold.png" });
  if (r.height > 844) { await page.setViewportSize({ width: 390, height: r.height }); await page.screenshot({ path: SHOTS + name + "-full.png" }); }
  report.push(`${r.issues.length ? "FAIL" : "ok  "} ${f.padEnd(28)} h=${String(r.height).padEnd(5)} min contrast ${r.minContrast}`);
  r.issues.forEach((i) => report.push("     - " + i));
  if (r.issues.length) failed++;
  await page.close();
}
await browser.close();
server.close();
console.log(report.join("\n"));
console.log(failed ? `\n${failed} file(s) with issues` : `\nall ${files.length} files pass`);
process.exit(failed ? 1 : 0);
