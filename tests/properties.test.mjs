// Property tests for the pure logic added by the midnight-violet spec.
// Run: node --test   (each property runs at least 100 seeded iterations)
import "./stub-dom.mjs";
import { rng, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const { contrast, luminance, hexToRgb } = await import(at("lib/contrast.js"));
const { nextWorkDay, addDays, makeBooking } = await import(at("lib/booking.js"));
const { weekday, formatDay, greetingKey } = await import(at("lib/format.js"));
const { searchTukang, rankNearby, inTrade, normalize } = await import(at("lib/search.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const { TRADES } = await import(at("data/trades.js"));
const { HOLIDAYS } = await import(at("data/holidays.js"));
const C = await import(at("data/catalog.js"));
const { JOBS, FIELD_LIMITS } = C;
const { estimateJob, normalizeSize, quantity } = await import(at("lib/estimate.js"));
const PO = await import(at("lib/posting.js"));
const AV = await import(at("lib/availability.js"));
const { store } = await import("./stub-dom.mjs");

const N = 200;
const r = rng();
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const hex = () => "#" + Array.from({ length: 3 }, () => int(0, 255).toString(16).padStart(2, "0")).join("");
const isoIn = (y0, y1) => {
  const start = Date.UTC(y0, 0, 1);
  const end = Date.UTC(y1, 11, 31);
  return new Date(start + Math.floor(r() * (end - start))).toISOString().slice(0, 10);
};

// Feature: midnight-violet, Property 1: contrast is symmetric, within 1..21, and 1 for equal colours
test("Property 1: contrast ratio bounds and symmetry", () => {
  for (let i = 0; i < N; i++) {
    const a = hex();
    const b = hex();
    const c = contrast(a, b);
    assert.ok(c >= 1 && c <= 21.0001, `${a} ${b} -> ${c}`);
    assert.equal(c, contrast(b, a));
    assert.equal(contrast(a, a), 1);
    assert.deepEqual(hexToRgb(a).length, 3);
    assert.ok(luminance(a) >= 0 && luminance(a) <= 1);
  }
  assert.equal(Math.floor(contrast("#000000", "#FFFFFF") * 100) / 100, 21);
});

// Feature: midnight-violet, Property 2 (repair R2): the booking record carries no
// second money model. The legacy quote (100% held, 24 h full refund) is retired;
// the only money model is the order (lib/order.js, Keputusan Final v1.1).
test("Property 2: a booking record has no money model of its own (legacy quote retired)", async () => {
  const BK = await import(at("lib/booking.js"));
  assert.equal(BK.quote, undefined);
  const { BOOKING } = await import(at("lib/config.js"));
  assert.deepEqual(Object.keys(BOOKING), ["defaultDays"]);
  for (let i = 0; i < N; i++) {
    const b = makeBooking(TUKANG[int(0, TUKANG.length - 1)], { now: Date.UTC(2026, 0, 1) + i * 3600000, days: int(-3, 30) });
    assert.equal(b.escrow, undefined);
    assert.equal(b.total, undefined);
    assert.ok(b.days >= 1);
  }
});

// Feature: midnight-violet, Property 3: the default booking date is a later working day
test("Property 3: nextWorkDay is after today, not Sunday, not a holiday, within 8 days", () => {
  const holidays = new Set(HOLIDAYS.map((h) => h.date));
  for (let i = 0; i < N; i++) {
    const today = isoIn(2026, 2027);
    const d = nextWorkDay(today);
    assert.ok(d > today, `${today} -> ${d}`);
    assert.notEqual(weekday(d), 0);
    assert.ok(!holidays.has(d));
    assert.ok(d <= addDays(today, 8));
    for (let x = addDays(today, 1); x < d; x = addDays(x, 1)) assert.ok(weekday(x) === 0 || holidays.has(x));
  }
});

// Feature: midnight-violet, Property 4: a booking record matches its tukang (calendar lock)
test("Property 4: makeBooking locks tukang, rate and date", () => {
  for (let i = 0; i < N; i++) {
    const x = TUKANG[int(0, TUKANG.length - 1)];
    const now = Date.UTC(2026, 0, 1) + Math.floor(r() * 700 * 86400000);
    const b = makeBooking(x, { now });
    assert.equal(b.tukangId, x.id);
    assert.equal(b.rate, x.dailyRate);
    assert.ok(b.days >= 1);
    assert.equal(b.status, "active");
    assert.ok(x.skills.includes(b.skill));
    assert.match(b.date, /^\d{4}-\d{2}-\d{2}$/);
  }
});

// Feature: midnight-violet, Property 5: search returns a subset that honours every filter
test("Property 5: searchTukang subset, trade filter and name lookup", () => {
  const textOf = (t) => [t.name, ...t.skills].join(" ");
  for (let i = 0; i < N; i++) {
    const trade = r() < 0.3 ? "" : TRADES[int(0, TRADES.length - 1)].id;
    const target = TUKANG[int(0, TUKANG.length - 1)];
    const words = target.name.split(" ");
    const query = r() < 0.5 ? "" : words[int(0, words.length - 1)].toUpperCase();
    const out = searchTukang(TUKANG, { query, trade }, textOf);
    assert.ok(out.every((t) => TUKANG.includes(t)));
    if (trade) assert.ok(out.every((t) => inTrade(t, trade)));
    if (query) assert.ok(out.every((t) => normalize(textOf(t)).includes(normalize(query))));
    if (!trade && query) assert.ok(out.includes(target));
    if (!trade && !query) assert.equal(out.length, TUKANG.length);
  }
});

// Feature: midnight-violet, Property 6: nearby ranking is a permutation with covering tukang first
test("Property 6: rankNearby permutation and area-first order", () => {
  const cities = [...new Set(TUKANG.flatMap((t) => t.areas || [t.city]))];
  for (let i = 0; i < N; i++) {
    const list = TUKANG.filter(() => r() < 0.7);
    const city = cities[int(0, cities.length - 1)];
    const out = rankNearby(list, city);
    assert.equal(out.length, list.length);
    assert.deepEqual([...out].sort((a, b) => a.id.localeCompare(b.id)), [...list].sort((a, b) => a.id.localeCompare(b.id)));
    const covers = out.map((t) => (t.areas || [t.city]).includes(city));
    assert.ok(covers.indexOf(false) === -1 || covers.lastIndexOf(true) < covers.indexOf(false));
  }
});

// Feature: midnight-violet, Property 7: dates and greetings are always well-formed in both languages
test("Property 7: formatDay and greetingKey", () => {
  const keys = new Set(["greet.morning", "greet.midday", "greet.afternoon", "greet.evening"]);
  const idDays = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  for (let i = 0; i < N; i++) {
    const iso = isoIn(2020, 2030);
    const [y, m, d] = iso.split("-").map(Number);
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    assert.equal(weekday(iso), wd);
    const s = formatDay(iso, "id");
    assert.ok(s.startsWith(idDays[wd] + ", " + d + " "), s);
    assert.match(formatDay(iso, "en"), /^[A-Z][a-z]+day, \d{1,2} [A-Z][a-z]{2}$/);
    assert.ok(keys.has(greetingKey(int(-48, 72))));
  }
  assert.equal(formatDay("2026-11-19", "id"), "Kamis, 19 Nov");
  assert.equal(greetingKey(7), "greet.morning");
  assert.equal(greetingKey(13), "greet.midday");
  assert.equal(greetingKey(16), "greet.afternoon");
  assert.equal(greetingKey(21), "greet.evening");
});

// Random answers, including junk: strings, NaN, huge, negative, missing.
const junk = () => [undefined, null, "", "abc", NaN, -5, 0, 0.3, 1e9, int(-3, 40) / 2, int(1, 12), true, {}, "yes", "unknown"][int(0, 14)];
const one = (list) => list[int(0, list.length - 1)];
const rawSize = () => Object.fromEntries(["length", "width", "points", "unknown"].filter(() => r() < 0.8).map((k) => [k, k === "unknown" ? r() < 0.3 : junk()]));
const tierOf = () => one([...C.MATERIAL_TIERS, junk()]);
const answersFor = (job) => ({
  size: rawSize(), floor: one([1, 2, 3, junk()]), team: one([1, 2, 3, junk()]),
  materials: Object.fromEntries(job.materials.map((m) => [C.materialKey(m), tierOf()])),
});

// Feature: guided-posting (revised), Property 1: any size input is normalised to a valid, idempotent size
test("Property 1 (guided-posting): normalizeSize is total, in range, idempotent", () => {
  for (let i = 0; i < N; i++) {
    const job = one(JOBS);
    const sz = normalizeSize(job, rawSize());
    for (const k of ["length", "width", "points"]) {
      const lim = FIELD_LIMITS[k];
      assert.ok(Number.isFinite(sz[k]) && sz[k] >= lim.min && sz[k] <= lim.max, `${job.id} ${k}=${sz[k]}`);
      assert.ok(Math.abs(sz[k] / lim.step - Math.round(sz[k] / lim.step)) < 1e-9, `${k} off step`);
    }
    assert.equal(typeof sz.unknown, "boolean");
    assert.deepEqual(normalizeSize(job, sz), sz);
  }
});

// Feature: guided-posting (revised), Property 2: whole rupiah, low <= mid <= high, total = materials + wage, team 1..3
test("Property 2 (guided-posting): estimateJob invariants", () => {
  for (let i = 0; i < N; i++) {
    const job = one(JOBS);
    const e = estimateJob(job, answersFor(job));
    assert.ok(Number.isInteger(e.days) && e.days >= 1);
    assert.ok(e.units > 0 && e.personDays > 0);
    // The class now comes only from lib/work-class/ (spec work-class G1); the estimate keeps its scale.
    assert.ok(["small", "medium", "large"].includes(e.scale) && !("workClass" in e));
    assert.ok([1, 2, 3].includes(e.team) && [1, 2, 3].includes(e.suggestedTeam));
    for (const k of ["materialsLow", "materialsMid", "materialsHigh", "wageLow", "wageMid", "wageHigh", "totalLow", "totalMid", "totalHigh"]) assert.ok(Number.isInteger(e[k]) && e[k] >= 0, k);
    assert.ok(e.materialsLow <= e.materialsMid && e.materialsMid <= e.materialsHigh);
    assert.ok(e.wageLow <= e.wageMid && e.wageMid <= e.wageHigh);
    assert.ok(e.totalLow <= e.totalMid && e.totalMid <= e.totalHigh);
    assert.equal(e.totalMid, e.materialsMid + e.wageMid);
    assert.equal(e.items.length + e.unpriced.length, job.materials.length);
  }
});

// Feature: guided-posting (revised), Property 3: a bigger job never takes fewer person-days or less material; a bigger team never takes longer
test("Property 3 (guided-posting): estimate grows with size and floor; team shortens the job", () => {
  for (let i = 0; i < N; i++) {
    const job = one(JOBS);
    const a = { ...answersFor(job), size: { ...normalizeSize(job, rawSize()), unknown: false } };
    const bigger = { ...a, size: { ...a.size } };
    for (const k of ["length", "width", "points"]) if (r() < 0.6) bigger.size[k] = Math.min(FIELD_LIMITS[k].max, a.size[k] + FIELD_LIMITS[k].step * int(1, 4));
    const e1 = estimateJob(job, a);
    const e2 = estimateJob(job, bigger);
    assert.ok(quantity(job, bigger.size) >= quantity(job, a.size));
    assert.ok(e2.personDays >= e1.personDays - 1e-9);
    assert.ok(e2.materialsMid >= e1.materialsMid);
    const up = estimateJob(job, { ...a, floor: 3 });
    assert.ok(up.personDays >= estimateJob(job, { ...a, floor: 1 }).personDays - 1e-9);
    const t1 = estimateJob(job, { ...a, team: 1 }).days, t3 = estimateJob(job, { ...a, team: 3 }).days;
    assert.ok(t3 <= t1);
  }
});

// Feature: guided-posting (revised), Property 4: whatever is stored, a draft reads back valid; rules hold for any draft
test("Property 4 (guided-posting): drafts are sanitised; survey, Borongan, photo and referral rules hold", () => {
  const ids = (list) => [...list, junk()];
  for (let i = 0; i < N; i++) {
    const job = one(JOBS);
    const raw = {
      step: one([...PO.ALL_STEPS, junk()]), package: one(ids(C.PACKAGES.map((p) => p.id))), trade: r() < 0.8 ? job.trade : junk(),
      job: r() < 0.9 ? job.id : one(["leaking_roof", "clogged_drain", "power_out", junk()]),
      reno: Object.fromEntries(PO.RENO_KEYS.map((k) => [k, one(["yes", "no", "unknown", junk()])])),
      type: one([...C.WORK_TYPES, "unknown", junk()]), photo: one([null, "data:image/jpeg;base64,AA", "javascript:x", junk()]),
      room: one(ids(C.ROOMS)), floor: one(ids(C.FLOORS)), size: rawSize(), condition: one([...C.CONDITIONS[job.trade], "unknown", "new_area", junk()]),
      materials: answersFor(job).materials, design: job.design ? one(ids(C.DESIGNS[job.design])) : junk(),
      pay: one(ids(C.PAY_SYSTEMS)), team: one(ids(C.TEAM_SIZES)), date: one(["flex", "1999-01-01", PO.dateChips()[int(0, 13)], junk()]),
      window: one(ids(C.WINDOWS)), access: one(ids(C.ACCESS)), location: one(ids(C.LOCATIONS)), meals: one(ids(C.MEALS)), surveyOptIn: one([true, false, null, junk()]),
    };
    store["mytukang:homeowner:postDraft"] = JSON.stringify(raw);
    const d = PO.getDraft();
    assert.ok(d && PO.stepsFor(d).includes(d.step));
    assert.ok(d.photo === null || d.photo.startsWith("data:image/"));
    assert.ok(!["leaking_roof", "clogged_drain", "power_out"].includes(d.job), "a redirect never becomes a job");
    assert.ok(d.date === null || PO.validDate(d.date));
    if (d.job) assert.equal(C.jobById(d.job).trade, d.trade);
    if (d.pay === "borongan") assert.ok(PO.boronganAllowed(d), "Borongan only for a clear, measured scope");
    if (d.condition === "unknown" || d.size?.unknown) assert.ok(!PO.boronganAllowed(d) && PO.surveyRequired(d));
    if (d.package === "renovation") assert.ok(PO.surveyRequired(d), "Renovasi is always surveyed");
    if (d.job && PO.effectiveType(d) && PO.effectiveType(d) !== "install") assert.ok(PO.photoRequired(d));
    if (d.package === "renovation" && ["structure", "addFloor", "large"].some((k) => d.reno[k] === "yes")) assert.equal(PO.renoOutcome(d), "refer");
    const before = PO.getPosts().length;
    const post = PO.publish();
    if (post) {
      assert.equal(PO.firstIncomplete({ ...d }), null);
      assert.equal(post.survey.required, PO.surveyRequired(d));
      assert.equal(post.status, post.survey.required ? "survey_needed" : "open");
      assert.equal(PO.canBook(post), !post.survey.required);
      assert.equal(PO.getPosts().length, before + 1);
    } else {
      assert.ok(PO.firstIncomplete(d) || (d.package === "renovation" && PO.renoOutcome(d) !== "ok"));
    }
  }
  delete store["mytukang:homeowner:postDraft"];
  delete store["mytukang:homeowner:jobPosts"];
});

// Feature: guided-posting (revised), Property 5: availability. Working wins over Off; Off is only ever the manual flag
// (find-tukang: a homecoming trip is the tukang's own dated Libur; it is cleared here and pinned in tests/find-tukang.test.mjs)
test("Property 5 (guided-posting): three availability states", () => {
  for (let i = 0; i < N; i++) {
    const x = { ...one(TUKANG), seedStatus: undefined, homecomingUntil: undefined };
    const offIds = r() < 0.5 ? [x.id] : [];
    const bookings = Array.from({ length: int(0, 3) }, () => ({ tukangId: r() < 0.5 ? x.id : "other", status: one(["active", "in_progress", "done"]) }));
    const s = AV.availabilityOf(x, { offIds, bookings });
    const running = bookings.some((b) => b.tukangId === x.id && b.status === "in_progress");
    assert.ok(AV.STATES.includes(s.state));
    if (running) assert.equal(s.state, "working");
    else assert.equal(s.state, offIds.length ? "off" : "available");
    assert.equal(s.offPending, running && offIds.length > 0);
    if (!offIds.length) assert.notEqual(s.state, "off", "the system never forces a day off");
  }
});
