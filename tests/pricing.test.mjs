// AHSP estimate engine (spec .kiro/specs/ahsp-estimate/). Run: node --test
// Property tests use the repo's seeded fast-check-style harness (mulberry32
// from stub-dom.mjs; fast-check is not installed: the repo has no package.json).
// Every property runs N = 200 iterations (minimum 100).
import "./stub-dom.mjs";
import { rng, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { AHSP } = await import(at("data/ahsp.js"));
const { PRICES, TIERS } = await import(at("data/prices.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const { JOBS, jobById } = await import(at("data/catalog.js"));
const { PRICING } = await import(at("lib/config.js"));
const { priceAhsp, estimateAhsp, totalOf, isStale, purchase, roleOf } = await import(at("lib/pricing/engine.js"));
const { ahspPlan, MAPPED_JOBS, MATERIAL_PRICES } = await import(at("lib/pricing/map.js"));
const { wageBands, kenekWage, BANDS } = await import(at("lib/pricing/wages.js"));
const { trafficLight, bandRanges } = await import(at("lib/pricing/traffic.js"));

const RAW = JSON.parse(readFileSync(new URL("../data/ahsp-se47-2026.json", import.meta.url), "utf8"));
const N = 200;
const r = rng(Number(process.env.SEED) || 20261119); // SEED=<n> node --test to explore other seeds
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const TODAY = "2026-11-19";
const item = (code) => RAW.items.find((i) => i.code === code);
const PAY = ["daily", "borongan"];

// Random answers for a mapped job (every answer that changes the AHSP item).
const answersFor = (job, size) => ({
  size,
  condition: pick(["new_area", "faded", "peeling", "damp_mould", "unknown"]),
  room: pick(["living", "bedroom", "terrace", "yard"]),
  design: pick(["plain_40", "plain_60", "wood_look", "unknown"]),
  cornice: pick(["yes", "no"]),
  surface: "wood",
});
const randomSize = () => ({ length: int(1, 60) / 2, width: int(1, 60) / 2, points: int(1, 20) });
const est = (job, a, team, today = TODAY) => estimateAhsp(job, a, { ahsp: AHSP, prices: PRICES, tukang: TUKANG, team, today });

test("AHSP data loads from the official extract, unchanged", () => {
  assert.ok(AHSP);
  assert.deepEqual(AHSP, RAW);
  assert.equal(AHSP.items.length, 18);
});

// Feature: ahsp-estimate, Property 1: total Hemat <= Standar <= Premium
test("Property 1: total Hemat <= Standar <= Premium", () => {
  for (let i = 0; i < N; i++) {
    const job = jobById(pick(MAPPED_JOBS));
    const x = est(job, answersFor(job, randomSize()), int(1, 3), pick([TODAY, "2026-11-01", "2026-12-31"]));
    assert.ok(x, job.id);
    for (const pay of PAY) for (const b of BANDS) {
      const [h, s, p] = TIERS.map((t) => x.totals[pay][t][b]);
      assert.ok(h <= s && s <= p, `${job.id} ${pay} ${b}: ${h} ${s} ${p}`);
    }
  }
});

// Feature: ahsp-estimate, Property 2: total monotonic non-decreasing in area
test("Property 2: total is non-decreasing in area (same answers and team)", () => {
  for (let i = 0; i < N; i++) {
    const job = jobById(pick(MAPPED_JOBS));
    const s1 = randomSize();
    const s2 = { length: Math.min(30, s1.length + int(0, 10) / 2), width: Math.min(30, s1.width + int(0, 10) / 2), points: Math.min(20, s1.points + int(0, 5)) };
    const a = answersFor(job, s1);
    const team = int(1, 3);
    const x1 = est(job, a, team);
    const x2 = est(job, { ...a, size: s2 }, team);
    for (const pay of PAY) for (const t of TIERS) for (const b of BANDS) {
      assert.ok(x2.totals[pay][t][b] >= x1.totals[pay][t][b], `${job.id} ${pay} ${t} ${b} ${JSON.stringify([s1, s2])}`);
    }
  }
});

// Feature: ahsp-estimate, Property 3: material quantity = volume x coefficient before package rounding
test("Property 3: material quantity = volume x coefficient before package rounding", () => {
  for (let i = 0; i < N; i++) {
    const job = jobById(pick(MAPPED_JOBS));
    const a = answersFor(job, randomSize());
    const plan = ahspPlan(job, a);
    const x = est(job, a, int(1, 3));
    for (const m of [...x.materials, ...x.equipment]) {
      let want = 0;
      for (const p of plan.parts) for (const c of item(p.code).materials.filter((c) => c.name === m.name && c.unit === m.unit)) want += c.coef * p.volume;
      assert.ok(Math.abs(m.qty - want) < 1e-6, `${job.id} ${m.name}: ${m.qty} vs ${want}`);
      for (const u of m.uses) assert.ok(Math.abs(u.qty - u.coef * u.volume) < 1e-6);
      if (m.buy && PRICES.find((p) => p.id === m.price).pack) {
        const pack = PRICES.find((p) => p.id === m.price).pack.size;
        assert.ok(m.buy.n * pack >= m.qty - 1e-9 && (m.buy.n - 1) * pack < m.qty, `${m.name} rounded up to whole packs`);
      }
    }
  }
});

// Feature: ahsp-estimate, Property 4: kenek wage always within 65-85% of tukang wage
test("Property 4: kenek wage always within 65-85% of the tukang wage", () => {
  for (let i = 0; i < N; i++) {
    const tukang = int(1000, 2_000_000);
    const seed = pick([int(0, 3_000_000), NaN, Math.round(tukang * 0.65), Math.round(tukang * 0.85)]);
    const { wage, adjust } = kenekWage(seed, tukang);
    assert.ok(wage * 100 >= tukang * 65 && wage * 100 <= tukang * 85, `${seed} ${tukang} -> ${wage}`);
    assert.ok(Number.isInteger(wage));
    if (adjust === null) assert.equal(wage, seed);
    // Through the whole engine with random seed tukang lists.
    const list = [
      { role: "builder", skills: ["painting"], dailyRate: tukang },
      { role: "builder", skills: ["painting"], dailyRate: int(1000, 2_000_000) },
      { role: "helper", skills: [], dailyRate: int(1, 3_000_000) },
      { role: "head_builder", skills: [], dailyRate: int(1000, 2_000_000) },
      { role: "foreman", skills: [], dailyRate: int(1000, 2_000_000) },
    ];
    const w = wageBands(jobById("paint_interior"), list);
    for (const b of BANDS) assert.ok(w.kenek[b] * 100 >= w.tukang[b] * 65 && w.kenek[b] * 100 <= w.tukang[b] * 85, b);
  }
});

// Feature: ahsp-estimate, Property 5: traffic light never Red at >=70% of median and always blocks below 70%
test("Property 5: traffic light never Red at >= 70% of the median, always blocks below 70%", () => {
  for (let i = 0; i < N; i++) {
    const m = int(1, 500_000_000);
    const edge = Math.ceil((m * 70) / 100);
    const above = pick([edge, edge + int(0, m), int(edge, m * 2)]);
    const below = edge - 1 - int(0, Math.max(0, edge - 1));
    const hi = trafficLight(above, m);
    assert.notEqual(hi.band, "red", `${above} of ${m}`);
    if (above * 100 <= m * 200) assert.ok(hi.allowed);
    if (below >= 0 && below * 100 < m * 70) {
      const lo = trafficLight(below, m);
      assert.equal(lo.band, "red", `${below} of ${m}`);
      assert.equal(lo.allowed, false);
    }
  }
});

test("traffic light bands: green 80-120, yellow 70-<80, premium to 200, over 200 blocked", () => {
  const m = 1_000_000;
  assert.deepEqual(trafficLight(800_000, m), { band: "green", allowed: true });
  assert.deepEqual(trafficLight(1_200_000, m), { band: "green", allowed: true });
  assert.deepEqual(trafficLight(799_999, m), { band: "yellow", allowed: true });
  assert.deepEqual(trafficLight(700_000, m), { band: "yellow", allowed: true });
  assert.deepEqual(trafficLight(699_999, m), { band: "red", allowed: false });
  assert.deepEqual(trafficLight(1_200_001, m), { band: "premium", allowed: true });
  assert.deepEqual(trafficLight(2_000_000, m), { band: "premium", allowed: true });
  assert.deepEqual(trafficLight(2_000_001, m), { band: "over", allowed: false });
  assert.equal(trafficLight(1, 0), null);
  assert.deepEqual(bandRanges(m), { yellowFrom: 700_000, greenFrom: 800_000, greenTo: 1_200_000, premiumTo: 2_000_000 });
});

test("unit: 3.6.1.8 coefficients pinned to data/ahsp-se47-2026.json", () => {
  const i = item("3.6.1.8");
  assert.equal(i.unit, "m2");
  assert.deepEqual(i.labour.map((l) => [l.name, l.coef]), [["Pekerja", 0.2], ["Tukang", 0.1], ["Kepala Tukang", 0.01], ["Mandor", 0.0033]]);
  assert.deepEqual(i.materials.map((m) => [m.name, m.unit, m.coef]), [["Bata Merah", "buah", 71.91], ["Semen Portland", "kg", 11.5], ["Pasir Pasang", "m3", 0.043]]);
  // Through the engine: one 3 x 3 m brick wall = 9 m2.
  const x = est(jobById("brick_wall"), { size: { length: 3, width: 3 }, condition: "new_area" }, 2);
  assert.deepEqual(x.codes, ["3.6.1.8"]);
  assert.deepEqual(x.lines.map((l) => [l.role, l.coef, l.oh]), [["kenek", 0.2, 1.8], ["tukang", 0.1, 0.9], ["head", 0.01, 0.09], ["foreman", 0.0033, 0.0297]]);
  const m = Object.fromEntries(x.materials.map((g) => [g.name, g]));
  assert.equal(m["Bata Merah"].qty, 647.19);
  assert.equal(m["Bata Merah"].buy.n, 648);
  assert.equal(m["Semen Portland"].qty, 103.5);
  assert.equal(m["Semen Portland"].buy.n, 3, "103.5 kg = 3 bags of 50 kg");
  assert.equal(m["Pasir Pasang"].qty, 0.387);
});

test("unit: 3.8.11.1 coefficients pinned to data/ahsp-se47-2026.json", () => {
  const i = item("3.8.11.1");
  assert.equal(i.unit, "m2");
  assert.deepEqual(i.labour.map((l) => [l.name, l.coef]), [["Pekerja", 0.05], ["Tukang Cat/Pelitur", 0.05], ["Kepala Tukang", 0.005], ["Mandor", 0.0017]]);
  assert.deepEqual(i.materials.map((m) => [m.name, m.unit, m.coef]), [["Cat Dasar Tembok", "kg", 0.12], ["Cat Tembok Interior", "kg", 0.18]]);
  assert.deepEqual(i.equipment, []);
});

test("worked example: paint_interior, one 3 x 4 m room, old wall -> 3.8.11.1 scaled by 42 m2 of wall", () => {
  const job = jobById("paint_interior");
  const x = est(job, { size: { length: 3, width: 4 }, condition: "unknown" }, 2);
  assert.deepEqual(x.codes, ["3.8.11.1"]);
  assert.equal(x.parts[0].volume, 42, "2 x (3 + 4) x 3 m wall height");
  assert.deepEqual(x.lines.map((l) => [l.role, l.coef]), [["kenek", 0.05], ["tukang", 0.05], ["head", 0.005], ["foreman", 0.0017]]);
  assert.deepEqual(x.lines.map((l) => l.oh), [2.1, 2.1, 0.21, 0.0714]);
  assert.deepEqual(x.materials.map((m) => [m.name, m.uses[0].coef, m.qty]), [["Cat Dasar Tembok", 0.12, 5.04], ["Cat Tembok Interior", 0.18, 7.56]]);
  assert.equal(x.materials[1].buy.n, 2, "7.56 kg = 2 pails of 5 kg");
  // A wall that was painted before (faded) also gets washing 3.8.2.
  assert.deepEqual(est(job, { size: { length: 3, width: 4 }, condition: "faded" }, 2).codes, ["3.8.11.1", "3.8.2"]);
  assert.deepEqual(est(job, { size: { length: 3, width: 4 }, condition: "new_area" }, 2).codes, ["3.8.10.1"]);
});

test("mapping table: every mapped job resolves to existing items; the rest stay demo", () => {
  const codes = new Set(RAW.items.map((i) => i.code));
  const want = {
    paint_exterior: [{ condition: "new_area" }, ["3.8.10.2"], { condition: "peeling" }, ["3.8.11.2"]],
    ceiling_paint: [{ room: "bedroom" }, ["3.8.20.1"], { room: "terrace" }, ["3.8.20.2"]],
    floor_tiles: [{ design: "plain_60" }, ["3.9.8.4"], { design: "plain_40" }, ["3.9.8.6"]],
    broken_tiles: [{ design: "unknown" }, ["3.9.8.4"], { design: "plain_40" }, ["3.9.8.6"]],
    ceiling_new: [{ cornice: "no" }, ["3.5.2.2.1"], { cornice: "yes" }, ["3.5.2.2.1", "3.5.2.6"]],
    ceiling_damaged: [{ cornice: "no" }, ["3.5.2.2.1"], { cornice: "yes" }, ["3.5.2.2.1", "3.5.2.6"]],
  };
  for (const [id, [a1, c1, a2, c2]] of Object.entries(want)) {
    assert.deepEqual(ahspPlan(jobById(id), a1).parts.map((p) => p.code), c1, id);
    assert.deepEqual(ahspPlan(jobById(id), a2).parts.map((p) => p.code), c2, id);
  }
  for (const id of ["brick_wall", "fence_wall"]) assert.deepEqual(ahspPlan(jobById(id), {}).parts.map((p) => p.code), ["3.6.1.8"]);
  for (const id of ["wall_plaster", "wall_crack"]) assert.deepEqual(ahspPlan(jobById(id), {}).parts.map((p) => p.code), ["3.7.4", "3.7.8"]);
  assert.deepEqual(ahspPlan(jobById("bathroom_tiles"), {}).parts.map((p) => p.code), ["3.10.1.4"]);
  assert.deepEqual(ahspPlan(jobById("door_install"), { size: { points: 2 } }).parts.map((p) => [p.code, p.volume]), [["3.11.1.11", 3.36], ["3.11.3.4", 10]]);
  assert.deepEqual(ahspPlan(jobById("paint_wood_metal"), { surface: "wood", size: { points: 1 } }).parts.map((p) => [p.code, p.volume]), [["3.8.4", 3.36]]);
  assert.equal(ahspPlan(jobById("paint_wood_metal"), { surface: "metal" }), null, "metal stays demo");
  // Perimeter for the ceiling list: 2 x (4 + 3) = 14 m.
  assert.equal(ahspPlan(jobById("ceiling_new"), { cornice: "yes", size: { length: 4, width: 3 } }).parts[1].volume, 14);
  for (const j of JOBS) {
    const plan = ahspPlan(j, { surface: "wood", cornice: "yes" });
    if (MAPPED_JOBS.includes(j.id)) assert.ok(plan.parts.every((p) => codes.has(p.code)), j.id);
    else assert.equal(plan, null, `${j.id} is not verified and keeps the demo estimate`);
  }
  // Price links: unit of the AHSP material matches the price row.
  for (const [k, id] of Object.entries(MATERIAL_PRICES)) {
    const [, unit] = k.split("|");
    const p = PRICES.find((x) => x.id === id);
    assert.ok(p && (p.pack?.unit === unit || (p.per && unit === "buah") || p.unit === unit), k);
  }
  assert.ok(RAW.items.every((i) => i.labour.every((l) => roleOf(l.name))), "every AHSP labour name has a role");
});

test("stale prices (> 30 days) are marked, left out of the total and summed as excluded", () => {
  assert.equal(PRICING.staleDays, 30);
  assert.ok(!isStale("2026-10-20", "2026-11-19"), "30 days is not older than 30");
  assert.ok(isStale("2026-10-15", "2026-11-19"), "35 days");
  assert.ok(isStale(undefined, "2026-11-19"));
  // Seed data: p03 (red brick, 2026-10-15) is the one deliberate stale row; every other row is November.
  assert.deepEqual(PRICES.filter((p) => isStale(p.sampledAt, TODAY)).map((p) => p.id), ["p03"]);
  const brick = est(jobById("brick_wall"), { size: { length: 3, width: 3 }, condition: "new_area" }, 2, TODAY);
  const bricks = brick.materials.find((m) => m.name === "Bata Merah");
  assert.equal(bricks.status, "stale");
  assert.equal(brick.excluded.standard, bricks.buy.cost.standard);
  assert.equal(brick.goodsTotal.standard, brick.materials.filter((m) => m.status === "ok").reduce((s, m) => s + m.buy.cost.standard, 0));
  const brickFresh = est(jobById("brick_wall"), { size: { length: 3, width: 3 }, condition: "new_area" }, 2, "2026-11-01");
  assert.equal(brickFresh.totals.borongan.standard.mid - brick.totals.borongan.standard.mid, bricks.buy.cost.standard);
  // The painting worked example is fully verified today: the paint price counts.
  const job = jobById("paint_interior");
  const a = { size: { length: 3, width: 4 }, condition: "unknown" };
  const old = est(job, a, 2, TODAY);
  const paint = old.materials.find((m) => m.name === "Cat Tembok Interior");
  assert.equal(paint.status, "ok");
  assert.equal(old.excluded.standard, 0);
  assert.equal(old.goodsTotal.standard, 2 * 280000);
  // More than 30 days after its label date (2026-11-18) the paint price drops out.
  const late = est(job, a, 2, "2026-12-19");
  assert.equal(late.materials.find((m) => m.name === "Cat Tembok Interior").status, "stale");
  assert.equal(late.excluded.standard, 2 * 280000);
  assert.equal(old.totals.borongan.standard.mid - late.totals.borongan.standard.mid, 2 * 280000);
  assert.equal(old.materials.find((m) => m.name === "Cat Dasar Tembok").status, "unlisted", "no primer in the example price list");
});

test("Harian and Borongan are both computed from the AHSP basis, full team price", () => {
  const job = jobById("brick_wall");
  const x = est(job, { size: { length: 3, width: 3 }, condition: "new_area" }, 2);
  const w = x.wages;
  const borongan = Math.round(1.8 * w.kenek.mid) + Math.round(0.9 * w.tukang.mid) + Math.round(0.09 * w.head.mid) + Math.round(0.0297 * w.foreman.mid);
  assert.equal(x.labour.borongan.mid, borongan);
  assert.deepEqual(x.team, { size: 2, tukang: 1, kenek: 1, days: 2 });
  assert.equal(x.labour.daily.mid, 2 * (w.tukang.mid + w.kenek.mid) + Math.round(0.09 * w.head.mid) + Math.round(0.0297 * w.foreman.mid));
  assert.notEqual(x.labour.daily.mid, x.labour.borongan.mid);
  assert.equal(totalOf(x, "daily", "standard"), x.totals.daily.standard.mid);
  assert.equal(totalOf(x, "borongan", "premium"), x.totals.borongan.premium.mid);
  // Kenek (D-16): the seed helper is Rp180.000. Since the Rp280.000 rate cap
  // (spec direction-c-implementation R14) the seed bricklayer mid is at most
  // Rp276.923 (65% <= Rp180.000), so the seed helper is not raised here...
  assert.equal(w.kenek.mid, 180000);
  // ...and the D-16 floor itself is asserted on an explicit fixture: a Rp180.000
  // helper beside a Rp300.000 tukang is raised to 65% = Rp195.000.
  assert.deepEqual(kenekWage(180000, 300000), { wage: 195000, adjust: "floor" });
  // Transport is a separate line, not set (null) until a rate is decided.
  assert.equal(x.transport.amount, null);
  const t = priceAhsp({ parts: [{ code: "3.6.1.8", volume: 9 }], ahsp: AHSP, prices: PRICES, wages: w, team: 2, transportRate: 20000, today: TODAY });
  assert.equal(t.transport.amount, 2 * 2 * 20000);
  assert.equal(t.totals.borongan.standard.mid, x.totals.borongan.standard.mid + 80000);
});

test("volume 0, negative or not a number is rejected", () => {
  const w = wageBands(jobById("brick_wall"), TUKANG);
  for (const v of [0, -1, -0.5, NaN, Infinity, undefined]) {
    assert.equal(priceAhsp({ parts: [{ code: "3.6.1.8", volume: v }], ahsp: AHSP, prices: PRICES, wages: w, today: TODAY }), null, String(v));
  }
  assert.equal(priceAhsp({ parts: [{ code: "9.9.9", volume: 1 }], ahsp: AHSP, prices: PRICES, wages: w, today: TODAY }), null);
  assert.equal(priceAhsp({ parts: [], ahsp: AHSP, prices: PRICES, wages: w, today: TODAY }), null);
  assert.equal(estimateAhsp(jobById("brick_wall"), {}, { ahsp: null }), null, "no AHSP data -> demo estimate");
});

test("packages: cement 50 kg bags, paint 5 kg pails, bricks by the piece, sand per m3", () => {
  const p = (id) => PRICES.find((x) => x.id === id);
  assert.deepEqual(purchase(50, p("p01")).n, 1);
  assert.deepEqual(purchase(50.01, p("p01")).n, 2);
  assert.deepEqual(purchase(10, p("p05")).n, 2);
  assert.equal(purchase(647.19, p("p03")).n, 648);
  assert.equal(purchase(647.19, p("p03")).cost.standard, Math.round((648 * 1100000) / 1000));
  assert.equal(purchase(0.387, p("p02")).cost.standard, Math.round(0.387 * 260000));
});

// Keputusan Final v1.1 DB-06, DB-07 (repair R2, Task 17): ranges, never one "current" price.
test("material prices are ranges per tier with city, sample date and source; screens show the range + the warning", async () => {
  const { tierRange, tierMid, isThin } = await import(at("data/prices.js"));
  for (const p of PRICES) {
    assert.ok(p.city && p.sampledAt && p.source, p.id);
    for (const t of TIERS) {
      assert.equal(p[t], undefined, `${p.id}: no single ${t} price`);
      const r = tierRange(p, t);
      assert.ok(r[0] > 0 && r[0] <= r[1], `${p.id} ${t}`);
      assert.equal(tierMid(p, t), Math.round((r[0] + r[1]) / 2));
    }
  }
  assert.equal(isThin({ range: { standard: [100, 150] } }, "standard"), true, "> 40% wide = data tipis");
  assert.equal(isThin({ range: { standard: [100, 140] } }, "standard"), false);
  const x = est(jobById("paint_interior"), { size: { length: 3, width: 4 }, condition: "unknown" }, 2, TODAY);
  const [lo, hi] = x.goodsRange.standard;
  assert.ok(lo <= x.goodsTotal.standard && x.goodsTotal.standard <= hi);
  assert.equal(x.priceCity, "kota_bandung");
  const { ahspBreakdown, ahspSummary } = await import(at("components/ahsp-card.js"));
  const { default: idd } = await import(at("lib/i18n/id.js"));
  for (const html of [ahspBreakdown(x, { tier: "standard", pay: "daily" }), ahspSummary(x, { tier: "standard", pay: "daily" })]) {
    assert.ok(html.includes("data-price-note"), "city + sample date + source");
    assert.ok(html.includes("harga dapat berubah — konfirmasi ke toko"), "the DB-06 warning");
    assert.ok(html.includes(`Rp${lo.toLocaleString("de-DE")}`) && html.includes(`Rp${hi.toLocaleString("de-DE")}`), "the range is shown");
  }
  assert.ok(idd["pricenote.warn"].startsWith("harga dapat berubah — konfirmasi ke toko"));
});
