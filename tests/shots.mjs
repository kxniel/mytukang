// Screenshots of app routes for review (spec direction-c-implementation P6.2).
// Run: PW=<path to the playwright package> node tests/shots.mjs [out-dir] [name=role:hash ...]
// Without route arguments it shoots the default list below. Each route is shot at
// 390px, id, in Biru and Kostum Halloween (SHOT_LOOKS=biru,hijau,gelap,halloween for others),
// full page, logged in with the drawn demo number (both sides active).
// Files: <out>/<name>-<role>-<appearance>.png.
const PW = process.env.PW || "/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright/index.js";
const { createServer } = await import("node:http");
const { readFile, mkdir } = await import("node:fs/promises");
const { extname, join, normalize, resolve } = await import("node:path");
const ROOT = new URL("..", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const path0 = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const path = path0 === "/" ? "/index.html" : path0;
  try { const body = await readFile(join(ROOT, path)); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const pw = await import(PW);
const chromium = pw.chromium || pw.default.chromium;
const browser = await chromium.launch();

const args = process.argv.slice(2);
const OUT = resolve(ROOT, args[0] && !/^[\w-]+=/.test(args[0]) ? args.shift() : "docs/shots-c-app");
await mkdir(OUT, { recursive: true });
const DEFAULT = ["home=homeowner:#/home", "search=homeowner:#/search?trade=painting", "worker=homeowner:#/worker/t13"];
// name=role:hash[@selector]: role "out" = logged out, "fresh" = a new number with no side yet;
// @selector = click it before the shot (open a sheet or the demo panel).
const LIST = (args.length ? args : DEFAULT).map((a) => { const j = a.indexOf("="); const name = a.slice(0, j), rest = a.slice(j + 1); const i = rest.indexOf(":"); const [hash, click] = rest.slice(i + 1).split("@"); return { name, role: rest.slice(0, i), hash, click }; });

const now = Date.now();
const session = JSON.stringify({ phone: "+6281200001234", createdAt: now, expiresAt: now + 365 * 864e5 });
const accounts = JSON.stringify({ "+6281200001234": { phone: "+6281200001234", createdAt: now, reputation: { tukang: { rating: 4.6, reviewCount: 14 } }, schema: 2,
  sides: { homeowner: { active: true, since: now }, tukang: { active: true, since: now, profileId: "t03", status: "complete" } } } });
const errors = [];
for (const { name, role, hash, click } of LIST) {
  for (const appearance of (process.env.SHOT_LOOKS || "biru,halloween").split(",")) {
    const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(([s, r, a, ap, seed]) => {
      if (sessionStorage.getItem("shots:seeded")) return;
      sessionStorage.setItem("shots:seeded", "1");
      localStorage.setItem("mytukang:appearance", JSON.stringify(ap));
      if (r === "fresh") {
        const t = Date.now();
        localStorage.setItem("mytukang:session", JSON.stringify({ phone: "+6281299990000", createdAt: t, expiresAt: t + 864e5 }));
        localStorage.setItem("mytukang:accounts", JSON.stringify({ "+6281299990000": { phone: "+6281299990000", createdAt: t, schema: 2, sides: { homeowner: { active: false, since: null }, tukang: { active: false, since: null, profileId: null, status: null } } } }));
      } else if (r !== "out") { localStorage.setItem("mytukang:session", s); localStorage.setItem("mytukang:role", JSON.stringify(r)); localStorage.setItem("mytukang:accounts", a); }
      for (const [k, v] of Object.entries(seed || {})) localStorage.setItem(k, v);
    }, [session, role, accounts, appearance, globalThis.SHOT_SEED || null]);
    const page = await ctx.newPage();
    page.on("console", (m) => m.type() === "error" && errors.push(`${name} ${appearance}: ${m.text()}`));
    page.on("pageerror", (e) => errors.push(`${name} ${appearance}: ${e}`));
    await page.goto(BASE + hash, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    if (click) { await page.click(click); await page.waitForTimeout(300); }
    const file = join(OUT, `${name}-${role}-${appearance}.png`);
    // A viewport as tall as the page, so sticky bars sit at the end as on a phone after scrolling.
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: 390, height: Math.max(844, h) });
    await page.waitForTimeout(100);
    await page.screenshot({ path: file, fullPage: true });
    console.log("shot", file.slice(ROOT.length));
    await ctx.close();
  }
}
await browser.close();
server.close();
if (errors.length) { console.log(errors.join("\n")); process.exit(1); }
