// Per-route JS size (spec direction-c-implementation R1.1, R22.6; method of P11
// flow-simplification R6): headless Chromium, a fresh context per route, service
// worker blocked, and the number is the on-disk size of every .js file the page
// requested. Not part of `node --test`.
// Run: PW=<path to the playwright package> node tests/route-sizes.mjs [--json]
const PW = process.env.PW || "/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright/index.js";
const { createServer } = await import("node:http");
const { readFile, stat } = await import("node:fs/promises");
const { extname, join, normalize } = await import("node:path");
const ROOT = new URL("..", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const pw = await import(PW);
const chromium = pw.chromium || pw.default.chromium;
const browser = await chromium.launch();

// A logged-in session, written the way lib/auth.js writes it.
const now = Date.now();
const session = JSON.stringify({ phone: "+6281200001234", createdAt: now, expiresAt: now + 365 * 864e5 });
const accounts = JSON.stringify({ "+6281200001234": { phone: "+6281200001234", createdAt: now, reputation: { homeowner: { rating: 4.8, reviewCount: 6 }, tukang: { rating: 4.6, reviewCount: 14 } }, schema: 2,
  sides: { homeowner: { active: true, since: now }, tukang: { active: true, since: now, profileId: "t03", status: "complete" } } } });
const ROUTES = [
  ["login", null, "#/home"],
  ["home", "homeowner", "#/home"],
  ["search", "homeowner", "#/search"],
  ["post", "homeowner", "#/post"],
  ["orders", "homeowner", "#/orders"],
  ["chat", "homeowner", "#/chat"],
  ["account", "homeowner", "#/account"],
  ["worker", "homeowner", "#/worker/t13"],
  ["home (tukang)", "tukang", "#/home"],
  ["requests (tukang)", "tukang", "#/requests"],
  ["earnings (tukang)", "tukang", "#/earnings"],
];
const rows = [];
for (const [name, role, hash] of ROUTES) {
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } });
  // The demo account has both sides active, so no side choice is shown (spec R10).
  if (role) await ctx.addInitScript(([s, r, a]) => { localStorage.setItem("mytukang:session", s); localStorage.setItem("mytukang:role", JSON.stringify(r)); localStorage.setItem("mytukang:accounts", a); }, [session, role, accounts]);
  const page = await ctx.newPage();
  const js = new Set();
  page.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.endsWith(".js")) js.add(u.pathname); });
  await page.goto(BASE + hash, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  let bytes = 0;
  for (const p of js) bytes += (await stat(join(ROOT, decodeURIComponent(p)))).size;
  rows.push({ route: name, files: js.size, bytes });
  await ctx.close();
}
await browser.close();
server.close();
if (process.argv.includes("--json")) console.log(JSON.stringify(rows));
else for (const r of rows) console.log(`${r.route.padEnd(20)} ${String(r.files).padStart(4)} files ${String(r.bytes).padStart(8)} B`);
