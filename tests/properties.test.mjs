// Property tests for the pure logic added by the midnight-violet spec.
// Run: node --test   (each property runs at least 100 seeded iterations)
import "./stub-dom.mjs";
import { rng, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const { contrast, luminance, hexToRgb } = await import(at("lib/contrast.js"));
const { quote, nextWorkDay, addDays, makeBooking } = await import(at("lib/booking.js"));
const { weekday, formatDay, greetingKey } = await import(at("lib/format.js"));
const { searchTukang, rankNearby, inTrade, normalize } = await import(at("lib/search.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const { TRADES } = await import(at("data/trades.js"));
const { HOLIDAYS } = await import(at("data/holidays.js"));
const { PROBLEMS, FIELD_LIMITS } = await import(at("data/problems.js"));
const { estimate, normalizeAnswers, answerKeys, quantity } = await import(at("lib/estimate.js"));
const PO = await import(at("lib/posting.js"));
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

// Feature: midnight-violet, Property 2: escrow quote never goes negative and held + released == deposit
test("Property 2: quote and escrow invariants", () => {
  for (let i = 0; i < N; i++) {
    const rate = int(0, 2_000_000);
    const days = int(-3, 30);
    const pct = int(-50, 150);
    const q = quote({ dailyRate: rate }, days, pct);
    assert.ok(Number.isInteger(q.total) && q.total >= 0);
    assert.equal(q.total, q.rate * q.days);
    assert.ok(q.days >= 1);
    assert.ok(q.deposit >= 0 && q.deposit <= q.total);
    assert.equal(q.held + q.released, q.deposit);
    assert.ok(q.held >= 0 && q.released >= 0);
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

// Feature: midnight-violet, Property 4: a booking record matches its tukang and quote
test("Property 4: makeBooking locks tukang, price and escrow", () => {
  for (let i = 0; i < N; i++) {
    const x = TUKANG[int(0, TUKANG.length - 1)];
    const now = Date.UTC(2026, 0, 1) + Math.floor(r() * 700 * 86400000);
    const b = makeBooking(x, { now });
    assert.equal(b.tukangId, x.id);
    assert.equal(b.rate, x.dailyRate);
    assert.equal(b.total, b.rate * b.days);
    assert.equal(b.escrow.held + b.escrow.released, b.escrow.deposit);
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
const junk = () => [undefined, null, "", "abc", NaN, -5, 0, 0.3, 1e9, int(-3, 40) / 2, int(1, 12)][int(0, 10)];
const rawAnswers = () => Object.fromEntries(["rooms", "length", "width", "floors", "points"].filter(() => r() < 0.8).map((k) => [k, junk()]));

// Feature: guided-posting, Property 1: any input is normalised to valid answers for the problem's own fields
test("Property 1 (guided-posting): normalizeAnswers is total, in range, idempotent", () => {
  for (let i = 0; i < N; i++) {
    const p = PROBLEMS[int(0, PROBLEMS.length - 1)];
    const a = normalizeAnswers(p, rawAnswers());
    assert.deepEqual(Object.keys(a).sort(), answerKeys(p).sort());
    for (const [k, v] of Object.entries(a)) {
      const lim = FIELD_LIMITS[k];
      assert.ok(Number.isFinite(v) && v >= lim.min && v <= lim.max, `${p.id} ${k}=${v}`);
      assert.ok(Math.abs(v / lim.step - Math.round(v / lim.step)) < 1e-9, `${k}=${v} off step`);
    }
    assert.deepEqual(normalizeAnswers(p, a), a);
  }
});

// Feature: guided-posting, Property 2: the estimate is consistent: whole rupiah, low <= mid <= high, total = materials + wage
test("Property 2 (guided-posting): estimate invariants", () => {
  for (let i = 0; i < N; i++) {
    const p = PROBLEMS[int(0, PROBLEMS.length - 1)];
    const e = estimate(p, rawAnswers());
    assert.ok(Number.isInteger(e.days) && e.days >= 1);
    assert.ok(e.units > 0 && e.personDays > 0);
    assert.ok(["small", "medium", "large"].includes(e.scale));
    for (const k of ["materialsLow", "materialsMid", "materialsHigh", "wageLow", "wageMid", "wageHigh", "totalLow", "totalMid", "totalHigh"]) assert.ok(Number.isInteger(e[k]) && e[k] >= 0, k);
    assert.ok(e.materialsLow <= e.materialsMid && e.materialsMid <= e.materialsHigh);
    assert.ok(e.wageLow <= e.wageMid && e.wageMid <= e.wageHigh);
    assert.ok(e.totalLow <= e.totalMid && e.totalMid <= e.totalHigh);
    assert.equal(e.totalMid, e.materialsMid + e.wageMid);
    assert.ok(e.items.length >= 1 && e.items.every((x) => x.qty >= 1));
  }
});

// Feature: guided-posting, Property 3: a bigger job never takes fewer working days or costs less
test("Property 3 (guided-posting): estimate grows with size, rooms, points and floors", () => {
  for (let i = 0; i < N; i++) {
    const p = PROBLEMS[int(0, PROBLEMS.length - 1)];
    const a = normalizeAnswers(p, rawAnswers());
    const bigger = { ...a };
    for (const k of Object.keys(bigger)) if (r() < 0.6) bigger[k] = Math.min(FIELD_LIMITS[k].max, bigger[k] + FIELD_LIMITS[k].step * int(1, 4));
    const e1 = estimate(p, a);
    const e2 = estimate(p, bigger);
    assert.ok(quantity(p, bigger) >= quantity(p, a));
    assert.ok(e2.personDays >= e1.personDays - 1e-9);
    assert.ok(e2.materialsMid >= e1.materialsMid);
    assert.ok(e2.items.every((x, j) => x.qty >= e1.items[j].qty));
  }
});

// Feature: guided-posting, Property 4: whatever is stored, a draft reads back valid; ticks only survive while the measurements are unchanged
test("Property 4 (guided-posting): drafts are sanitised and ticks reset on change", () => {
  for (let i = 0; i < N; i++) {
    const p = PROBLEMS[int(0, PROBLEMS.length - 1)];
    store["mytukang:postDrafts"] = JSON.stringify({ [p.id]: { step: junk(), answers: rawAnswers(), photo: junk(), checked: { total: junk(), jobType: true, bogus: true } } });
    const d = PO.getDraft(p.id);
    assert.ok(PO.STEPS.includes(d.step) && d.photo === null);
    assert.deepEqual(d.answers, normalizeAnswers(p, d.answers));
    assert.ok(Object.keys(d.checked).every((k) => PO.SUMMARY_ITEMS.includes(k)));
    for (const k of PO.SUMMARY_ITEMS) PO.setChecked(p.id, k, true);
    assert.equal(PO.unchecked(PO.getDraft(p.id)).length, 0);
    const key = answerKeys(p)[0];
    const before = PO.getDraft(p.id).answers[key];
    PO.setAnswers(p.id, { [key]: before });
    assert.equal(PO.unchecked(PO.getDraft(p.id)).length, 0, "same value keeps the ticks");
    const other = before === FIELD_LIMITS[key].max ? before - FIELD_LIMITS[key].step : before + FIELD_LIMITS[key].step;
    PO.setAnswers(p.id, { [key]: other });
    assert.deepEqual(PO.unchecked(PO.getDraft(p.id)), PO.SUMMARY_ITEMS.filter((k) => k !== "jobType"));
    assert.equal(PO.publish(p.id), null, "unticked draft is never published");
  }
  delete store["mytukang:postDrafts"];
});
