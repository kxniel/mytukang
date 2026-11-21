// Owner decisions of 22 Nov 2026 (A1-A5) and the audit fixes (B1-B4, C) of the
// combined fix session. Source of truth: docs/keputusan-final-mytukang-v1.1-en.md.
// Run: node --test
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const SK = await import(at("lib/strikes.js"));
const DAY = 86400000;
const NOW = Date.UTC(2026, 10, 22, 12);
const ev = (code, d, extra = {}) => ({ id: `${code}-${d}`, code, side: "homeowner", at: NOW - d * DAY, reason: "r", ...extra });
const owner = (events, extra = {}) => SK.sanctionsOf({ events, now: NOW, ...extra });

// ---- A1: §3.29 ratified; the seven codes ----

const SEVEN = ["S-19", "S-21", "S-22", "S-23", "S-25", "S-30", "S-33"];

test("A1: the Final lists the seven codes in the Service row, homeowner side, and has no 'Not classified' row", () => {
  const f = read("docs/keputusan-final-mytukang-v1.1-en.md");
  const s = f.slice(f.indexOf("### 3.29"), f.indexOf("## 4. Final Platform Limitations"));
  const row = s.split("\n").find((l) => l.startsWith("| Service |") && l.endsWith("| homeowner side |"));
  assert.ok(row, "the homeowner Service row");
  for (const c of SEVEN) assert.ok(row.includes(c), c);
  assert.ok(!s.split("\n").some((l) => /^\| Not classified/.test(l)));
});

test("A1: every code of the ratified table is in lib/strikes.js with the class and side of the table", () => {
  const f = read("docs/keputusan-final-mytukang-v1.1-en.md");
  const s = f.slice(f.indexOf("### 3.29"), f.indexOf("## 4. Final Platform Limitations"));
  const rows = s.split("\n").filter((l) => /^\| (Service|Fraud|Safety)/.test(l));
  const codes = (l) => l.match(/[BS]-\d\d/g) || [];
  for (const l of rows) {
    const cls = /^\| Service/.test(l) ? "service" : /^\| Fraud/.test(l) ? "fraud" : "safety";
    const side = l.endsWith("| worker side |") ? "tukang" : l.endsWith("| homeowner side |") ? "homeowner" : null;
    for (const c of codes(l)) {
      // B-27 (ladder) and the restriction rules S-02 / S-09 / B-17 are computed by the ladder itself.
      if (["B-27", "S-02", "S-09", "S-37"].includes(c)) continue;
      assert.ok(SK.CODES[c], `${c} missing`);
      assert.equal(SK.CODES[c].class, cls, c);
      if (side) assert.equal(SK.CODES[c].side, side, c);
    }
  }
  for (const c of SEVEN) assert.deepEqual([SK.CODES[c].class, SK.CODES[c].side], ["service", "homeowner"], c);
});

test("A1: S-21, S-22 and S-33 add 1 strike to the homeowner side only", () => {
  for (const c of ["S-21", "S-22", "S-33"]) {
    const s = owner([ev(c, 1)]);
    assert.equal(s.homeowner.strikes.length, 1, c);
    assert.equal(s.tukang.strikes.length, 0, c);
    assert.equal(s.homeowner.state, "active", c);
    assert.equal(s.homeowner.kycRequired, true, `${c}: S-07 KTP after the first strike`);
    assert.deepEqual(s.unknown, []);
  }
  // Three of them inside 90 days restrict the homeowner side (S-02), never the worker side.
  const s = owner([ev("S-21", 5), ev("S-22", 3), ev("S-33", 1)]);
  assert.equal(s.homeowner.state, "restricted");
  assert.equal(s.tukang.state, "active");
});

test("A1: S-25 is 2 strikes at once; with one more strike the homeowner side is restricted", () => {
  let s = owner([ev("S-25", 1)]);
  assert.equal(s.homeowner.strikes.length, 2);
  assert.deepEqual(s.homeowner.strikes.map((x) => x.code), ["S-25", "S-25"]);
  assert.equal(s.homeowner.state, "active", "2 strikes: not yet restricted (S-02 needs 3)");
  assert.equal(s.tukang.strikes.length, 0);
  s = owner([ev("S-25", 2), ev("S-33", 1)]);
  assert.equal(s.homeowner.strikes.length, 3);
  assert.equal(s.homeowner.state, "restricted");
  // S-05 recovery: 3 clean jobs erase 1 strike, so 6 erase both strikes of S-25.
  const jobs = (n) => Array.from({ length: n }, (_, k) => NOW - 10 * DAY + k * 3600000);
  assert.equal(owner([ev("S-25", 20)], { cleanJobs: { homeowner: jobs(3) } }).homeowner.strikes.length, 1);
  assert.equal(owner([ev("S-25", 20)], { cleanJobs: { homeowner: jobs(6) } }).homeowner.strikes.length, 0);
  // Outside the 90-day window both lapse (S-04).
  assert.equal(owner([ev("S-25", 91)]).homeowner.strikes.length, 0);
});

test("A1: S-19 is a warning without evidence; chat evidence or a second report within 90 days is 1 strike", () => {
  let s = owner([ev("S-19", 3)]);
  assert.equal(s.homeowner.strikes.length, 0);
  assert.deepEqual(s.homeowner.warnings, [{ at: NOW - 3 * DAY, code: "S-19" }]);
  assert.equal(s.homeowner.kycRequired, false, "a warning is not a strike");
  assert.equal(s.homeowner.reasons.length, 1, "the report is recorded");
  s = owner([ev("S-19", 3, { evidence: true })]);
  assert.equal(s.homeowner.strikes.length, 1, "a report with chat evidence");
  assert.equal(s.homeowner.warnings.length, 0);
  s = owner([ev("S-19", 60), ev("S-19", 2)]);
  assert.equal(s.homeowner.strikes.length, 1, "the second report within 90 days");
  assert.equal(s.homeowner.strikes[0].at, NOW - 2 * DAY);
  assert.equal(s.homeowner.warnings.length, 1, "the first stays a warning");
  // A second report more than 90 days after the first is a first report again.
  s = SK.sanctionsOf({ events: [ev("S-19", 100), ev("S-19", 2)], now: NOW });
  assert.equal(s.homeowner.strikes.length, 0);
  assert.equal(s.tukang.strikes.length + s.tukang.warnings.length, 0, "service: the worker side is untouched");
});

test("A1: S-23 and S-30 are a warning first, 1 strike when repeated / continued", () => {
  for (const c of ["S-23", "S-30"]) {
    let s = owner([ev(c, 5)]);
    assert.equal(s.homeowner.strikes.length, 0, c);
    assert.equal(s.homeowner.warnings.length, 1, c);
    assert.equal(owner([ev(c, 5, { evidence: true })]).homeowner.strikes.length, 0, `${c}: evidence alone does not escalate`);
    s = owner([ev(c, 5), ev(c, 1)]);
    assert.equal(s.homeowner.strikes.length, 1, c);
    s = owner([ev(c, 9), ev(c, 5), ev(c, 1)]);
    assert.equal(s.homeowner.strikes.length, 2, `${c}: every repeat is a strike`);
    // Same timestamp: ordered by id, still exactly one warning and one strike.
    s = owner([{ ...ev(c, 1), id: "a" }, { ...ev(c, 1), id: "b" }]);
    assert.deepEqual([s.homeowner.warnings.length, s.homeowner.strikes.length], [1, 1], c);
  }
  // Repeats are counted per code: one S-23 and one S-30 are two warnings.
  const s = owner([ev("S-23", 4), ev("S-30", 2)]);
  assert.deepEqual([s.homeowner.warnings.length, s.homeowner.strikes.length], [2, 0]);
});

test("A1 property: the seven codes never touch the worker side and never close an account", () => {
  let a = 20261122;
  const r = () => ((a = (a * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let run = 0; run < 300; run++) {
    const events = Array.from({ length: 1 + Math.floor(r() * 7) }, (_, k) => ({
      id: `${run}-${k}`, code: SEVEN[Math.floor(r() * SEVEN.length)], side: "homeowner",
      at: NOW - Math.floor(r() * 120) * DAY, evidence: r() < 0.3,
    }));
    const s = owner(events);
    assert.equal(s.tukang.strikes.length, 0);
    assert.equal(s.tukang.state, "active");
    assert.notEqual(s.homeowner.state, "closed");
    assert.ok(["active", "restricted"].includes(s.homeowner.state));
    // Each event in the window is either a warning or adds its strikes (S-25: 2).
    const inWin = events.filter((e) => e.at > NOW - 90 * DAY);
    const most = inWin.reduce((n, e) => n + (e.code === "S-25" ? 2 : 1), 0);
    assert.ok(s.homeowner.strikes.length + s.homeowner.warnings.length <= most);
    assert.equal(s.homeowner.reasons.length, events.length);
  }
});

// ---- Rendering helpers (stub DOM, the demo account with both sides) ----

const R = await import(at("lib/router.js"));
await R.preload();
const A = await import(at("lib/auth.js"));
const ST = await import(at("lib/store.js"));
const I = await import(at("lib/i18n.js"));
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));
const FINAL = read("docs/keputusan-final-mytukang-v1.1-en.md");
const clear = () => { for (const k of Object.keys(store)) delete store[k]; };
const login = () => { clear(); A.requestOtp("081200001234"); return A.verifyOtp("123456"); };
const page = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };
const fill = (tpl, v) => Object.entries(v).reduce((s, [k, x]) => s.split(`{${k}}`).join(String(x)), tpl);
// Indonesian UI strings quoted in the Final ("..." (Indonesian UI string)).
const quoted = (s) => FINAL.includes(`"${s}"`) || FINAL.includes(`“${s}”`);

// ---- A2: no homeowner star rating; the fact record ----

const RV = await import(at("lib/review.js"));
const { DEMO_HOMEOWNER, DEMO_REPUTATION } = await import(at("data/account.js"));

test("A2: the record texts are the Final's AD-12 words", () => {
  assert.ok(quoted(fill(id["rec.paid"], { k: 9, n: 10 })), "Bayar tepat waktu 9 dari 10");
  assert.ok(quoted(fill(id["rec.meals"], { k: 8, n: 10 })), "8 dari 10 pekerjaan terakhir menyediakan makan");
  assert.ok(quoted(fill(id["rec.cancel"], { n: 1 })), "Membatalkan 1× dalam 90 hari");
  assert.ok(quoted(id["rec.new"]), "Pemilik baru — belum ada riwayat");
  for (const k of ["rec.paid", "rec.meals", "rec.cancel", "rec.new"]) assert.ok(en[k] && !/dari|pekerjaan|hari|Pemilik/.test(en[k]), k);
});

test("A2: ownerRecord counts facts over the last 10 jobs and cancellations inside 90 days; no star field", () => {
  const job = (k, extra = {}) => ({ date: `2026-${String(1 + (k % 11)).padStart(2, "0")}-${String(1 + k).padStart(2, "0")}`, paidOnTime: true, meals: true, ...extra });
  const jobs = Array.from({ length: 12 }, (_, k) => job(k, { paidOnTime: k !== 11, meals: k % 4 !== 0 }));
  const r = RV.ownerRecord({ jobs, cancellations: ["2026-11-01", "2026-06-01", "2026-12-30"] }, NOW);
  assert.deepEqual(Object.keys(r).sort(), ["cancellations", "jobs", "meals", "paidOnTime"]);
  assert.equal(r.jobs, 10, "the last 10 jobs");
  const last = [...jobs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  assert.equal(r.paidOnTime, last.filter((j) => j.paidOnTime).length);
  assert.equal(r.meals, last.filter((j) => j.meals).length);
  assert.equal(r.cancellations, 1, "only 1 Nov 2026 is inside the 90 days before 22 Nov 2026 (and not in the future)");
  assert.deepEqual(RV.ownerRecord({}, NOW), { jobs: 0, paidOnTime: 0, meals: 0, cancellations: 0 });
  assert.deepEqual(RV.ownerRecord(DEMO_HOMEOWNER, NOW), { jobs: 6, paidOnTime: 6, meals: 5, cancellations: 0 });
  assert.ok(!("homeowner" in DEMO_REPUTATION), "no homeowner star seed");
});

test("A2: Penilaian Pemilik shows the fact record, no homeowner star average; worker stars unchanged", () => {
  login();
  I.setLang("id");
  ST.setRole("homeowner");
  const h = page("#/account/ratings");
  const line = h.slice(h.indexOf('<li class="rec"'), h.indexOf("</li>", h.indexOf('<li class="rec"')));
  assert.ok(line.includes(id["rep.homeowner"]));
  for (const s of ["Bayar tepat waktu 6 dari 6", "5 dari 6 pekerjaan terakhir menyediakan makan", "Membatalkan 0× dalam 90 hari"]) assert.ok(line.includes(s), s);
  assert.ok(!/star|<strong>|dari 5 bintang|\d,\d/.test(line), "no star, no average on the homeowner line");
  assert.ok(!h.includes("4,8 dari 6") && !h.includes(`6 ${id["rep.reviews"]}`));
  // The tukang line keeps its stars, and the ratings the homeowner GAVE to tukang (worker stars) stay.
  const tk = h.slice(h.indexOf("</li>", h.indexOf('<li class="rec"')));
  assert.ok(tk.includes('class="ic star"') && tk.includes(`52 ${id["rep.reviews"]}`));
  assert.ok(h.includes(id["hp.ratingsTitle"]) && h.includes("<strong>4,7</strong>"));
  // The Akun row keeps its fact-based summary.
  assert.ok(page("#/account").includes("Dari tukang: 6 penilaian, berdasarkan kejadian nyata"));
  // The worker's Profil saya shows the same record on its homeowner line.
  ST.setRole("tukang");
  const w = page("#/account/work");
  assert.ok(w.includes("Bayar tepat waktu 6 dari 6") && !w.includes(`6 ${id["rep.reviews"]}`));
  // English: the same record in English.
  ST.setRole("homeowner");
  I.setLang("en");
  const e = page("#/account/ratings");
  assert.ok(e.includes("Paid on time 6 of 6") && e.includes("5 of the last 6 jobs provided meals") && e.includes("Cancelled 0× in 90 days"));
  I.setLang("id");
});

// ---- A4: the partner directory (§3.8) ----

const P = await import(at("data/partners.js"));

test("A4: 5 example partners in Bandung with example numbers; the label is exactly the Final's", () => {
  assert.equal(P.PARTNERS.length, 5);
  for (const p of P.PARTNERS) {
    assert.equal(p.city, "kota_bandung", p.id);
    assert.match(p.phone, /^\(022\) 0000-\d{4}$/, "an example number (subscriber part starts with 0000), not a real one");
    assert.ok(id["partner.name." + p.id] && en["partner.name." + p.id], p.id);
    assert.ok(id["partner.trade." + p.trade] && en["partner.trade." + p.trade], p.trade);
  }
  assert.equal(new Set(P.PARTNERS.map((p) => p.phone)).size, 5);
  assert.equal(id["partners.sim"], "SIMULASI — contoh tampilan, bukan mitra sungguhan");
  assert.ok(quoted(id["partners.sim"]));
  assert.ok(quoted(id["partners.empty"]), "Belum ada mitra di wilayah ini");
});

test("A4: the directory screen lists the 5 partners under the SIMULASI label; an empty region shows the Final text + an opening date", () => {
  login();
  I.setLang("id");
  ST.setRole("homeowner");
  let h = page("#/partners");
  assert.ok(h.includes(`<p class="callout warn sec" role="note" data-partners-sim><strong>SIMULASI — contoh tampilan, bukan mitra sungguhan</strong></p>`));
  assert.ok(h.includes(`<span class="sim">${id.sim}</span>`));
  assert.ok(h.includes('data-partners-list="5"'));
  assert.equal((h.match(/data-partner="/g) || []).length, 5);
  for (const p of P.PARTNERS) assert.ok(h.includes(p.phone) && h.includes(id["partner.name." + p.id]) && h.includes(id["partner.trade." + p.trade]), p.id);
  assert.ok(h.includes(id["city.kota_bandung"]));
  assert.ok(!/href="tel:/.test(h), "the example numbers are not dial links");
  assert.ok(els.top.innerHTML.includes(id["partners.title"]));
  h = page("#/partners?city=kab_bandung");
  assert.ok(h.includes(`<h2>Belum ada mitra di wilayah ini</h2>`));
  assert.ok(h.includes("Rencana dibuka: 1 Mar 2027") || h.includes("Rencana dibuka: 1 Maret 2027"), h.slice(h.indexOf("data-partners-empty"), h.indexOf("data-partners-empty") + 200));
  assert.ok(!h.includes("data-partner="));
  I.setLang("en");
  h = page("#/partners");
  assert.ok(h.includes("SIMULATION — example display, not real partners") && !/Mitra|Kontak|contoh|Belum/.test(h));
  I.setLang("id");
});

test("A4: the Tier 3 electrical referral (Listrik mati, Tier 3 card) points to the directory", () => {
  login();
  ST.setRole("homeowner");
  const h = page("#/power-out");
  const card = h.slice(h.indexOf(id["po.t3.title"]));
  assert.ok(card.includes(`<a class="btn quiet block" href="#/partners" data-po-partners>${id["po.t3.link"]}</a>`));
  assert.ok(h.indexOf('href="#/partners"') > h.indexOf(id["po.t3.title"]));
});
