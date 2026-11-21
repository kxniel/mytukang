// Find a tukang (spec .kiro/specs/find-tukang/). Run: node --test
// Property tests use the repo's seeded fast-check-style harness (mulberry32
// from stub-dom.mjs; fast-check is not installed: the repo has no package.json).
// Every property runs N = 200 iterations (minimum 100) on random tukang lists,
// random jobs, dates, bookings, Libur switches and "Tidak cocok" feedback.
import "./stub-dom.mjs";
import { rng, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const MT = await import(at("lib/matching/index.js"));
const { MATCHING } = await import(at("lib/config.js"));
const { TUKANG, byId } = await import(at("data/tukang.js"));
const { TRADES } = await import(at("data/trades.js"));
const { PLACES } = await import(at("data/places.js"));
const { holidayNotice } = await import(at("pages/search.js"));
const { rupiah } = await import(at("lib/format.js"));

const N = 200;
const r = rng(Number(process.env.SEED) || 20261119); // SEED=<n> node --test to explore other seeds
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const some = (list, p = 0.5) => list.filter(() => r() < p);
const TODAY = "2026-11-19";
const PLACE_IDS = Object.keys(PLACES);
const STATUSES = ["active", "in_progress", "done", "cancelled"];
const SKILLS = [...new Set(TRADES.flatMap((x) => x.skills))];

const counts = () => {
  const offered = int(0, 40);
  const accepted = int(0, offered);
  return { offered, accepted, completed: int(0, accepted) };
};

// A random tukang with every field the matcher reads.
const randomTukang = (i) => {
  const rating = r() < 0.2 ? null : int(10, 50) / 10;
  const low = int(10, 45) * 10000;
  return {
    id: "r" + String(i).padStart(2, "0"),
    name: "Demo " + i,
    role: "builder",
    skills: some(SKILLS, 0.25).concat(pick(SKILLS)),
    dailyRate: low,
    rateMax: r() < 0.3 ? undefined : low + int(0, 10) * 10000,
    base: pick(PLACE_IDS),
    city: "kota_bandung",
    radiusKm: r() < 0.2 ? undefined : int(1, 20),
    rating,
    reviewCount: rating == null ? 0 : int(1, 120),
    track: r() < 0.25 ? undefined : { light: counts(), medium: counts(), heavy: counts(), replies: { total: int(0, 60), fast: int(0, 60) } },
    competences: some(MT.RISKS, 0.4).map((id) => ({ id, validUntil: r() < 0.8 ? "2028-12-31" : "2026-11-01" })),
    seedStatus: r() < 0.1 ? "off" : r() < 0.1 ? "working" : undefined,
    homecomingUntil: r() < 0.15 ? MT.addDays(TODAY, int(0, 15)) : undefined,
    calendar: r() < 0.3 ? [{ date: MT.addDays(TODAY, int(1, 20)), days: int(1, 4) }] : undefined,
    portfolio: [],
  };
};

const randomWorld = () => {
  // Mostly random tukang, sometimes real seeds, all near Bandung or not.
  const list = Array.from({ length: int(0, 14) }, (_, i) => randomTukang(i)).concat(some(TUKANG, 0.3));
  const trade = r() < 0.2 ? null : pick(TRADES).id;
  const job = {
    ...MT.searchJob(trade, MT.addDays(TODAY, int(1, 20)), { place: pick(["babakan_ciparay", "margahayu", "bojongloa_kaler"]) }),
    id: "j1",
    days: int(1, 4),
    risks: some(MT.RISKS, 0.2),
    cls: pick([null, ...MT.CLASSES]),
  };
  const ids = list.map((t) => t.id);
  const ctx = {
    today: TODAY,
    offIds: some(ids, 0.15),
    bookings: Array.from({ length: int(0, 8) }, () => ({ tukangId: pick(ids.length ? ids : ["x"]), date: MT.addDays(TODAY, int(-3, 22)), days: int(1, 4), status: pick(STATUSES) })),
    notAFit: some(ids, 0.1).map((tukangId) => ({ postId: r() < 0.7 ? "j1" : "j2", tukangId, reason: "price" })),
  };
  return { list, job, ctx };
};

// Every candidate that passes, with its score (independent of the ranking order).
const allScores = (list, job, ctx) => list.filter((t) => MT.checkTukang(t, job, ctx).pass).map((t) => MT.scoreOf(MT.inputsFor(t, job, ctx)));

// Feature: find-tukang, Property 1: list never exceeds 5 and position 1 holds the highest score
test("Property 1: list never exceeds 5 and position 1 holds the highest score", () => {
  let nonEmpty = 0;
  for (let i = 0; i < N; i++) {
    const { list, job, ctx } = randomWorld();
    const out = MT.rankFor(list, job, ctx);
    assert.ok(out.list.length <= MATCHING.maxList, `length ${out.list.length}`);
    assert.equal(out.list.length, Math.min(MATCHING.maxList, out.passed));
    if (!out.list.length) continue;
    nonEmpty++;
    assert.equal(out.list[0].score, Math.max(...allScores(list, job, ctx)));
    assert.ok(out.list[0].best && out.list.filter((x) => x.best).length === 1);
    assert.deepEqual(out.list.map((x) => x.position), out.list.map((_, k) => k + 1));
    assert.equal(new Set(out.list.map((x) => x.tukang.id)).size, out.list.length, "no tukang twice");
  }
  assert.ok(nonEmpty > N / 4, `only ${nonEmpty} non-empty lists`);
});

// Feature: find-tukang, Property 2: a Libur or double-booked tukang never appears
test("Property 2: a Libur, homecoming, working or double-booked tukang never appears", () => {
  for (let i = 0; i < N; i++) {
    const { list, job, ctx } = randomWorld();
    const days = MT.jobDays(job.date, job.days);
    for (const x of MT.rankFor(list, job, ctx).list) {
      const t = x.tukang;
      assert.ok(t.seedStatus !== "off" && !ctx.offIds.includes(t.id), `${t.id} is Libur`);
      assert.ok(!(t.homecomingUntil && days.some((d) => d <= t.homecomingUntil)), `${t.id} is on homecoming`);
      const overlaps = (e) => days.some((d) => e.date <= d && d <= MT.addDays(e.date, e.days - 1));
      assert.ok(!ctx.bookings.some((b) => b.tukangId === t.id && ["active", "in_progress"].includes(b.status) && overlaps(b)), `${t.id} double-booked`);
      assert.ok(!(t.calendar || []).some(overlaps), `${t.id} calendar lock`);
      assert.ok(days.every((d) => MT.statusOn(t, d, ctx) === "available"));
      assert.ok(t.skills.some((s) => job.skills.includes(s)), "skill");
      assert.ok(x.km <= MT.radiusOf(t), "radius");
      assert.ok(job.risks.every((k) => MT.hasCompetence(t, k, job.date)), "competence");
    }
  }
});

// Feature: find-tukang, Property 3: "Tidak cocok" never changes P(accept)
test("Property 3: Tidak cocok never changes P(accept) (or any input); it only excludes for that job", () => {
  for (let i = 0; i < N; i++) {
    const { list, job, ctx } = randomWorld();
    const clean = { ...ctx, notAFit: [] };
    const feedback = { ...ctx, notAFit: list.filter(() => r() < 0.4).map((t) => ({ postId: pick(["j1", "j2"]), tukangId: t.id, reason: pick(MT.NOT_A_FIT_REASONS) })) };
    for (const t of list) {
      for (const cls of [null, ...MT.CLASSES]) {
        const j = { ...job, cls };
        assert.equal(MT.inputsFor(t, j, feedback).pAccept, MT.inputsFor(t, j, clean).pAccept);
        assert.deepEqual(MT.inputsFor(t, j, feedback), MT.inputsFor(t, j, clean));
      }
    }
    const a = MT.rankFor(list, job, clean);
    const b = MT.rankFor(list, job, feedback);
    const out = new Set(feedback.notAFit.filter((f) => f.postId === job.id).map((f) => f.tukangId));
    assert.ok(b.list.every((x) => !out.has(x.tukang.id)), "excluded for that job");
    const before = new Map(a.list.map((x) => [x.tukang.id, x.inputs.pAccept]));
    for (const x of b.list) if (before.has(x.tukang.id)) assert.equal(x.inputs.pAccept, before.get(x.tukang.id));
    // Feedback for another job changes nothing for this one.
    const other = { ...ctx, notAFit: list.map((t) => ({ postId: "j2", tukangId: t.id, reason: "other" })) };
    assert.deepEqual(MT.rankFor(list, job, other).list.map((x) => [x.tukang.id, x.score]), a.list.map((x) => [x.tukang.id, x.score]));
  }
});

// Feature: find-tukang, Property 4: score never exceeds 1.0 and the exploration slot is position 3 whenever at least 3 candidates pass
test("Property 4: score in 0..1, exploration slot at position 3 whenever 3+ pass", () => {
  let three = 0;
  for (let i = 0; i < N; i++) {
    // Any inputs, even extreme ones, with the idle boost: never above 1.0.
    const u = () => (r() < 0.2 ? pick([0, 1, 1.5, -0.5]) : r());
    const s = MT.scoreOf({ pAccept: u(), pComplete: u(), quality: u(), proximity: u(), response: u(), fairPrice: u(), idle: r() < 0.5, busy: r() < 0.5 });
    assert.ok(s >= 0 && s <= 1, String(s));
    assert.equal(MT.scoreOf({ pAccept: 1, pComplete: 1, quality: 1, proximity: 1, response: 1, fairPrice: 1, idle: true }), 1);
    const { list, job, ctx } = randomWorld();
    const out = MT.rankFor(list, job, ctx);
    for (const x of out.list) assert.ok(x.score >= 0 && x.score <= 1, String(x.score));
    assert.ok(out.list.filter((x) => x.explore).length <= 1);
    if (out.passed >= 3) {
      three++;
      assert.equal(out.list[2].explore, true, "position 3 is the exploration slot");
      assert.equal(out.list[2].position, MATCHING.explorePosition);
      assert.ok(out.list.filter((x) => x.explore).length === 1);
      // Newer tukang first when one exists outside positions 1-2.
      const rest = out.list.slice(2);
      const scoredRest = list.filter((t) => MT.checkTukang(t, job, ctx).pass && !out.list.slice(0, 2).some((x) => x.tukang === t));
      if (scoredRest.some((t) => MT.completedJobs(t) < MATCHING.exploreMaxJobs)) assert.ok(rest[0].inputs.completed < MATCHING.exploreMaxJobs);
    } else assert.ok(out.list.every((x) => !x.explore));
  }
  assert.ok(three > 10, `only ${three} lists with 3+ candidates`);
});

test("Unit: Bayesian rating (sum of stars + 3.5 x 5) / (reviews + 5)", () => {
  assert.equal(MT.bayesRating(45, 10), Math.round((62.5 / 15) * 1e6) / 1e6); // 4.166667
  assert.equal(MT.bayesRating(45, 10).toFixed(4), "4.1667");
  assert.equal(MT.bayesRating(0, 0), 3.5, "new tukang = 3.5");
  assert.equal(MT.bayesRating(5, 1), (5 + 17.5) / 6);
  // Seed: Asep 3.5 over 4 reviews -> (14 + 17.5) / 9 = 3.5; Budi 4.9 over 68 -> (333.2 + 17.5) / 73.
  assert.equal(MT.bayesRating(MT.starSumOf(byId("t15")), 4), 3.5);
  assert.equal(MT.bayesRating(MT.starSumOf(byId("t13")), 68).toFixed(4), ((4.9 * 68 + 17.5) / 73).toFixed(4));
  // New-tukang priors.
  const cecep = byId("t18");
  assert.deepEqual([MT.pAccept(cecep.track, "medium"), MT.pComplete(cecep.track, null), MT.response(cecep.track)], [0.5, 0.5, 0.5]);
});

test("Unit: holiday +25% and emergency +50% shown only for the holiday day", () => {
  const x = MT.holidayRates(200000, ["2026-12-24", "2026-12-25", "2026-12-26"], MT.HOLIDAY_SET);
  assert.deepEqual(x, { dates: ["2026-12-25"], holiday: { pct: 25, rate: 250000 }, emergency: { pct: 50, rate: 300000 } });
  assert.equal(MT.holidayRates(200000, ["2026-12-24"], MT.HOLIDAY_SET), null);
  const html = holidayNotice(["2026-12-25"], 200000);
  assert.ok(html.includes("+25%") && html.includes("+50%") && html.includes(rupiah(250000)) && html.includes(rupiah(300000)));
  assert.ok(html.includes("25 Des") && !html.includes("24 Des"), "names only the holiday");
  assert.equal(holidayNotice(["2026-12-24"], 200000), "", "no holiday, no rates");
});

test("Unit: a homecoming tukang is bookable only after the return date", () => {
  const iwan = byId("t19");
  assert.equal(iwan.homecomingUntil, "2026-11-24");
  const ctx = { today: TODAY, offIds: [], bookings: [], notAFit: [] };
  const at = (date, days = 1) => MT.checkTukang(iwan, { ...MT.searchJob("painting", date), days }, ctx);
  assert.equal(at("2026-11-20").reason, "homecoming");
  assert.equal(at("2026-11-24").reason, "homecoming", "the return date itself is still homecoming");
  assert.equal(at("2026-11-23", 3).reason, "homecoming", "a job that starts before the return date");
  assert.equal(at("2026-11-25").pass, true, "bookable after the return date");
  assert.ok(MT.rankFor(TUKANG, MT.searchJob("painting", "2026-11-25"), ctx).list.some((x) => x.tukang.id === "t19"));
  assert.ok(!MT.rankFor(TUKANG, MT.searchJob("painting", "2026-11-24"), ctx).list.some((x) => x.tukang.id === "t19"));
});

test("Unit: filter order and risky work (competence)", () => {
  const ctx = { today: TODAY, offIds: [], bookings: [], notAFit: [] };
  const budi = byId("t13");
  const dadang = byId("t16");
  const ext = { ...MT.searchJob("painting", "2026-11-30"), risks: ["height"] };
  assert.equal(MT.checkTukang(budi, ext, ctx).pass, true, "valid height competence");
  assert.equal(MT.checkTukang(dadang, ext, ctx).reason, "competence");
  assert.equal(MT.checkTukang(byId("t07"), ext, ctx).reason, "radius", "Bekasi painter is out of radius before anything else");
  assert.equal(MT.checkTukang(byId("t20"), ext, ctx).reason, "skill");
  assert.equal(MT.checkTukang(byId("t17"), MT.searchJob("painting", "2026-11-21"), ctx).reason, "booked", "seed calendar lock");
  assert.equal(MT.checkTukang(budi, MT.searchJob("painting", "2026-11-30"), { ...ctx, offIds: ["t13"] }).reason, "off");
  assert.deepEqual(MT.risksOf({ id: "wall_crack" }, { condition: "cracks_large" }), ["structure"]);
  assert.deepEqual(MT.risksOf({ id: "paint_exterior" }, {}), ["height"]);
  assert.deepEqual(MT.risksOf({ id: "paint_interior" }, {}), []);
});

// Keputusan Final v1.1 E-11, E-12, AD-06 (repair R2, Task 13).
test("Unit: Quality = (Bayesian rating - 1) / 4; FairPrice = min(1, total / median), continuous", () => {
  assert.equal(MT.qualityOf(MT.bayesRating(0, 0)), 0.625, "new tukang prior 3.5 -> (3.5 - 1) / 4 = 0.625 (E-12)");
  assert.equal(MT.qualityOf(5), 1);
  assert.equal(MT.qualityOf(1), 0);
  assert.equal(MT.qualityOf(4), 0.75);
  const job = MT.searchJob("painting", "2026-12-01");
  const x = byId("t18");
  const inp = MT.inputsFor(x, job, { bookings: [] });
  assert.equal(inp.quality, Math.round(((inp.stars - 1) / 4) * 1e6) / 1e6);
  // FairPrice: continuous ratio, capped at 1; no step table.
  assert.equal(MATCHING.fairPrice, undefined, "the day-rate step table is gone");
  assert.equal(MT.fairPrice(140_000, 140_000).value, 1);
  assert.equal(MT.fairPrice(112_000, 140_000).value, 0.8);
  assert.equal(MT.fairPrice(98_000, 140_000).value, 0.7);
  assert.equal(MT.fairPrice(200_000, 140_000).value, 1, "above the median: capped at 1");
  assert.equal(MT.fairPrice(70_000, 140_000).value, 0.5, "below 70% still a ratio (Red is blocked elsewhere)");
  assert.equal(MT.fairPrice(100_000, null).value, 0.5, "no median: neutral");
  for (let i = 0; i < N; i++) {
    const total = int(1, 400) * 1000;
    const median = int(50, 300) * 1000;
    const v = MT.fairPrice(total, median).value;
    assert.ok(v >= 0 && v <= 1);
    assert.ok(Math.abs(v - Math.min(1, total / median)) < 1e-6);
    // Monotone: more pay never lowers FairPrice.
    assert.ok(MT.fairPrice(total + 1000, median).value >= v);
  }
});
