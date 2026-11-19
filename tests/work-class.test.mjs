// Automatic work class (spec .kiro/specs/work-class/). Run: node --test
// Property tests use the repo's seeded fast-check-style harness (mulberry32
// from stub-dom.mjs; fast-check is not installed: the repo has no package.json).
// Every property runs N = 200 iterations (minimum 100).
import "./stub-dom.mjs";
import { rng, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const { AHSP } = await import(at("data/ahsp.js"));
const { PRICES } = await import(at("data/prices.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const { JOBS, CONDITIONS, CONDITION_EXTRA, ACCESS, ROOMS, DESIGNS, jobById } = await import(at("data/catalog.js"));
const { estimateAhsp } = await import(at("lib/pricing/engine.js"));
const { estimateJob } = await import(at("lib/estimate.js"));
const W = await import(at("lib/work-class/index.js"));

const N = 200;
const r = rng(Number(process.env.SEED) || 20261119); // SEED=<n> node --test to explore other seeds
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const TODAY = "2026-11-19";
const rank = (c) => W.CLASSES.indexOf(c);

// Classify one job the way the posting flow does: demo estimate for the team,
// AHSP estimate for the same team when the job is mapped.
const classOf = (job, a, team) => {
  const e = estimateJob(job, { size: a.size, floor: a.floor, materials: {}, team });
  const x = estimateAhsp(job, a, { ahsp: AHSP, prices: PRICES, tukang: TUKANG, team: e.team, today: TODAY });
  return W.classify(W.workClassInput(job, a, { x, e }));
};
const randomSize = () => ({ length: int(1, 60) / 2, width: int(1, 60) / 2, points: int(1, 20), unknown: false });
const answersFor = (job, size = randomSize()) => ({
  size,
  room: pick(W.WHOLE_HOUSE_JOBS.includes(job.id) ? [...ROOMS, W.WHOLE_HOUSE] : ROOMS),
  floor: int(1, 3),
  condition: pick([...CONDITIONS[job.trade], ...CONDITION_EXTRA]),
  access: pick(ACCESS),
  design: job.design ? pick(DESIGNS[job.design]) : null,
  cornice: pick(["yes", "no"]),
  surface: pick(["wood", "metal"]),
});

// Feature: work-class, Property 1: class is always one of {ringan, sedang, berat}
test("Property 1: class is always one of ringan, sedang, berat", () => {
  for (let i = 0; i < N; i++) {
    const job = pick(JOBS);
    const a = answersFor(job);
    if (r() < 0.2) a.size = { ...a.size, unknown: true };
    const rec = classOf(job, a, pick([1, 2, 3, undefined]));
    assert.ok(W.CLASSES.includes(rec.class), `${job.id} ${rec.class}`);
    assert.ok(W.SOURCES.includes(rec.source) && rec.reasons.length > 0 && rec.hours >= 0);
  }
  // Even junk input still gets a class (never absent).
  for (const junk of [undefined, null, {}, { baseDays: NaN, team: 0 }, { baseDays: -1, source: "x" }]) {
    assert.ok(W.CLASSES.includes(W.classify(junk).class));
  }
});

// Feature: work-class, Property 2: larger area never lowers the class
test("Property 2: a larger area never lowers the class (same job, answers and team)", () => {
  for (let i = 0; i < N; i++) {
    const job = pick(JOBS);
    const s1 = randomSize();
    const s2 = { length: Math.min(30, s1.length + int(0, 10) / 2), width: Math.min(30, s1.width + int(0, 10) / 2), points: Math.min(20, s1.points + int(0, 5)), unknown: false };
    const a = answersFor(job, s1);
    const team = int(1, 3);
    const c1 = classOf(job, a, team);
    const c2 = classOf(job, { ...a, size: s2 }, team);
    assert.ok(rank(c2.class) >= rank(c1.class), `${job.id} team ${team} ${JSON.stringify([s1, s2])}: ${c1.class} -> ${c2.class}`);
    assert.ok(c2.hours >= c1.hours);
  }
});

// Feature: work-class, Property 3: whole-house painting is always Berat
test("Property 3: whole-house painting is always berat", () => {
  for (let i = 0; i < N; i++) {
    const job = jobById(pick(W.WHOLE_HOUSE_JOBS));
    const size = { length: int(1, 4) / 2, width: int(1, 4) / 2, points: 1, unknown: r() < 0.2 }; // small sizes on purpose
    const a = { ...answersFor(job, size), room: W.WHOLE_HOUSE };
    const rec = classOf(job, a, int(1, 3));
    assert.equal(rec.class, "berat", `${job.id} ${JSON.stringify(a)}`);
    assert.ok(rec.reasons.some((x) => x.code === "wholeHouse"));
  }
});

// Feature: work-class, Property 4: the stored class refuses direct edits
test("Property 4: the stored class refuses direct edits", () => {
  for (let i = 0; i < N; i++) {
    const job = pick(JOBS);
    const a = answersFor(job);
    const rec = classOf(job, a, int(1, 3));
    const stored = JSON.parse(JSON.stringify({ id: "j" + i, workClass: rec, classHistory: [{ kind: "publish", at: i, record: rec }] }));
    assert.ok(W.checkSave(null, stored));
    const post = W.sealPost(JSON.parse(JSON.stringify(stored)));
    const before = JSON.stringify(post.workClass);
    const other = pick(W.CLASSES.filter((c) => c !== rec.class));
    const forged = { ...rec, class: other };
    const attempts = [
      () => { post.workClass.class = other; },
      () => { post.workClass = forged; },
      () => { delete post.workClass; },
      () => { post.workClass.reasons.push({ code: "band", class: other }); },
      () => { post.workClass.reasons[0].code = "wholeHouse"; },
      () => { post.workClass.input.baseDays = 999; },
      () => { Object.defineProperty(post, "workClass", { value: forged }); },
      () => { post.classHistory.push({ kind: "publish", at: 0, record: forged }); },
    ];
    for (const attempt of attempts) assert.throws(attempt, W.WorkClassLockedError);
    assert.equal(JSON.stringify(post.workClass), before);
    // Saving a job with a different class is refused.
    const refused = [
      { ...stored, workClass: forged },
      { ...stored, workClass: forged, classHistory: [...stored.classHistory, { kind: "recalc", at: 1, from: rec, to: forged, photo: "x", changes: [] }] },
      { ...stored, classHistory: [{ kind: "publish", at: 0, record: forged }] },
      { ...stored, workClass: undefined },
    ];
    for (const next of refused) assert.throws(() => W.checkSave(stored, next), W.WorkClassLockedError);
    // A new job with a class the system did not compute is refused too.
    assert.throws(() => W.checkSave(null, { ...stored, workClass: forged, classHistory: [{ kind: "publish", at: 0, record: forged }] }), W.WorkClassLockedError);
    // The one allowed path: a system recalculation recorded in the history.
    const bigger = classOf(job, { ...a, size: { ...a.size, length: 30, width: 30, points: 20 } }, rec.team);
    const entry = W.recalcEntry(rec, bigger, { at: 2, photo: "x", sizeFrom: a.size, sizeTo: { length: 30, width: 30, points: 20 } });
    assert.ok(W.checkSave(stored, { ...stored, workClass: bigger, classHistory: [...stored.classHistory, entry] }));
  }
});

// Unit pins (spec D3). Hours = total AHSP labour OH (all roles) / team x 7.
test("Unit: ringan — broken tiles, 1 x 1 m, 1 tukang (3.9.8.4: 0.2238 OH = 1.57 h)", () => {
  const rec = classOf(jobById("broken_tiles"), { size: { length: 1, width: 1 }, condition: "few_broken", design: "plain_60", floor: 1, access: "car", room: "bathroom" }, 1);
  assert.equal(rec.class, "ringan");
  assert.equal(rec.source, "ahsp");
  assert.equal(rec.hours, 1.5666);
});

test("Unit: sedang — the 3 x 4 m room repaint (P4 worked example, 42 m2, 3.8.11.1), team of 3", () => {
  const a = { size: { length: 3, width: 4 }, condition: "unknown", room: "bedroom", floor: 1, access: "car" };
  const rec = classOf(jobById("paint_interior"), a, 3);
  assert.equal(rec.class, "sedang");
  assert.equal(rec.source, "ahsp");
  assert.deepEqual(rec.input.codes, ["3.8.11.1"]);
  // 42 m2 x (0.05 + 0.05 + 0.005 + 0.0017) OH = 4.4814 OH; / 3 = 1.4938 days = 10.46 h.
  assert.equal(rec.input.baseDays, 4.4814);
  assert.equal(rec.days, 1.4938);
  // Calibration (recorded in STATUS.md): with a team of 2 (the system suggestion) the same room is 2.24 days = berat.
  assert.equal(classOf(jobById("paint_interior"), a, 2).class, "berat");
});

test("Unit: berat — whole-house paint", () => {
  const rec = classOf(jobById("paint_interior"), { size: { length: 8, width: 10 }, condition: "faded", room: W.WHOLE_HOUSE, floor: 1, access: "car" }, 3);
  assert.equal(rec.class, "berat");
  assert.equal(rec.reasons.some((x) => x.code === "wholeHouse"), true);
});
