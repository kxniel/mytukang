// Writes two review pages from the same markup:
//   preview.html          relative references (for the repo)
//   preview-mandiri.html  every asset inlined as a data URI (opens alone)
//
// Usage (from the repo root): node mockup/assets/icons/build-preview.mjs
// Run build-icons.mjs first. No network, no dependencies.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contrastText } from "../../../lib/contrast.js";
import { THEMES, ICON_TOKENS, outDir } from "./icon-tokens.mjs";

const here = dirname(fileURLToPath(import.meta.url));

const CATEGORY = [["batu", "Masonry"], ["kayu", "Carpentry"], ["cat", "Painting"], ["keramik", "Tiling"], ["plafon", "Ceiling"], ["serabutan", "Handyman"]];
const ACTION = [["beranda", "Home"], ["cari-tukang", "Find tukang"], ["posting", "Post job"], ["pesanan", "Orders"], ["akun", "Account"], ["chat", "Chat"], ["permintaan", "Requests"]];
const OUTLINE = ["beranda", "cari-tukang", "pesanan", "chat", "permintaan"];
const TABS = [["beranda", "Beranda", "Home"], ["cari-tukang", "Cari Tukang", "Find"], ["pesanan", "Pesanan", "Orders"], ["chat", "Chat", "Chat"]];
const CHARACTERS = [
  ["pumpkin-colored.svg", "Pumpkin", "Beranda header + Login/splash", 80],
  ["ghost-colored.svg", "Ghost", "Chat (peeking) + empty states", 64],
  ["cat-redeye.svg", "Black cat", "Cari Tukang corner + Akun drawer", 64],
  ["bat-filled.svg", "Bats (flock of 3)", "Header, Beranda + Pesanan, flies on tab switch", 64],
  ["cobweb-colored.svg", "Cobweb", "Main-card corner, top-left", 56],
  ["moon-crescent-gold.svg", "Gold crescent moon", "Dark-mode header + Login", 56],
];
const LOGOS = [["../mytukang-logo-light.svg", "Light lockup", "l"], ["../mytukang-logo-dark.svg", "Dark lockup", "d"], ["../mytukang-logo-halloween.svg", "Halloween lockup (Login/splash only)", "h"]];
const NAMES = { violet: "Violet", navy: "Navy", contrast: "High Contrast" };

// The page is built once with a resolver, so both outputs share the markup.
const page = (src) => {
  const img = (p, s, alt = "") => `<img src="${src(p)}" width="${s}" height="${s}" alt="${alt}">`;
  const p = (theme, mode, name) => `${outDir(theme, mode) === "." ? "" : outDir(theme, mode) + "/"}${name}.svg`;

  const grid = (theme, mode, list) =>
    [24, 48].map((s) => `<div class="g">${list.map(([n, en]) => `<figure>${img(p(theme, mode, n), s, en)}${s === 48 ? `<figcaption>${n}</figcaption>` : ""}</figure>`).join("")}<small>${s}px</small></div>`).join("");

  const pill = (theme, mode) => {
    const pal = { light: "pl", dark: "pd", halloween: "ph" }[mode];
    const inactiveMode = mode === "halloween" ? "dark" : mode;
    return `<div class="pill ${pal}" data-pal="${theme}">${TABS.map(([n, id, en], i) =>
      `<div class="t${i === 0 ? " on" : ""}"><span class="pp">${img(i === 0 ? p(theme, mode, n) : p(theme, inactiveMode, n + "-outline"), 24)}</span><b>${id}</b><small>${en}</small></div>`).join("")}</div>`;
  };

  const tokenRows = THEMES.flatMap((theme) => ["light", "dark", "halloween"].map((mode) => {
    const t = ICON_TOKENS[theme][mode];
    const sw = (h) => `<i class="sw" style="background:${h}"></i>${h}`;
    return `<tr><td>${NAMES[theme]}</td><td>${mode}</td><td>${sw(t.primary)}</td><td>${sw(t.body)}</td><td><b>${contrastText(t.primary, t.body)}:1</b></td><td>${sw(t.tile)} ${contrastText(t.plus, t.tile)}:1</td><td>${t.glow ? sw(t.glow) + " " + contrastText(t.glow, t.primary) + ":1" : "—"}</td></tr>`;
  })).join("");

  const themeSection = (theme) => `
<section class="th" data-theme-set="${theme}">
<h2>${NAMES[theme]}</h2>
<h3>Category icons (6), filled</h3>
<div class="pair"><div class="l">${grid(theme, "light", CATEGORY)}</div><div class="d">${grid(theme, "dark", CATEGORY)}</div></div>
<h3>Action and tab icons (7), filled = active</h3>
<div class="pair"><div class="l">${grid(theme, "light", ACTION)}</div><div class="d">${grid(theme, "dark", ACTION)}</div></div>
<h3>Outline nav variants (5), inactive state</h3>
<div class="pair"><div class="l">${grid(theme, "light", OUTLINE.map((n) => [n + "-outline", n]))}</div><div class="d">${grid(theme, "dark", OUTLINE.map((n) => [n + "-outline", n]))}</div></div>
<h3>Halloween (13), luminous</h3>
<div class="h">${grid(theme, "halloween", CATEGORY)}${grid(theme, "halloween", ACTION)}</div>
<h3>Pill nav, Beranda active (light, dark, Halloween)</h3>
${pill(theme, "light")}${pill(theme, "dark")}${pill(theme, "halloween")}
</section>`;

  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MyTukang icons v3: Bold Hierarchical (revision)</title>
<style>body{margin:0;font:14px/1.4 system-ui,sans-serif;background:#fff;color:#111827;padding:16px}h1{font-size:20px}h2{font-size:17px;margin:28px 0 4px;border-top:1px solid #e5e7eb;padding-top:12px}h3{font-size:14px;margin:14px 0 4px}p{margin:0 0 8px;font-size:13px}
.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.l,.d,.h{padding:8px;border-radius:12px}.l{background:#fff;border:1px solid #e5e7eb}.d{background:#111827;color:#D1D5DB}.h{background:#0B0716;color:#EDE9FE}
.g{display:flex;flex-wrap:wrap;gap:8px 10px;margin-bottom:8px;align-items:flex-end}figure{margin:0;text-align:center}figcaption,small{font-size:9px;opacity:.75;display:block}.r{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:8px}
.cap{margin:12px 0 4px;font-size:12px}.pill{display:flex;justify-content:space-around;border-radius:28px;padding:8px 6px;margin-bottom:6px;box-shadow:0 6px 18px rgba(0,0,0,.18)}.pl{background:#fff;border:1px solid #e5e7eb}.pd{background:#1F2937;border:1px solid #374151}.ph{background:#0E0A1C;border:1px solid #2a2440}
.t{display:flex;flex-direction:column;align-items:center;gap:2px;width:25%;font-size:11px}.t small{font-size:9px}.pp{padding:4px 14px;border-radius:14px;display:flex}.t b{font-weight:700}.pl b{color:#4B5563}.pd b,.ph b{color:#9CA3AF}.pd small,.ph small{color:#9CA3AF}
.pl[data-pal=violet] .on .pp{background:#EDE9FE}.pl[data-pal=navy] .on .pp{background:#DBEAFE}.pl[data-pal=contrast] .on .pp{background:#E5E7EB}
.pd[data-pal=violet] .on .pp{background:#2E1065}.pd[data-pal=navy] .on .pp{background:#172554}.pd[data-pal=contrast] .on .pp{background:#374151}.ph .on .pp{background:#3B1D0A}
.pl[data-pal=violet] .on b{color:#5B21B6}.pl[data-pal=navy] .on b{color:#1E3A5F}.pl[data-pal=contrast] .on b{color:#111827}.pd[data-pal=violet] .on b{color:#DDD6FE}.pd[data-pal=navy] .on b{color:#BFDBFE}.pd[data-pal=contrast] .on b{color:#F9FAFB}.ph .on b{color:#F97316}
.switch{display:flex;gap:6px;flex-wrap:wrap;position:sticky;top:0;background:#fff;padding:8px 0;z-index:2}.switch button{font:600 13px system-ui,sans-serif;border:1px solid #d1d5db;background:#fff;border-radius:20px;padding:6px 12px;min-height:36px;cursor:pointer}.switch button[aria-pressed=true]{background:#111827;color:#fff;border-color:#111827}
body[data-show=violet] .th:not([data-theme-set=violet]),body[data-show=navy] .th:not([data-theme-set=navy]),body[data-show=contrast] .th:not([data-theme-set=contrast]){display:none}
table{border-collapse:collapse;font-size:11px;width:100%}td,th{border-bottom:1px solid #e5e7eb;padding:3px 4px;text-align:left;vertical-align:middle}.sw{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:3px;vertical-align:-1px;box-shadow:0 0 0 1px rgba(0,0,0,.2)}
.chars{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}.chars figure{width:100px}.logos{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.logos .l,.logos .d,.logos .h{display:flex;align-items:center;justify-content:center;min-height:64px}</style>
<body data-show="violet">
<h1>MyTukang icons v3: Bold Hierarchical (revision)</h1>
<p>Ridge Cap direction. One hue per icon, depth from the value step between the primary and the body. Filled = active tab, outline = inactive. Left panels light mode, right panels dark mode; 24px then 48px. Pick a theme, or "All" to stack the three.</p>
<div class="switch" role="group" aria-label="Theme">${THEMES.map((t) => `<button type="button" data-set="${t}" aria-pressed="${t === "violet"}">${NAMES[t]}</button>`).join("")}<button type="button" data-set="all" aria-pressed="false">All</button></div>
${THEMES.map(themeSection).join("")}
<h2>Tokens and measured contrast</h2>
<p>Measured with lib/contrast.js (WCAG 2.x), rounded down. Value step = primary on body. Light glows cannot reach 3:1 on #F97316: white caps at 2.80:1.</p>
<table><tr><th>Theme</th><th>Mode</th><th>Primary</th><th>Body</th><th>Step</th><th>Posting tile, plus</th><th>Glow on primary</th></tr>${tokenRows}</table>
<h2>The 6 Halloween characters (one SVG family)</h2>
<p>OpenMoji visual language on the 72 grid: flat fills, one 2-unit round outline. Pumpkin and ghost are OpenMoji (openmoji.org, CC-BY-SA 4.0), copied verbatim; the cobweb is adapted from halloween.js WEB_SVG (MIT, github.com/rogulia/halloween.js); cat, bats and moon are original MyTukang drawings in the OpenMoji visual language. Shown at 48px and at their placement size, on the Halloween background.</p>
<div class="h"><div class="chars">${CHARACTERS.map(([f]) => `<figure>${img("../halloween/" + f, 48)}</figure>`).join("")}<small>48px</small></div>
<div class="chars">${CHARACTERS.map(([f, name, where, size]) => `<figure>${img("../halloween/" + f, size, name)}<figcaption><b>${name}</b><br>${where}<br>${size}px</figcaption></figure>`).join("")}</div></div>
<h2>Logo (Concept A "Atap M", master files)</h2>
<div class="logos"><div class="l">${img("../mytukang-icon.svg", 64, "App icon 64px")}${img("../mytukang-icon.svg", 32, "App icon 32px")}${img("../mytukang-icon.svg", 16, "App icon 16px")}</div>${LOGOS.map(([f, name, cls]) => `<div class="${cls}"><img src="${src(f)}" height="40" alt="${name}"></div>`).join("")}</div>
<p><small>mytukang-icon.svg · mytukang-logo-light.svg · mytukang-logo-dark.svg · mytukang-logo-halloween.svg</small></p>
${readFileSync(join(here, "src/preview-phase1.html"), "utf8").replace("<h2>5. Phase 1", "<h2>Phase 1").replace(/src="([^"]+)"/g, (m, f) => `src="${src(f)}"`)}
<script>(function(){var b=document.querySelectorAll('.switch button');function set(v){document.body.setAttribute('data-show',v);b.forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-set')===v);});}
b.forEach(function(x){x.addEventListener('click',function(){set(x.getAttribute('data-set'));});});var q=(location.search.match(/theme=(\\w+)/)||[])[1];if(q)set(q);})();</script>
</body>
</html>
`;
};

const relative = page((p) => {
  if (!existsSync(resolve(here, p))) throw new Error(`missing asset: ${p}`);
  return p;
});
const inline = page((p) => `data:image/svg+xml;base64,${readFileSync(resolve(here, p)).toString("base64")}`);
if (/src="(?!data:)/.test(inline) || /url\((?!data:)/.test(inline)) throw new Error("preview-mandiri.html still has a relative reference");

writeFileSync(join(here, "preview.html"), relative);
writeFileSync(join(here, "preview-mandiri.html"), inline);
const count = (s) => (s.match(/<img /g) || []).length;
console.log(`preview.html: ${count(relative)} images, ${relative.length} bytes`);
console.log(`preview-mandiri.html: ${count(inline)} images, ${inline.length} bytes, 0 relative references`);
