// P12 residuals (spec .kiro/specs/p12-residuals/). Run: node --test
// Units + money-invariant properties for transport (D-07), Tier 2 booking
// (EL-01), borongan overrun (G-11), materials auto-approve (K-6), payout retry
// (F-18), the strike ladder (B-27) and the mediation decision (§2.9, §3.13).
// Property tests use the repo's seeded harness (mulberry32 from stub-dom.mjs).
// Numbers are written out from Keputusan Final v1.1, independent of lib/config.js.
import { at, rng, els } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const O = await import(at("lib/order.js"));
const C = await import(at("lib/completion.js"));
const E = await import(at("lib/escrow/index.js"));
const S = await import(at("lib/scope.js"));
const TR = await import(at("lib/pricing/transport.js"));
const EN = await import(at("lib/pricing/engine.js"));
const BG = await import(at("lib/borongan.js"));
const MAT = await import(at("lib/materials.js"));
const ST = await import(at("lib/strikes.js"));
const MT = await import(at("lib/matching/index.js"));
const BK = await import(at("lib/booking.js"));
const R = await import(at("lib/router.js"));
await R.preload();
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const { TUKANG, byId } = await import(at("data/tukang.js"));
const PO = await import(at("pages/power-out.js"));
A.requestOtp("0812 0000 0000");
A.verifyOtp("123456");
const page = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };

const N = 200;
const r = rng(Number(process.env.SEED) || 20261122);
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const HOUR = 3600000;
const DAY = 24 * HOUR;
const T0 = Date.UTC(2026, 10, 20, 2); // 20 Nov 2026, 09:00 WIB
const shot = (t) => ({ src: "data:image/jpeg;base64,AAAA", at: t, gps: { lat: -6.9406, lng: 107.5776 } });
const rightAnswers = (o) => Object.fromEntries(S.quizFor(o.scope).map((q) => [q.id, q.correct]));
const sum = (o, kind) => o.escrow.ledger.filter((m) => m.kind === kind).reduce((s, m) => s + m.amount, 0);

// Money identity of every escrow: funded == released + returned + held; never negative.
const closes = (o, label = "") => {
  const m = E.moneyOf(o);
  assert.ok(o.escrow.held >= 0, `${label} held >= 0`);
  assert.equal(E.heldOf(o.escrow.ledger), o.escrow.held, `${label} held = rows`);
  assert.equal(m.funded, m.released + m.returned + m.held, `${label} funded = released + returned + held`);
};

// A job with a team of 1 tukang + 1 kenek over `days` (the Final §2.2 shape).
const teamJob = (pay = "daily", days = 2) => ({ id: "jp12", trade: "painting", answers: { pay }, workClass: { class: "medium" },
  ahsp: { tier: "standard", result: { team: { tukang: 1, kenek: 1, days, size: 2 }, wages: { tukang: { mid: 200_000 }, kenek: { mid: 130_000 } },
    labour: { daily: { mid: 330_000 * days }, borongan: { mid: 330_000 * days } }, roles: [{ role: "tukang", cost: { mid: 200_000 * days } }, { role: "kenek", cost: { mid: 130_000 * days } }],
    transport: { amount: null }, goodsTotal: { standard: 450_000 }, parts: [], materials: [], equipment: [] } } });

const paid = (o, t = T0) => {
  o = O.approveOwner(O.approveTukang(o, { now: t + 1 }).order, { now: t + 2, answers: rightAnswers(o) }).order;
  return E.fundStage(O.payDeposit(o, { now: t + 3 }).order, { n: 1, now: t + 4 }).order;
};
const started = (o, t) => C.startWork(o, { now: t, before: [shot(t)] }).order;
const throughStages = (o, t) => {
  for (let n = 1; n < E.lastStageNo(o); n++) {
    o = E.submitStageProof(o, { n, now: t, photos: [shot(t)] }).order;
    o = E.confirmStage(o, { n, now: t }).order;
    o = E.fundStage(o, { n: n + 1, now: t }).order;
    o = E.startStage(o, { n: n + 1, now: t }).order;
  }
  return o;
};
const handover = (o, t) => C.submitCompletion(throughStages(o, t), { now: t, after: o.work.before.map((b) => ({ beforeId: b.id, ...shot(t), sameAngle: true })), checks: C.checklistOf(o), note: "Selesai." });

// ---- R1 Transport (D-07) ------------------------------------------------------------
test("Unit: transport D-07: Rp2.000/km per person per day, first 2 km free, max Rp100.000", () => {
  assert.equal(TR.transportPerDay(0), 0);
  assert.equal(TR.transportPerDay(2), 0, "the first 2 km are free");
  assert.equal(TR.transportPerDay(2.5), 1000);
  assert.equal(TR.transportPerDay(12), 20_000, "Final §2.2: Rp20.000 per person per day");
  assert.equal(TR.transportPerDay(52), 100_000, "the cap is reached at 52 km");
  assert.equal(TR.transportPerDay(400), 100_000, "never above Rp100.000");
  assert.equal(TR.transportPerDay(NaN), 0, "unknown distance: not counted");
  assert.deepEqual(TR.transportOf({ km: 12, persons: 2, days: 2 }).amount, 80_000, "Final §2.2: Rp20.000 x 2 people x 2 days");
});

test("Property: transport is per person per day, outside the deposit and fee bases, and reaches every payout row", () => {
  for (let i = 0; i < N; i++) {
    const tk = pick(TUKANG);
    const days = int(1, 4);
    const o = O.createOrder({ tukang: tk, now: T0, post: r() < 0.5 ? teamJob(r() < 0.5 ? "daily" : "borongan", days) : null, days });
    const d = o.deal;
    const per = d.transportRule.perDay;
    assert.ok(per >= 0 && per <= 100_000);
    for (const p of d.persons) assert.equal(p.transport, per * d.days, "each person: per day x days");
    assert.equal(d.transport, per * d.days * d.persons.length);
    assert.equal(d.depositBase, d.teamWage + d.escrowMaterials, "transport is not in the deposit base (A-01)");
    assert.ok(d.fee <= Math.round(d.teamWage * 0.10), "the fee is on team wages only (A-05)");
    assert.equal(d.price, d.teamWage + d.transport + d.escrowMaterials, "transport is in the deal price");
    const planned = o.stages.reduce((s, st) => s + Object.values(st.transport).reduce((a, v) => a + v, 0), 0);
    assert.equal(planned, d.transport, "the stage plan carries all of it");
  }
});

test("Unit: the estimate carries the D-07 rule (no tukang yet), and the booking shows its own provisional transport line", () => {
  const x = EN.priceAhsp({ parts: [{ code: "3.6.1.8", volume: 9 }], ahsp: { items: [{ code: "3.6.1.8", unit: "m2", labour: [{ name: "Tukang", coef: 0.1 }], materials: [], equipment: [] }] }, prices: [], wages: { tukang: { low: 1, mid: 1, high: 1 } }, team: 2, today: "2026-11-20" });
  assert.equal(x.transport.amount, null, "no amount before a tukang is chosen");
  assert.deepEqual(x.transport.rule, { perKm: 2000, freeKm: 2, max: 100_000, provisional: true });
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const html = page("#/book/t07");
    assert.match(html, /data-transport="\d+"/, `${lang}: transport line on the booking`);
    assert.ok(html.includes(I.t("tr.provisional")), `${lang}: labelled provisional`);
  }
  I.setLang("id");
});

// ---- R2 Tier 2 electrical (EL-01..EL-08) -------------------------------------------------
test("Unit: a certified Tier 2 electrician in Kota Bandung; #/power-out books them end to end", () => {
  const list = PO.certifiedTukang();
  assert.ok(list.length >= 1 && list.every((x) => x.city === "kota_bandung" || x.areas.includes("kota_bandung")));
  PO.setAnswer("inside");
  const html = page("#/power-out");
  assert.ok(html.includes(`href="#/book/${list[0].id}?job=power_out"`), "a booking action per certified tukang");
  assert.ok(html.includes("data-po-limited"), "fewer than 5: the limited-availability label stays (§3.8)");
  const book = page(`#/book/${list[0].id}?job=power_out`);
  assert.ok(book.includes("data-tier2") && book.includes('data-action="confirm-booking"'), "the normal booking confirmation, bookable");
  let o = O.createOrder({ tukang: list[0], now: T0, skill: "electrical", trade: "electrical", job: "power_out" });
  assert.equal(o.deal.warrantyDays, 30, "EL-04: 30 days for Tier 2");
  assert.equal(o.deal.blocked, null);
  o = handover(started(paid(o), T0 + HOUR), T0 + 2 * HOUR).order;
  o = C.confirmCompletion(o, { now: T0 + 3 * HOUR, checks: C.checklistOf(o) }).order;
  assert.ok(E.DONE_STATES.includes(o.escrow.state), "paid out");
  closes(o, "tier2");
  PO.setAnswer(null);
});

// ---- R3 Borongan overrun (G-11) -----------------------------------------------------------------
test("Unit: G-11 overrun: §2.10 worked example, grace, cap", () => {
  const ex = BG.overrunOf({ price: 2_109_000, endIso: "2026-11-23", doneIso: "2026-11-26" });
  assert.equal(ex.days, 2, "3 days late - 1 grace = 2");
  assert.equal(ex.amount, 21_090, "2 x 0,5% x Rp2.109.000");
  assert.equal(ex.cap, 105_450, "5% cap");
  assert.equal(BG.overrunOf({ price: 2_109_000, endIso: "2026-11-23", doneIso: "2026-11-24" }).amount, 0, "inside the grace");
  assert.equal(BG.overrunOf({ price: 2_109_000, endIso: "2026-11-23", doneIso: "2026-12-30" }).amount, 105_450, "capped at 5%");
  assert.equal(BG.overrunOf({ price: 2_109_000, endIso: "2026-11-23", doneIso: "2026-11-26", extraDays: 2 }).amount, 0, "days the homeowner caused extend the deadline");
});

test("Property: the overrun penalty comes off the lead tukang's final payout only and goes back to the homeowner", () => {
  for (let i = 0; i < 60; i++) {
    const days = int(1, 4);
    let o = O.createOrder({ tukang: byId("t13"), now: T0, post: teamJob(r() < 0.8 ? "borongan" : "daily", days), days });
    o = started(paid(o), T0 + HOUR);
    const end = o.scope.schedule.end;
    const late = int(0, 15);
    const t = Date.UTC(...end.split("-").map((v, k) => (k === 1 ? Number(v) - 1 : Number(v)))) + late * DAY + 3 * HOUR;
    o = handover(o, t).order;
    const ov = o.completion.overrun;
    if (o.deal.pay !== "borongan") assert.equal(ov, null, "daily: never");
    const N_ = E.lastStageNo(o);
    const st = E.stageOf(o, N_);
    const lead = Object.keys(st.wages)[0];
    const plan = E.payoutOf(o, N_).people;
    o = C.confirmCompletion(o, { now: t + HOUR, checks: C.checklistOf(o) }).order;
    const rows = o.escrow.ledger.filter((m) => m.key.startsWith(`${o.id}:stage:${N_}:release:`));
    const due = ov ? ov.amount : 0;
    const taken = Math.min(due, plan[lead]);
    assert.equal(rows.find((m) => m.to === lead).amount, plan[lead] - taken, "lead minus the penalty");
    for (const m of rows.filter((x) => x.to !== lead && x.to !== "store")) assert.equal(m.amount, plan[m.to], "the kenek is never cut (G-16)");
    assert.equal(o.escrow.ledger.filter((m) => m.key === `${o.id}:overrun`).reduce((a, m) => a + m.amount, 0), taken, "refunded to the homeowner");
    if (ov && ov.amount) assert.ok(ov.amount <= Math.round(o.money.buyerPrice * 0.05));
    closes(o, "overrun");
  }
});

// ---- R4 Materials auto-approve (K-6) ----------------------------------------------------------------
test("Unit: K-6 a shopping list or receipt auto-approves after 12 hours of homeowner silence; no money moves", () => {
  let o = paid(O.createOrder({ tukang: byId("t13"), now: T0, days: 2 }));
  const before = o.escrow;
  const a = MAT.submitMaterials(o, { kind: "list", items: ["Cat tembok 5 kg", "Kuas"], amount: 350_000, now: T0 + HOUR });
  assert.ok(a.ok);
  o = a.order;
  const m = MAT.materialsOf(o)[0];
  assert.equal(m.dueAt, T0 + HOUR + 12 * HOUR);
  assert.equal(O.sweep(o, m.dueAt - 1).materialRequests[0].status, "waiting", "not before 12 hours");
  const swept = O.sweep(o, m.dueAt + 5 * HOUR);
  assert.equal(swept.materialRequests[0].status, "auto_approved");
  assert.equal(swept.materialRequests[0].decidedAt, m.dueAt, "approved AT the deadline");
  assert.equal(MAT.decideMaterials(o, { id: m.id, approve: true, now: m.dueAt }).ok, false, "late");
  const yes = MAT.decideMaterials(o, { id: m.id, approve: false, now: m.dueAt - 1 });
  assert.equal(yes.order.materialRequests[0].status, "rejected");
  assert.equal(swept.escrow, before, "approval moves no money");
  assert.equal(MAT.submitMaterials(O.createOrder({ tukang: byId("t13"), now: T0 }), { kind: "list", items: ["x"], amount: 1000, now: T0 }).ok, false, "not before the deposit");
  assert.equal(MAT.submitMaterials(o, { kind: "receipt", items: [], amount: 1000, now: T0 }).ok, false, "items needed");
});

test("Unit: K-6 countdown shown to both sides (order decision, tukang view, chat), id + en", () => {
  const id = "p12mat";
  let o = paid(O.createOrder({ tukang: byId("t13"), now: Date.now() - HOUR, days: 2 }));
  o = { ...o, id, due: { ...o.due, deposit: Number.MAX_SAFE_INTEGER } };
  o = MAT.submitMaterials(o, { kind: "receipt", items: ["Semen 2 sak"], amount: 120_000, now: Date.now() }).order;
  BK.saveBooking(o);
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const order = page("#/booking/" + id);
    assert.ok(order.includes("data-decision-mat"), `${lang}: the homeowner's decision card`);
    assert.ok(order.includes('data-side="owner"') && order.includes('data-side="tukang"'), `${lang}: both sides see the countdown`);
    assert.ok(page("#/chat/" + id).includes("data-mat-countdown"), `${lang}: chat`);
  }
  I.setLang("id");
});

// ---- R5 Payout failure + one retry (F-18) ---------------------------------------------------------------
test("Unit: F-18 a failed payout returns to HELD; one automatic retry after the account update", () => {
  let o = started(paid(O.createOrder({ tukang: byId("t13"), now: T0, post: teamJob("daily", 3), days: 3 })), T0 + HOUR);
  o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  o = { ...o, sim: { failNextPayout: true } };
  o = E.confirmStage(o, { n: 1, now: T0 + 3 * HOUR }).order;
  let s1 = E.stageOf(o, 1);
  assert.equal(s1.state, "HELD");
  assert.equal(s1.log.at(-1).reason, "payout_failed");
  assert.equal(E.paidTo(o.escrow, "tk1"), 0, "the money is back in escrow");
  closes(o, "failed");
  assert.equal(E.retryPayout(o, 1, { at: T0 + 4 * HOUR }).error, "account", "no retry before the account update");
  assert.equal(E.transition(s1, "RELEASED", { by: "system", at: T0, reason: "other" }).ok, false, "HELD -> RELEASED only as the retry");
  o = E.updatePayoutAccount(o, { n: 1, now: T0 + 5 * HOUR }).order;
  s1 = E.stageOf(o, 1);
  assert.ok(["PAID", "RETENSI_DITAHAN"].includes(s1.state), s1.state);
  assert.ok(s1.log.some((l) => l.from === "HELD" && l.to === "RELEASED" && l.reason === "payout_retry"));
  assert.ok(E.paidTo(o.escrow, "tk1") > 0);
  assert.equal(E.updatePayoutAccount(o, { n: 1, now: T0 + 6 * HOUR }).ok, false, "nothing waits any more");
  closes(o, "retried");
  // A second failure: no further automatic retry.
  let f = started(paid(O.createOrder({ tukang: byId("t13"), now: T0, post: teamJob("daily", 3), days: 3 })), T0 + HOUR);
  f = E.submitStageProof(f, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  f = E.confirmStage({ ...f, sim: { failNextPayout: true } }, { n: 1, now: T0 + 3 * HOUR }).order;
  f = E.updatePayoutAccount({ ...f, sim: { failNextPayout: true } }, { n: 1, now: T0 + 4 * HOUR }).order;
  assert.equal(E.stageOf(f, 1).state, "HELD", "failed again");
  assert.equal(E.updatePayoutAccount(f, { n: 1, now: T0 + 5 * HOUR }).error, "retried", "only ONE automatic retry");
  closes(f, "twice");
});

test("Unit: F-18 on the last stage the order follows: RELEASED -> HELD, then the retry pays it", () => {
  let o = started(paid(O.createOrder({ tukang: byId("t13"), now: T0, days: 1 })), T0 + HOUR);
  o = handover(o, T0 + 2 * HOUR).order;
  o = C.confirmCompletion({ ...o, sim: { failNextPayout: true } }, { now: T0 + 3 * HOUR, checks: C.checklistOf(o) }).order;
  assert.equal(o.escrow.state, "HELD");
  assert.ok(C.payoutFailed(o));
  assert.equal(C.startWork(o, { now: T0 + 4 * HOUR, before: [shot(T0)] }).ok, false, "never restarts the work");
  assert.equal(O.cancelPreview(o, T0 + 4 * HOUR), null, "no cancellation of finished work");
  o = C.updatePayout(o, { n: E.lastStageNo(o), now: T0 + 5 * HOUR }).order;
  assert.ok(E.DONE_STATES.includes(o.escrow.state), o.escrow.state);
  assert.ok(o.retention && o.reviews, "retention record and reviews once paid");
  closes(o, "last");
});

test("Property: random payout failures and retries keep the money closed", () => {
  for (let i = 0; i < N; i++) {
    let o = started(paid(O.createOrder({ tukang: pick(TUKANG.filter((x) => x.base)), now: T0, post: teamJob("daily", int(1, 4)), days: 2 })), T0 + HOUR);
    let t = T0 + 2 * HOUR;
    for (let n = 1; n < E.lastStageNo(o); n++) {
      o = E.submitStageProof(o, { n, now: t, photos: [shot(t)] }).order;
      o = E.confirmStage({ ...o, sim: { failNextPayout: r() < 0.5 } }, { n, now: t }).order;
      if (r() < 0.7) o = E.updatePayoutAccount({ ...o, sim: { failNextPayout: r() < 0.3 } }, { n, now: t + 1 }).order;
      o = E.fundStage(o, { n: n + 1, now: t }).order;
      o = E.startStage(o, { n: n + 1, now: t + 2 }).order;
      closes(o, "mid");
      t += HOUR;
    }
    o = handover(o, t).order;
    o = C.confirmCompletion({ ...o, sim: { failNextPayout: r() < 0.5 } }, { now: t + HOUR, checks: C.checklistOf(o) }).order;
    if (C.payoutFailed(o) && r() < 0.7) o = C.updatePayout(o, { n: E.lastStageNo(o), now: t + 2 * HOUR }).order;
    closes(o, "end");
    for (const s of o.stages) assert.ok(s.log.filter((l) => l.reason === "payout_retry").length <= 1, "at most one retry per stage");
  }
});

// ---- R6 Strike ladder (B-27) ----------------------------------------------------------------------------
test("Unit: B-27 ladder: warning, then -0,10 for 30 days + 3-day bar, then 14-day bar + review", () => {
  const s1 = { at: T0 };
  const s2 = { at: T0 + 10 * DAY };
  const s3 = { at: T0 + 20 * DAY };
  const one = ST.ladderOf([s1], T0 + HOUR);
  assert.deepEqual([one.step, one.warning, one.demotion, one.barUntil], [1, true, null, null]);
  const two = ST.ladderOf([s1, s2], s2.at + HOUR);
  assert.equal(two.demotion.amount, 0.10);
  assert.equal(two.demotion.until, s2.at + 30 * DAY, "Final B-27: 30 days");
  assert.equal(two.barUntil, s2.at + 3 * DAY);
  assert.equal(ST.ladderOf([s1, s2], s2.at + 4 * DAY).barUntil, null, "the 3-day bar ends");
  const three = ST.ladderOf([s1, s2, s3], s3.at + HOUR);
  assert.equal(three.barUntil, s3.at + 14 * DAY);
  assert.ok(three.review);
  assert.equal(ST.ladderOf([s1], T0 + 91 * DAY).count, 0, "strikes count inside 90 days");
});

test("Unit: B-27 effects where strikes are recorded: matching bars and demotes, booking refuses", () => {
  const tk = byId("t13");
  const strikeOrder = (k) => ({ id: "s" + k, tukangId: tk.id, cancel: { strike: { tukangId: tk.id, at: T0 + k * HOUR, kind: "worker_cancel" } } });
  const job = { id: "jx", skills: ["painting"], risks: [], location: { lat: -6.9406, lng: 107.5776 }, date: "2026-11-28", days: 1, cls: "light" };
  const now = T0 + 3 * HOUR;
  const base = { today: "2026-11-20", now, bookings: [], offIds: [], notAFit: [] };
  assert.equal(MT.checkTukang(tk, job, base).pass, true);
  const two = { ...base, bookings: [strikeOrder(1), strikeOrder(2)] };
  assert.equal(MT.checkTukang(tk, job, two).reason, "barred", "2nd strike: no new jobs for 3 days");
  const after = { ...two, now: T0 + 4 * DAY };
  assert.equal(MT.checkTukang(tk, job, after).pass, true, "after the bar");
  const i0 = MT.inputsFor(tk, job, { ...base, now: T0 + 4 * DAY });
  const i1 = MT.inputsFor(tk, job, after);
  assert.equal(i1.demotion, 0.10);
  assert.ok(MT.scoreOf(i1) <= MT.scoreOf(i0) - 0.0999 || MT.scoreOf(i1) === 0, "ranking -0,10");
  const o = O.createOrder({ tukang: tk, now, ctx: O.orderContext("owner", { orders: two.bookings, tukangId: tk.id, now }) });
  assert.equal(o.deal.blocked, "barred");
  assert.equal(O.createOrder({ tukang: tk, now: T0 + 4 * DAY, ctx: O.orderContext("owner", { orders: two.bookings, tukangId: tk.id, now: T0 + 4 * DAY }) }).deal.blocked, null);
});

// ---- R7 Mediation ---------------------------------------------------------------------------------------------
const disputed = (seedOutcomeDays = 3) => {
  let o = started(paid(O.createOrder({ tukang: byId("t13"), now: T0, post: teamJob("daily", seedOutcomeDays), days: seedOutcomeDays })), T0 + HOUR);
  o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  return C.raiseDispute(o, { by: "owner", reason: "quality", photos: [shot(T0 + 3 * HOUR)], now: T0 + 3 * HOUR, n: 1 }).order;
};

test("Unit: mediation release / split / refund move only the frozen stage money", () => {
  for (const outcome of ["release", "split", "refund"]) {
    const o = disputed();
    const s = E.stageOf(o, 1);
    const kenekEarly = s.dispute.released.kn1;
    assert.equal(E.resolveStage(o, { n: 1, outcome, at: T0 + 4 * HOUR }).ok, true);
    assert.equal(E.transition(s, "RESOLVED_RELEASE", { by: "owner", at: T0 }).ok, false, "only the mediator decides");
    const x = C.resolveDispute(o, { n: 1, outcome, share: 0.5, at: T0 + 4 * HOUR }).order;
    const st = E.stageOf(x, 1);
    assert.equal(st.state, { release: "RESOLVED_RELEASE", split: "RESOLVED_SPLIT", refund: "RESOLVED_REFUND" }[outcome]);
    assert.equal(E.paidTo(x.escrow, "kn1"), kenekEarly, "the kenek is not paid twice");
    const q = { release: 1, split: 0.5, refund: 0 }[outcome];
    const gross = s.wages.tk1 + s.transport.tk1;
    assert.equal(E.paidTo(x.escrow, "tk1"), Math.round(gross * q) - Math.round(s.retention.tk1 * q), `${outcome}: tukang share minus retention`);
    assert.equal(st.retentionHeld, s.retention.kn1 + Math.round(s.retention.tk1 * q), "retention stays held");
    assert.equal(x.escrow.state, "IN_PROGRESS", "a mid stage: the job goes on");
    assert.ok(E.isSettled(st), "the next stage may start");
    closes(x, outcome);
  }
});

test("Property: any mediation outcome on any stage keeps the money closed; the last stage ends the order", () => {
  for (let i = 0; i < N; i++) {
    const days = int(1, 4);
    let o = started(paid(O.createOrder({ tukang: pick(TUKANG.filter((x) => x.base)), now: T0, post: teamJob("daily", days), days })), T0 + HOUR);
    const last = r() < 0.5;
    if (last) o = handover(o, T0 + 2 * HOUR).order;
    else o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
    const n = last ? E.lastStageNo(o) : 1;
    if (!E.canDisputeStage(o, n, T0 + 3 * HOUR)) continue;
    o = C.raiseDispute(o, { by: pick(["owner", "tukang"]), reason: "quality", photos: [shot(T0 + 3 * HOUR)], now: T0 + 3 * HOUR, n }).order;
    const outcome = pick(["release", "split", "refund"]);
    const x = C.resolveDispute(o, { n, outcome, share: pick([0.25, 0.5, 0.75]), at: T0 + 4 * HOUR }).order;
    assert.ok(String(E.stageOf(x, n).state).startsWith("RESOLVED_"));
    closes(x, "mediated");
    if (E.isLast(o, n)) {
      assert.equal(x.escrow.state, E.stageOf(x, n).state, "the order follows its last stage");
      const later = O.sweep(x, x.retention.until + DAY);
      assert.equal(later.escrow.held, 0, "the retention is released after the warranty");
      closes(later, "after warranty");
    }
  }
});
