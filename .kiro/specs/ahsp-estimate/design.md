# AHSP Estimate Engine (P4): Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: prices are ranges (`range: { tier: [min, max] }`, `sampledAt`, `city`, `source`; `purchase()` returns `range` per tier and the midpoint `cost`); no demo price is ever shown.

Follows `.kiro/steering/`. Stack unchanged: vanilla ES modules, no build step,
no dependency. Requirement ids refer to `requirements.md`.

## Modules
```
data/ahsp.js            loads data/ahsp-se47-2026.json (fetch in the browser, fs in Node); AHSP or null
data/prices.js          + pack { size, unit } (cement bag 50 kg, paint pail 5 kg), per (bricks: price per 1000)
lib/config.js           + PRICING (staleDays 30, kenek 65-85%, transportPerPersonDay null, traffic %), AHSP_GEOMETRY
lib/pricing/map.js      job + answers -> AHSP plan { parts: [{ code, volume, basis }] } or null (A1-A3, B1-B4)
lib/pricing/wages.js    seed tukang -> wage bands per role with reasons; kenek clamp (C2, C3)
lib/pricing/engine.js   plan + AHSP + prices + wages -> full breakdown and totals (C1, C4-C10)
lib/pricing/traffic.js  traffic light and band ranges (D1, D2)
lib/posting.js          ahspFor(draft), draft fields cornice / surface / ahspTier, publish snapshot (E1-E3)
components/ahsp-card.js breakdown (summary step), short summary (job page), codes line (Pesanan)
```
All of `lib/pricing/` is pure: no storage, no DOM, no clock (today is an input).

## Data loading
`data/ahsp.js` uses top-level await. In the browser it fetches the JSON next to
it (cached by the Service Worker). Under `file:` (Node tests) it reads the file
with `node:fs`. Any failure yields `AHSP = null`; every job then shows "price
not yet verified" and cannot be booked (DB-01), so the app never breaks. The JSON is never copied or edited.

## Mapping (`lib/pricing/map.js`)
`ahspPlan(job, answers)` returns `{ parts, assumption }` or null.
- Main volume = `quantity(job, size)` from `lib/estimate.js` (B1).
- Perimeter (3.5.2.6) = 2 x (length + width) of the normalized size (B2).
- Points jobs (B3), from `AHSP_GEOMETRY` (needs approval, shown on screen):
  one door = 0.80 x 2.10 m leaf (1.68 m2) and 2 x 2.10 + 0.80 = 5.0 m frame;
  one wood item = one door-sized leaf painted on both sides (3.36 m2).
- Condition rules (A1, A2): `new_area` -> new wall item; `faded`, `peeling`,
  `damp_mould` -> old wall + 3.8.2 (paint_interior only); `unknown` -> old
  wall, no 3.8.2. Ceiling paint is exterior for rooms `terrace` and `yard`.
- Tile: design `plain_40` -> 3.9.8.6, anything else -> 3.9.8.4.
- `MATERIAL_PRICES` maps an AHSP material name + unit to a price id:
  Semen Portland kg -> p01, Pasir Pasang m3 -> p02, Bata Merah buah -> p03,
  Cat Tembok Interior kg -> p05. Every other material has no example price.

## Wages (`lib/pricing/wages.js`)
`wageBands(job, tukang)` -> `{ tukang, head, foreman, kenek }`, each
`{ low, mid, high, n, basis }` (`basis`: `match` | `all` | `seed`).
- tukang: seed `builder` rates with a matching skill (else all builders).
- head: seed `head_builder` rates. foreman: seed `foreman` rates.
- low = min, mid = median (mean of the two middle values, rounded to rupiah),
  high = max.
- kenek: seed `helper` rate (lowest), then per band
  `kenekWage(seed, tukangWage)` = clamp(seed, ceil(65%), floor(85%));
  `adjust` per band: `floor` | `cap` | null.

## Engine (`lib/pricing/engine.js`)
`priceAhsp({ parts, ahsp, prices, wages, team, transportRate, today })`:
1. Reject when there is no part, an unknown code, or a volume that is not a
   finite number above 0 (returns null).
2. Labour lines per item and role: `oh = coef x volume` (6-decimal float
   clean-up). Roles: `Pekerja` -> kenek; `Tukang`, `Tukang Cat/Pelitur`,
   `Tukang Kayu` -> tukang; `Kepala Tukang` -> head; `Mandor` -> foreman.
3. Materials merged by name + unit across items (bought together), with the
   per-item coefficient kept for display. `qty = sum(coef x volume)`.
   Purchase: `pack` -> ceil(qty / size) packages x price; `per` -> ceil(qty)
   pieces x price / per; otherwise qty x price. Status: `ok`, `stale`
   (price age > 30 days: shown, excluded, summed in `excluded`) or `unlisted`
   (no example price). Equipment uses the same path.
4. Team on site for Harian: `kenek = team <= 1 ? 0 : min(team - 1,
   round(team x kenekOH / (kenekOH + tukangOH)))`, `tukang = team - kenek`,
   `days = max(1, ceil((tukangOH + kenekOH) / team))`.
5. Borongan labour[band] = sum(role OH x wage[role][band]).
   Harian labour[band] = days x (tukang x wT + kenek x wK) + kepalaOH x wKep
   + mandorOH x wMan.
6. Transport = team x days x rate, or null while the rate is not set.
7. `totals[pay][tier][band] = labour[pay][band] + materials[tier] + transport`.
`estimateAhsp(job, answers, opts)` composes plan + wages + engine and returns
null for unmapped jobs.

## Traffic light (`lib/pricing/traffic.js`)
Integer rupiah compared in whole percent (`p x 100` vs `m x pct`), so the 70%
edge is exact. `trafficLight(p, m)` -> `{ band, allowed }`, band one of
`red` (< 70%, blocked), `yellow` (70 to < 80), `green` (80-120), `premium`
(> 120 to 200), `over` (> 200, blocked). `bandRanges(m)` gives the rupiah
edges for the screen. The median is the mid-wage total of the chosen tier and
pay system.

## Screens
- Design step: extra groups "Ceiling list?" (yes / no) for ceiling_new and
  ceiling_damaged; "Surface" (wood / metal) for paint_wood_metal. Required.
- Summary step (mapped job): summary lines use the AHSP figures; then the AHSP
  card: source + codes, volume (and geometry assumption), tier chips
  (Hemat / Standar / Premium with brands; tap = save `ahspTier` + re-render),
  labour per item and role, wage reasons, kenek line, transport line,
  materials with coefficient, quantity, packages, price, status, excluded
  total, Harian and Borongan totals (chosen one marked), traffic-light bands.
  The sticky total is the chosen pay system + tier mid total.
- Job page (`#/posted/<id>`): short AHSP summary from the stored snapshot.
- Pesanan card: AHSP codes + AHSP total. Unmapped jobs: unchanged demo.

## Testing
- `tests/pricing.test.mjs`: the 5 properties (200 seeded iterations each,
  mulberry32 from `tests/stub-dom.mjs`, the repo's fast-check-style harness;
  fast-check itself is not installed because the repo has no package.json),
  unit pins for 3.6.1.8 and 3.8.11.1, the worked example, mapping table,
  staleness, volume rejection, Harian vs Borongan.
- Smoke: summary step and job page for a mapped and an unmapped job.
