// Booking, Scope gate, escrow simulation, chat BETA (spec .kiro/specs/booking-chat/).
// Run: node --test
// Property tests use the repo's seeded fast-check-style harness (mulberry32
// from stub-dom.mjs; fast-check is not installed: the repo has no package.json).
// Every property runs N = 200 iterations (minimum 100). SEED=<n> explores other seeds.
import { store, els, at, rng } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const E = await import(at("lib/escrow/index.js"));
const O = await import(at("lib/order.js"));
const CO = await import(at("lib/change-order.js"));
const S = await import(at("lib/scope.js"));
const F = await import(at("lib/chat/filter.js"));
const CH = await import(at("lib/chat.js"));
const BK = await import(at("lib/booking.js"));
const R = await import(at("lib/router.js"));
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const { lockedOn } = await import(at("lib/matching/calendar.js"));
const { availabilityOf } = await import(at("lib/availability.js"));
const { ORDER } = await import(at("lib/config.js"));
const { TUKANG, byId } = await import(at("data/tukang.js"));
const { AHSP } = await import(at("data/ahsp.js"));

const N = 200;
const r = rng(Number(process.env.SEED) || 20261120);
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const HOUR = 3600000;
const T0 = Date.UTC(2026, 10, 20, 2); // 20 Nov 2026, 09:00 WIB

const rightAnswers = (o) => Object.fromEntries(S.quizFor(o.scope).map((q) => [q.id, q.correct]));
const wrongAnswers = (o) => {
  const a = rightAnswers(o);
  const q = pick(S.quizFor(o.scope));
  a[q.id] = q.options.find((v) => v !== q.correct);
  return a;
};
// A direct order with a random tukang, days and (through an offer) a random price.
const randomOrder = (now = T0) => O.createOrder({ tukang: pick(TUKANG), now, days: int(1, 5) });
const GPSX = { lat: -6.94, lng: 107.58 };
const photo = (at) => ({ src: "data:image/jpeg;base64,AAAA", at, gps: { ...GPSX } });
// A change order priced by the system: extra team days x the locked day wages.
const coDays = (o, rupiah) => rupiah / Math.max(1, o.deal.persons.reduce((s, p) => s + p.dayWage, 0));
const paidOrder = (now = T0) => {
  let o = randomOrder(now);
  o = O.approveTukang(o, { now: now + 1 }).order;
  o = O.approveOwner(o, { now: now + 2, answers: rightAnswers(o) }).order;
  return O.payDeposit(o, { now: now + 3 }).order;
};

// Logged-in router for rendering checks.
A.requestOtp("0812 0000 1234");
A.verifyOtp("123456");
R.start();
const page = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };
const reset = () => { for (const k of ["bookings", "chats"]) delete store["mytukang:homeowner:" + k]; };

// Feature: booking-chat, Property 1: deposit never enabled before both approvals
test("Property 1: the deposit is never payable, nor its button enabled, before both approvals", () => {
  const ACTIONS = ["tukang", "ownerRight", "ownerWrong", "fund", "time", "pay", "pay", "cancel", "help"];
  for (let i = 0; i < N; i++) {
    let o = randomOrder();
    let now = T0;
    const steps = int(1, 12);
    for (let s = 0; s < steps; s++) {
      const a = pick(ACTIONS);
      now += int(0, 3) * HOUR;
      const before = o;
      let res = null;
      if (a === "tukang") res = O.approveTukang(o, { now, conflict: r() < 0.2 });
      if (a === "ownerRight") res = O.approveOwner(o, { now, answers: rightAnswers(o) });
      if (a === "ownerWrong") res = O.approveOwner(o, { now, answers: wrongAnswers(o) });
      if (a === "fund") res = E.fundStage(o, { n: 1, now });
      if (a === "time") { now += int(0, 60) * HOUR; o = O.sweep(o, now); }
      if (a === "pay") res = O.payDeposit(o, { now });
      if (a === "cancel" && r() < 0.3) res = O.cancelOrder(o, { now });
      if (a === "help") res = O.requestHelp(o, { now });
      if (a === "ownerWrong") assert.equal(res.ok, false, "a wrong answer never approves");
      if (res) o = res.order;
      if (a === "pay" && res.ok && !res.replay) {
        assert.ok(O.bothApproved(before), "paid without both approvals");
        assert.equal(before.escrow.state, "MENUNGGU_DEPOSIT");
      }
      if (O.canPayDeposit(o)) assert.ok(o.approvals.tukang && o.approvals.owner);
      if (!O.bothApproved(o)) assert.equal(O.canPayDeposit(o), false);
      if (E.depositPaid(o.escrow)) assert.ok(o.escrow.log.some((l) => l.to === "MENUNGGU_DEPOSIT"), "deposit without the gate");
    }
    // What the screen shows for this order (rendered, not only the rule).
    if (i % 2 === 0) {
      reset();
      // Deadlines pushed far out, so the router's sweep keeps the state under test.
      const far = Number.MAX_SAFE_INTEGER;
      BK.saveBooking({ ...o, due: { ...o.due, tukang: far, owner: far, deposit: o.due.deposit && far } });
      const html = page("#/booking/" + o.id);
      const btn = /<button type="button" class="btn block" data-action="to-escrow"( disabled)?/.exec(html);
      if (["DRAFT", "MENUNGGU_DEPOSIT"].includes(o.escrow.state)) {
        // K-09 (combined fix session 2, owner brief): while an approval is missing the bar shows
        // a waiting status instead of a disabled button; the button exists only after both.
        assert.equal(Boolean(btn), O.canPayDeposit(o), `deposit button iff both approved (${o.escrow.state})`);
        assert.ok(!btn || !btn[1], "never a disabled deposit button");
        assert.equal(html.includes("data-gate-wait="), !O.canPayDeposit(o), "waiting status iff the gate is open");
        const esc = page("#/escrow/" + o.id);
        assert.equal(/data-action="pay" disabled/.test(esc), !O.bothApproved(o));
      } else assert.ok(!btn || btn[1], "no enabled deposit button after the gate");
    }
  }
  reset();
});

// Feature: booking-chat, Property 2: no transition outside the allowed state edges
// The edges as written in Keputusan Final v1.1 §2.9 (its table), independent of lib/escrow/.
// There is no IN_PROGRESS -> DISPUTED: disputes open from SUBMITTED (or NEGOSIASI).
const SPEC_EDGES = new Set(["DRAFT>MENUNGGU_DEPOSIT", "DRAFT>CANCELLED", "MENUNGGU_DEPOSIT>HELD", "MENUNGGU_DEPOSIT>CANCELLED",
  "MENUNGGU_DEPOSIT>EXPIRED", "HELD>IN_PROGRESS", "HELD>CANCELLED", "IN_PROGRESS>SUBMITTED",
  "IN_PROGRESS>LINGKUP_TIDAK_DAPAT_DILAKSANAKAN", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN>REFUNDED",
  "SUBMITTED>RELEASED", "SUBMITTED>DISPUTED", "SUBMITTED>NEGOSIASI", "NEGOSIASI>SUBMITTED", "NEGOSIASI>DISPUTED",
  "RELEASED>PAID", "RELEASED>HELD", "PAID>RETENSI_DITAHAN", "RETENSI_DITAHAN>RELEASED",
  "DISPUTED>RESOLVED_RELEASE", "DISPUTED>RESOLVED_REFUND", "DISPUTED>RESOLVED_SPLIT", "CANCELLED>REFUNDED",
  // P12 (F-18): the one automatic payout retry after a failed transfer (guarded below).
  "HELD>RELEASED"]);
const allowed = (from, to) => SPEC_EDGES.has(`${from}>${to}`);
// P12 guards on top of the edges: the retry needs its reason; only the mediator
// decides a dispute (§2.9 "Mediator") and the mediator makes no other move.
const guard = (from, to, by, reason) => (from === "HELD" && to === "RELEASED" ? reason === "payout_retry" : true)
  && ((from === "DISPUTED" && String(to).startsWith("RESOLVED_")) === (by === "mediator"));

test("Property 2: only the allowed edges are accepted; every audit entry is an edge with who and when", () => {
  const ALL = [...E.STATES, "PENDING", "", "held", null];
  assert.equal(E.STATES.length, 17);
  for (const st of ["NEGOSIASI", "RETENSI_DITAHAN", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"]) assert.ok(E.STATES.includes(st), st);
  assert.equal(E.canMove("IN_PROGRESS", "DISPUTED"), false, "no dispute from IN_PROGRESS");
  for (const a of E.STATES) for (const b of E.STATES) assert.equal(E.canMove(a, b), allowed(a, b), `${a} -> ${b}`);
  for (let i = 0; i < N; i++) {
    // Single moves from every state to any target.
    const from = pick(E.STATES);
    const to = pick(ALL);
    const e = { ...E.newEscrow({ deposit: 1000 }), state: from };
    const by = pick(E.ACTORS);
    const reason = from === "HELD" && to === "RELEASED" && r() < 0.5 ? "payout_retry" : undefined;
    const res = E.transition(e, to, { by, at: T0, reason });
    assert.equal(res.ok, allowed(from, to) && guard(from, to, by, reason), `${from} -> ${to} by ${by}`);
    if (!res.ok) assert.equal(res.escrow, e, "a refused move leaves the escrow untouched");
    // Random walks.
    let w = E.newEscrow();
    for (let s = 0, n = int(1, 15); s < n; s++) {
      const target = r() < 0.6 && E.EDGES[w.state].length ? pick(E.EDGES[w.state]) : pick(ALL);
      const actor = r() < 0.1 ? "stranger" : pick(E.ACTORS);
      const why = w.state === "HELD" && target === "RELEASED" && r() < 0.5 ? "payout_retry" : undefined;
      const next = E.transition(w, target, { by: actor, at: T0 + s, reason: why });
      assert.equal(next.ok, allowed(w.state, target) && actor !== "stranger" && guard(w.state, target, actor, why));
      w = next.escrow;
    }
    w.log.forEach((l, k) => {
      assert.ok(allowed(l.from, l.to), `logged ${l.from} -> ${l.to}`);
      assert.ok(E.ACTORS.includes(l.by) && Number.isFinite(l.at));
      if (k > 0) assert.equal(w.log[k - 1].to, l.from, "log is one chain");
    });
    assert.equal(w.state, w.log.length ? w.log[w.log.length - 1].to : "DRAFT");
    // Whole orders: every logged transition of the order flow is an edge.
    const o = paidOrder();
    const end = pick([O.startOrder, O.cancelOrder])(o, { now: T0 + 10 }).order;
    assert.ok(end.escrow.log.every((l) => allowed(l.from, l.to) && E.ACTORS.includes(l.by) && Number.isFinite(l.at)));
    assert.equal(end.status, E.statusOfState(end.escrow.state));
  }
});

// Feature: booking-chat, Property 3: idempotency-key replay never moves money twice
test("Property 3: replaying an idempotency key never moves money twice", () => {
  const KINDS = Object.keys(E.MOVES);
  for (let i = 0; i < N; i++) {
    let e = E.newEscrow();
    const keys = Array.from({ length: int(1, 6) }, (_, k) => "k" + k);
    for (let s = 0, n = int(1, 25); s < n; s++) {
      const mv = { key: pick(keys), kind: pick(KINDS), amount: int(-5, 400) * 1000, at: T0 + s };
      const known = E.hasKey(e, mv.key);
      const res = E.applyMove(e, mv);
      if (known) {
        assert.ok(res.ok && res.replay, "a known key is a replay");
        assert.equal(res.escrow, e, "replay changes nothing");
      }
      e = res.escrow;
      assert.equal(new Set(e.ledger.map((m) => m.key)).size, e.ledger.length, "one row per key");
      assert.equal(e.held, E.heldOf(e.ledger), "balance equals the rows");
      assert.ok(e.held >= 0, "never negative");
    }
    // Order level: the deposit, a top-up and a cancellation replayed.
    let o = paidOrder();
    for (let k = 0; k < int(1, 4); k++) o = O.payDeposit(o, { now: T0 + 20 }).order;
    assert.equal(E.sumOf(o.escrow, "deposit"), o.escrow.deposit);
    const p = CO.propose(o, { by: "tukang", description: "extra", basis: { days: coDays(o, int(1, 10) * 1000) }, photos: [photo(T0 + 21)], minutes: 30, now: T0 + 21 });
    if (p.ok) {
      o = CO.approve(p.order, { id: p.order.changeOrders[0].id, by: "owner", now: T0 + 22 }).order;
      const once = CO.fund(o, { id: o.changeOrders[0].id, now: T0 + 23 }).order;
      const again = CO.fund(once, { id: o.changeOrders[0].id, now: T0 + 24 });
      assert.equal(again.ok, false);
      assert.equal(again.order, once);
      // Even a direct replay of the top-up key moves nothing.
      const c0 = once.changeOrders[0];
      const raw = E.applyMove(once.escrow, { key: `${o.id}:topup:${c0.id}`, kind: "topup", amount: c0.price + c0.fee, at: T0 + 25 });
      assert.ok(raw.replay && raw.escrow === once.escrow);
      assert.equal(E.sumOf(once.escrow, "topup"), c0.price + c0.fee, "the top-up is the price + the fee on its wage part");
      o = once;
    }
    const c = O.cancelOrder(o, { now: T0 + 26 });
    if (c.ok) {
      const keys2 = c.order.escrow.ledger.map((m) => m.key);
      assert.equal(new Set(keys2).size, keys2.length);
      assert.equal(c.order.escrow.held, 0, "cancel moves out exactly what was held");
      assert.equal(O.cancelOrder(c.order, { now: T0 + 27 }).ok, false);
    }
  }
});

// Feature: booking-chat, Property 4: change orders never exceed deal price + 50%
test("Property 4: change orders never take the total above the deal price + 50%", () => {
  for (let i = 0; i < N; i++) {
    let o = paidOrder();
    // P8: work starts with at least one before photo (spec completion-review A1).
    if (r() < 0.5) o = O.startOrder(E.fundStage(o, { n: 1, now: T0 + 4 }).order, { now: T0 + 5, before: [photo(T0 + 5)] }).order;
    const limit = o.deal.price + Math.floor((o.deal.price * ORDER.changeOrders.capPct) / 100);
    for (let s = 0, n = int(1, 14); s < n; s++) {
      const a = pick(["propose", "propose", "approve", "fund", "reject"]);
      const by = pick(["owner", "tukang"]);
      const id = o.changeOrders.length ? pick(o.changeOrders).id : "none";
      if (a === "propose") {
        const price = r() < 0.3 ? int(1, 49) * 1000 : int(1, Math.max(2, Math.round(o.deal.price / 1000))) * 1000;
        const next = CO.propose(o, { by, description: "extra " + s, basis: { days: coDays(o, price) }, photos: r() < 0.9 ? [photo(T0 + 10 + s)] : [], minutes: int(0, 120), now: T0 + 10 + s });
        if (next.ok) assert.ok(next.order.changeOrders.at(-1).photos.length >= 1, "a photo is on every change-order record");
        o = next.order;
      }
      if (a === "approve") o = CO.approve(o, { id, by, now: T0 + 10 + s }).order;
      if (a === "fund") o = CO.fund(o, { id, now: T0 + 10 + s }).order;
      if (a === "reject") o = CO.reject(o, { id, by, now: T0 + 10 + s }).order;
      assert.ok(CO.committed(o) <= CO.capOf(o.deal), "committed within the cap");
      assert.ok(o.deal.price + CO.fundedSum(o) <= limit, `deal + change orders above ${limit}`);
      assert.equal(o.total, CO.dealTotal(o));
      const funded = o.changeOrders.filter((c) => c.status === "funded");
      assert.equal(E.sumOf(o.escrow, "topup"), funded.reduce((t, c) => t + c.price + c.fee, 0), "every funded change order is in escrow with its fee");
      for (const c of o.changeOrders) assert.ok(c.fee <= Math.round((c.labour * 10) / 100), "fee at most 10% of the wage part");
    }
  }
});

// Feature: booking-chat, Property 5: phone numbers never render in chat before deposit
test("Property 5: phone numbers never render in the chat before the deposit", () => {
  const WORDS = { id: ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"], en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"] };
  const TO_DIGIT = Object.fromEntries([...WORDS.id.map((w, d) => [w, d]), ...WORDS.en.map((w, d) => [w, d]), ["kosong", 0]]);
  const FILLER = ["halo", "pak", "bisa", "hubungi", "saya", "di", "nomor", "ini", "ya", "call", "me", "at", "makasih", "besok", "pagi", "oke"];
  const caseOf = (w) => (r() < 0.2 ? w.toUpperCase() : r() < 0.2 ? w[0].toUpperCase() + w.slice(1) : w);
  const SEPS = [" ", "-", ".", "", "  ", " - "];
  const toDigits = (text) => text.toLowerCase().split(/([a-z]+)/).map((p) => (p in TO_DIGIT ? String(TO_DIGIT[p]) : p)).join("").replace(/\D/g, "");
  reset();
  const o = O.bookOrder({ tukang: byId("t13"), now: Date.now() });
  for (let i = 0; i < N; i++) {
    const sub = Array.from({ length: int(8, 11) }, () => int(0, 9)).join("");
    const nat = "8" + sub.slice(1); // national significant number: 8xx...
    const prefix = pick(["0", "+62", "62", "+62 ", "", "0"]);
    const raw = prefix.replace(/\s/g, "") + nat;
    const lang = pick(["id", "en"]);
    const wordP = pick([0, 0.3, 1]);
    // Group the digits with random separators, some digits spelled out.
    const chars = [...(prefix.startsWith("+") ? raw.slice(1) : raw)];
    let out = prefix.startsWith("+") ? "+" : "";
    let group = int(2, 4);
    chars.forEach((c, k) => {
      const word = r() < wordP;
      out += word ? caseOf(WORDS[lang][Number(c)]) : c;
      if (k < chars.length - 1) {
        group -= 1;
        const nextWord = word || r() < wordP;
        if (group === 0 || word || nextWord) { out += word || nextWord ? pick([" ", " - ", ", "]) : pick(SEPS); group = int(2, 4); }
      }
    });
    const text = [...Array.from({ length: int(0, 4) }, () => pick(FILLER)), out, ...Array.from({ length: int(0, 3) }, () => pick(FILLER))].join(" ");
    const from = pick(["owner", "tukang"]);
    const m = CH.send(o.id, { from, text, now: Date.now() + i });
    for (const lng of ["id", "en"]) {
      I.setLang(lng);
      const html = page("#/chat/" + o.id);
      const li = html.slice(html.indexOf(`data-msg="${m.id}"`), html.indexOf("</li>", html.indexOf(`data-msg="${m.id}"`)));
      const body = (/<p>([^<]*)<\/p>/.exec(li) || ["", ""])[1];
      assert.ok(!html.includes(out), `raw number rendered: ${out}`);
      assert.ok(!toDigits(body).includes(nat), `digits rendered: ${text} -> ${body}`);
      assert.equal(F.scan(body).phones.length, 0, body);
      // Direction C (mockup chat.html): the warning is a .callout.warn on the message.
      assert.ok(li.includes('<p class="callout warn" role="note" data-chat-warn>'), "flagged message carries the warning");
      assert.ok(!page("#/chat").includes(out), "list preview masked too");
    }
    I.setLang("id");
  }
  // After the deposit the numbers show, and so does the tukang's (demo) contact number.
  const now = Date.now();
  assert.ok(O.approveTukangNow(o.id, now).ok && O.approveOwnerNow(o.id, rightAnswers(o), now).ok && O.payDepositNow(o.id, now).ok);
  const last = CH.getThread(o.id).filter((m) => m.from !== "system").at(-1);
  const after = page("#/chat/" + o.id);
  assert.ok(after.includes(last.text.replace(/&/g, "&amp;")), "revealed after the deposit");
  assert.ok(after.includes("0812-0000-0013"));
  reset();
});

// ---- Units ------------------------------------------------------------------

// Keputusan Final v1.1 A-01, A-02, BH-03, E-21 (repair R2, Task 2).
test("Unit: deposit = 40% of team wages + escrow materials, max Rp1.500.000, NO minimum; <= Rp500.000 full escrow", () => {
  const d = (base, extra = {}) => E.depositFor({ base, buyerPrice: base + 1000, ...extra });
  assert.equal(d(1_000_000).deposit, 400_000);
  assert.equal(d(10_000_000).deposit, 1_500_000, "max Rp1.500.000");
  assert.deepEqual([d(500_000).deposit, d(500_000).full], [501_000, true], "<= Rp500.000: the whole buyer price into escrow");
  assert.equal(d(500_001).deposit, 200_000);
  assert.equal(ORDER.deposit.min, undefined, "the invented minimum is gone from config");
  // No minimum: with the full-escrow rule switched off a small base gives 40%, never Rp150.000.
  assert.equal(E.depositFor({ base: 200_000, buyerPrice: 220_000 }, { ...ORDER.deposit, fullEscrowMax: 0 }).deposit, 80_000);
  assert.equal(E.depositFor({ base: 0 }).deposit, 0);
  // The base: team wages + Channel B materials; not the fee, not transport, not Channel A materials.
  assert.equal(E.depositBaseOf({ teamWage: 660_000, escrowMaterials: 450_000 }), 1_110_000);
  assert.equal(E.depositFor({ base: 1_110_000, buyerPrice: 1_256_000 }).deposit, 444_000, "Final §2.2 worked example: DP Rp444.000");
  assert.equal(E.depositFor({ base: 1_890_000, buyerPrice: 2_109_000 }).deposit, 756_000, "Final §2.10 worked example: DP Rp756.000");
  for (let i = 0; i < N; i++) {
    const base = int(1, 20_000) * 1000;
    const buyer = base + int(0, 500) * 1000;
    const x = E.depositFor({ base, buyerPrice: buyer });
    assert.ok(x.full ? x.deposit === buyer : x.deposit === Math.min(1_500_000, Math.round(base * 0.4)));
  }
  // An order: the platform fee, transport and Channel A materials are not in the base.
  const o = O.createOrder({ tukang: byId("t13"), now: T0, days: 3 });
  assert.equal(o.deal.depositBase, o.deal.teamWage + o.deal.escrowMaterials);
  assert.ok(o.deal.fee > 0 && o.deal.depositBase < o.deal.buyerPrice);
});

test("Unit: cumulative deposit per address (E-21): active jobs summed for the threshold and the cap", () => {
  // Two small jobs at one address: alone each would be full escrow; together > Rp500.000 they are one package.
  assert.ok(E.depositFor({ base: 300_000, buyerPrice: 330_000 }).full);
  const b = E.depositFor({ base: 300_000, buyerPrice: 330_000, others: [{ base: 300_000, deposit: 0 }] });
  assert.equal(b.full, false, "the address total 600.000 is above the full-escrow limit");
  assert.equal(b.deposit, 240_000, "40% of the package 600.000");
  // The cap applies cumulatively: the address already carries Rp1.400.000 of deposits.
  const c = E.depositFor({ base: 2_000_000, buyerPrice: 2_200_000, others: [{ base: 3_500_000, deposit: 1_400_000 }] });
  assert.equal(c.deposit, 100_000, "only what the Rp1.500.000 package cap still allows");
  const z = E.depositFor({ base: 2_000_000, buyerPrice: 2_200_000, others: [{ base: 4_000_000, deposit: 1_500_000 }] });
  assert.equal(z.deposit, 0, "cap reached: no deposit; Stage 1 is funded by the top-up alone");
  // A Rp0 deposit still opens HELD, and Stage 1 must be topped up before the start.
  let o = O.createOrder({ tukang: byId("t13"), now: T0, days: 2, ctx: { others: [{ base: 4_000_000, deposit: 1_500_000 }] } });
  assert.equal(o.escrow.deposit, 0);
  o = O.approveOwner(O.approveTukang(o, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = O.payDeposit(o, { now: T0 + 3 }).order;
  assert.equal(o.escrow.state, "HELD");
  assert.ok(E.depositPaid(o.escrow) && o.escrow.ledger.length === 0);
  assert.equal(O.startOrder(o, { now: T0 + 4, before: [photo(T0 + 4)] }).error, "unfunded");
  // Order level: completed + paid and ended jobs never enter the base.
  reset();
  const x = byId("t13");
  const first = O.bookOrder({ tukang: x, days: 1 });
  assert.deepEqual(O.orderContext(O.ownerIdNow()).others.map((q) => q.id), [first.id]);
  O.cancelOrderNow(first.id);
  assert.deepEqual(O.orderContext(O.ownerIdNow()).others, [], "a cancelled job is not active");
  reset();
});

// Keputusan Final v1.1 A-05, A-06, A-07, §2.1 point 4 (repair R2, Task 1).
test("Unit: platform fee 10% of the team wage, cap Rp500.000, 0% on a first job; buyer price computed once", () => {
  assert.equal(E.feeFor(660_000), 66_000, "Final §2.2 example: fee Rp66.000");
  assert.equal(E.feeFor(990_000), 99_000, "Final §2.10 example: fee Rp99.000");
  assert.equal(E.feeFor(10_000_000), 500_000, "cap Rp500.000 per order");
  assert.equal(E.feeFor(660_000, { firstJob: true }), 0, "a new homeowner's first job");
  assert.equal(E.feeFor(1_000_000, { used: 450_000 }), 50_000, "a change order shares the per-order cap");
  for (let i = 0; i < N; i++) {
    const o = O.createOrder({ tukang: pick(TUKANG), now: T0 + i, days: int(1, 6), ctx: { firstJob: r() < 0.3 } });
    const d = o.deal;
    assert.equal(d.fee, d.firstJob ? 0 : Math.min(500_000, Math.round(d.teamWage * 0.1)));
    assert.equal(d.buyerPrice, d.price + d.fee);
    assert.equal(o.money.buyerPrice, d.buyerPrice);
    assert.equal(o.money.sellerPayout, d.price, "seller payout = the deal price (tukang 0%)");
    assert.ok(Object.isFrozen(o.money));
    assert.equal(o.stages.reduce((t, s) => t + s.fee, 0), d.fee, "the fee is spread over the stages");
  }
  // The first job of a new homeowner, from storage: 0% once, then 10%.
  reset();
  const one = O.bookOrder({ tukang: byId("t13") });
  assert.equal(one.deal.fee, 0);
  const two = O.bookOrder({ tukang: byId("t14"), now: Date.now() + 3 });
  assert.ok(two.deal.fee > 0, "the waiver is used once");
  reset();
  // Never recomputed: the money flow leaves o.money untouched.
  let o = paidOrder();
  const before = o.money;
  o = E.fundStage(o, { n: 1, now: T0 + 4 }).order;
  o = O.startOrder(o, { now: T0 + 5, before: [photo(T0 + 5)] }).order;
  assert.equal(o.money, before);
  // The booking screen shows the real fee (no "Not decided yet").
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const html = page("#/book/t13");
    assert.ok(/data-book-fee="\d+"/.test(html), "fee amount rendered");
    assert.ok(!/Belum diputuskan|Not decided yet/.test(html));
  }
  I.setLang("id");
  reset();
});

test("Unit: a missed approval deadline auto-cancels the order and releases the calendar lock", () => {
  const x = byId("t13");
  const o = O.createOrder({ tukang: x, now: T0 });
  assert.equal(O.sweep(o, T0 + 24 * HOUR), o, "on the deadline: still open");
  const late = O.sweep(o, T0 + 24 * HOUR + 1);
  assert.equal(late.escrow.state, "CANCELLED");
  assert.equal(late.status, "cancelled");
  assert.deepEqual(late.escrow.log.at(-1), { by: "system", at: T0 + 24 * HOUR + 1, from: "DRAFT", to: "CANCELLED", reason: "approval_timeout_tukang" });
  assert.equal(late.escrow.ledger.length, 0, "no money moved");
  // The tukang approved (lock on); the homeowner never does.
  const locked = O.approveTukang(o, { now: T0 + HOUR }).order;
  assert.ok(locked.lock && lockedOn(x, locked.date, { bookings: [locked] }), "approval sets the calendar lock");
  assert.equal(O.sweep(locked, T0 + 30 * HOUR), locked, "owner still inside 48 h");
  const gone = O.sweep(locked, T0 + 48 * HOUR + 1);
  assert.equal(gone.escrow.state, "CANCELLED");
  assert.equal(gone.escrow.log.at(-1).reason, "approval_timeout_owner");
  assert.ok(!gone.lock && !lockedOn(x, gone.date, { bookings: [gone] }), "lock released");
  assert.equal(O.approveOwner(locked, { now: T0 + 48 * HOUR + 1, answers: rightAnswers(locked) }).error, "late");
  // Both approved, deposit not paid in 24 h: EXPIRED, lock released.
  const gate = O.approveOwner(locked, { now: T0 + 2 * HOUR, answers: rightAnswers(locked) }).order;
  assert.equal(gate.escrow.state, "MENUNGGU_DEPOSIT");
  const exp = O.sweep(gate, T0 + 26 * HOUR + 1);
  assert.equal(exp.escrow.state, "EXPIRED");
  assert.ok(!exp.lock && !lockedOn(x, exp.date, { bookings: [exp] }));
  assert.equal(O.payDeposit(gate, { now: T0 + 26 * HOUR + 1 }).error, "late");
});

test("Unit: de minimis path (< Rp50.000 AND < 15 min) is 1 tap; others need approval then top-up", () => {
  const o = paidOrder();
  const held = o.escrow.held;
  const small = CO.propose(o, { by: "tukang", description: "One more nail", basis: { days: coDays(o, 40_000) }, photos: [photo(T0 + 10)], minutes: 10, now: T0 + 10 }).order;
  const c = small.changeOrders[0];
  assert.ok(c.deMinimis && c.status === "noted", "price " + c.price);
  assert.equal(small.total, o.total, "no effect before approval");
  assert.equal(CO.approve(small, { id: c.id, by: "tukang", now: T0 + 11 }).ok, false, "the tukang cannot approve his own note");
  const tapped = CO.approve(small, { id: c.id, by: "owner", now: T0 + 11 }).order;
  assert.equal(tapped.changeOrders[0].status, "funded", "1 tap approves and tops up");
  assert.equal(tapped.escrow.held, held + c.price + c.fee);
  assert.equal(tapped.total, o.total + c.price + c.fee);
  // Boundaries: exactly Rp50.000 or 15 minutes is not de minimis.
  assert.ok(!CO.isDeMinimis(50_000, 5) && !CO.isDeMinimis(10_000, 15) && CO.isDeMinimis(49_999, 14));
  const big = CO.propose(tapped, { by: "tukang", description: "Extra wall", basis: { days: coDays(o, 60_000) }, photos: [photo(T0 + 12)], minutes: 90, now: T0 + 12 }).order;
  const b = big.changeOrders[1];
  assert.equal(b.status, "proposed");
  const ok = CO.approve(big, { id: b.id, by: "owner", now: T0 + 13 }).order;
  assert.equal(ok.changeOrders[1].status, "approved");
  assert.equal(ok.total, tapped.total, "approved but not funded: no effect yet");
  const funded = CO.fund(ok, { id: b.id, now: T0 + 14 }).order;
  assert.equal(funded.changeOrders[1].status, "funded");
  assert.equal(funded.escrow.held, held + c.price + c.fee + b.price + b.fee);
  // Before the deposit there are no change orders.
  assert.equal(CO.propose(randomOrder(), { by: "tukang", description: "x", basis: { days: 1 }, photos: [photo(T0)], minutes: 1, now: T0 }).error, "state");
});

// Keputusan Final v1.1 D-11, D-12, §2.8 (repair R2, Task 10).
test("Unit: change-order price is calculated by the system (AHSP or locked rates), photo mandatory, safety type pauses work", () => {
  const o = paidOrder();
  // No free-typed price: a typed price is ignored, only a basis prices a change.
  assert.equal(CO.propose(o, { by: "tukang", description: "x", price: 1, photos: [photo(T0 + 1)], minutes: 5, now: T0 + 1 }).error, "basis");
  assert.equal(CO.propose(o, { by: "tukang", description: "x", basis: { days: 1 }, photos: [], minutes: 5, now: T0 + 1 }).error, "photo", "a photo is mandatory");
  const day = CO.propose(o, { by: "tukang", description: "x", basis: { days: 1 }, photos: [photo(T0 + 1)], minutes: 60, now: T0 + 1 }).order.changeOrders[0];
  assert.equal(day.price, o.deal.persons.reduce((t, p) => t + p.dayWage, 0), "1 team day at the locked rates");
  assert.equal(day.fee, Math.min(500_000 - o.deal.fee, Math.round(day.labour * 0.1)), "fee on the wage part, sharing the order cap");
  // AHSP basis (Final §2.8: the price comes from AHSP + rates).
  const item = AHSP.items.find((i) => i.labour?.length && i.materials?.length).code;
  const x = CO.priceChange(o.deal, { code: item, volume: 4 }, { today: "2026-11-20" });
  assert.ok(x && x.labour > 0 && x.price === x.labour + x.materials, "AHSP " + item);
  assert.equal(CO.priceChange(o.deal, { code: "nope", volume: 4 }), null);
  // Safety change order: a separate type, work pauses 72 h without penalty.
  const s0 = CO.propose(o, { by: "tukang", kind: "safety", description: "Frayed cable", photos: [photo(T0 + 2)], minutes: 0, now: T0 + 2 }).order;
  const sc = s0.changeOrders.at(-1);
  assert.equal(sc.kind, "safety");
  assert.equal(sc.status, "safety");
  assert.equal(s0.pause.until, T0 + 2 + 72 * HOUR);
  assert.ok(E.isPaused(s0, T0 + 3) && !E.isPaused(s0, T0 + 2 + 72 * HOUR));
  assert.equal(CO.endPause(s0, T0 + 2 + 72 * HOUR).pause.endedAt, T0 + 2 + 72 * HOUR);
});

test("Unit: cancellation follows Keputusan Final (free before deposit; split after)", () => {
  const o = O.createOrder({ tukang: byId("t13"), now: T0, days: 1 });
  const free = O.cancelOrder(o, { now: T0 + 1 }).order;
  assert.equal(free.escrow.state, "CANCELLED");
  assert.equal(free.escrow.ledger.length, 0);
  const held = 1_000_000;
  const split = (h) => E.cancelSplit({ held, dayWage: 300_000, hoursBefore: h });
  assert.equal(split(49).band, "free");
  assert.equal(split(49).refund, held);
  assert.deepEqual([split(30).band, split(30).forfeit, split(30).platform, split(30).team], ["mid", 100_000, 10_000, 90_000], "mid band: 90/10 too (B-12)");
  assert.deepEqual([split(10).band, split(10).forfeit, split(10).platform, split(10).team], ["late", 200_000, 20_000, 180_000]);
  assert.equal(E.cancelSplit({ held: 50_000, dayWage: 300_000, hoursBefore: 1 }).forfeit, 50_000, "never above the money held");
  assert.equal(E.cancelSplit({ held, dayWage: 900_000, hoursBefore: 1 }, { ...ORDER.cancel, lateMax: 900_000 }).platform, 50_000, "platform share capped");
  // After the deposit: CANCELLED -> REFUNDED with one row per movement.
  const p = paidOrder();
  const c = O.cancelOrder(p, { now: O.startMs(p) - 10 * HOUR }).order;
  assert.equal(c.escrow.state, "REFUNDED");
  assert.equal(c.cancel.band, "late");
  assert.equal(E.sumOf(c.escrow, "refund") + E.sumOf(c.escrow, "forfeit_team") + E.sumOf(c.escrow, "forfeit_platform"), p.escrow.held);
});

test("Unit: the tukang's approval is refused on a day that is already locked (no double booking)", () => {
  reset();
  const x = byId("t14");
  const date = BK.addDays(BK.isoDay(Date.now()), 5);
  const a = O.bookOrder({ tukang: x, date });
  const b = O.bookOrder({ tukang: x, date, now: Date.now() + 5 });
  assert.equal(lockedOn(x, date, { bookings: BK.getBookings() }), false, "no lock before approval");
  assert.ok(O.approveTukangNow(a.id).ok);
  assert.ok(lockedOn(x, date, { bookings: BK.getBookings() }), "approval locks the date");
  assert.equal(O.approveTukangNow(b.id).error, "booked");
  O.cancelOrderNow(a.id);
  assert.ok(O.approveTukangNow(b.id).ok, "free again after the cancel");
  reset();
});

// Keputusan Final v1.1 §3.4, G-04, D-03 (repair R2, Task 11).
test("Unit: chat never changes the price; Tawar harga is bounded by the median before booking and never re-plans", () => {
  reset();
  const x = byId("t13");
  const o = O.bookOrder({ tukang: x });
  CH.send(o.id, { text: "Deal Rp100.000 saja ya, sudah sepakat" });
  CH.simulateReply(o.id);
  assert.equal(O.getOrder(o.id).total, o.total);
  // No offer on a booked order: the rate locked when the tukang was chosen.
  assert.equal(O.makeOffer, undefined);
  assert.equal(O.answerOffer, undefined);
  const b = O.offerBounds(o.deal);
  assert.equal(b.min, Math.ceil(o.deal.median * 0.7), "the floor is 70% of the MEDIAN");
  assert.equal(b.max, Math.floor(o.deal.median * 2));
  // Below 70% of the median is never accepted, even if both agree.
  assert.equal(O.bookOrder({ tukang: x, offer: b.min - 1000, now: Date.now() + 7 }), null);
  assert.equal(O.createOrder({ tukang: x, now: T0, offer: b.min - 1000 }).deal.blocked, "offer");
  const at = O.bookOrder({ tukang: x, offer: b.min, now: Date.now() + 9 });
  assert.equal(at.deal.teamWage, b.min);
  assert.equal(at.scope.price.total, at.deal.buyerPrice);
  // The stage plan is frozen at booking: no later step re-plans it.
  const plan = JSON.stringify(at.stages.map((s) => s.amount));
  assert.ok(O.approveTukangNow(at.id).ok && O.approveOwnerNow(at.id, rightAnswers(at)).ok);
  assert.equal(JSON.stringify(O.getOrder(at.id).stages.map((s) => s.amount)), plan);
  reset();
});

// Keputusan Final v1.1 §3.7 (repair R2, Task 11): the anti-bypass warning carries the full fixed text.
test("Unit: the anti-bypass warning on the booking and chat screens is the Final's sentence", () => {
  reset();
  const o = O.bookOrder({ tukang: byId("t13") });
  const sentence = "Pekerjaan yang dibayar di luar aplikasi tidak dilindungi escrow, tidak bergaransi, tidak bisa dimediasi, dan tidak menambah rating Anda.";
  assert.equal(I.t("bypass.warning"), sentence);
  for (const h of ["#/book/t13", "#/booking/" + o.id, "#/chat/" + o.id]) assert.ok(page(h).includes(sentence), h);
  I.setLang("en");
  assert.ok(page("#/chat/" + o.id).includes("cannot be mediated, and does not add to your rating"));
  I.setLang("id");
  reset();
});

test("Unit: paying the deposit makes the tukang Working on the start date (JK-04)", () => {
  // P12: a tukang who is not off by seed (a random pick could land on a seeded day off / homecoming).
  let o = O.createOrder({ tukang: byId("t13"), now: T0, days: 2 });
  o = O.approveOwner(O.approveTukang(o, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = O.payDeposit(o, { now: T0 + 3 }).order;
  const x = byId(o.tukangId);
  assert.equal(availabilityOf(x, { bookings: [o], today: BK.addDays(o.date, -1) }).state, "available");
  assert.equal(availabilityOf(x, { bookings: [o], today: o.date }).state, "working");
  const unpaid = O.createOrder({ tukang: x, now: T0 });
  assert.equal(availabilityOf(x, { bookings: [unpaid], today: unpaid.date }).state, "available");
});

test("Unit: chat filter flags numbers (digits and words) and off-app keywords, not prices", () => {
  for (const s of ["0812-3456-7890", "+62 812 3456 7890", "6281234567890", "nol delapan satu dua tiga empat lima enam tujuh delapan", "zero eight one two 3456 7890", "022-7654321"]) {
    assert.equal(F.scan(s).phones.length, 1, s);
  }
  for (const s of ["Rp1.500.000", "harga 15.000.000.000", "dua hari lagi", "3 x 4 m", "jam 08.00"]) assert.equal(F.scan(s).phones.length, 0, s);
  assert.deepEqual(F.scan("WA aja, transfer ke rekening saya").keywords, ["WA", "transfer", "rekening"]);
  assert.deepEqual(F.scan("WhatsApp me").keywords, ["WhatsApp"]);
  assert.equal(F.scan("kawan baik").flagged, false);
});

// Keputusan Final v1.1 §3.1 (repair R2, Task 8).
test("Unit: the Scope has the 11 parts of the Final (with the daily schedule and safety) and 3 questions", () => {
  const o = O.createOrder({ tukang: byId("t13"), now: T0 });
  assert.deepEqual(S.PARTS, ["tasks", "notIncluded", "materials", "team", "schedule", "price", "completion", "warranty", "changeRules", "dailySchedule", "safety"]);
  for (const p of S.PARTS) assert.ok(o.scope[p], p);
  assert.equal(o.scope.dailySchedule.days, "mon_sat");
  assert.ok(o.scope.safety.checklist.includes("ppe_basic"));
  reset();
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const html = page("#/book/t13");
    for (let n = 1; n <= 11; n++) assert.ok(html.includes(`>${n}. `), `part ${n} rendered (${lang})`);
    assert.ok(!html.includes(">12. "));
  }
  I.setLang("id");
  reset();
  assert.equal(S.quizFor(o.scope).length, 3);
  assert.ok(S.quizPassed(o.scope, rightAnswers(o)));
  assert.ok(!S.quizPassed(o.scope, wrongAnswers(o)));
  assert.equal(o.money.buyerPrice, o.total);
  assert.equal(o.money.sellerPayout, o.deal.price);
});

// Keputusan Final v1.1 B-10..B-15, A-19 (repair R2, Task 7).
test("Unit: cancellation split per band: 90/10 at EVERY tier, exactly 24 h is the <24 h tier, proportional team split", () => {
  const held = 1_000_000;
  const pick5 = (x) => [x.band, x.forfeit, x.platform, x.team, x.refund];
  // B-14: > 48 h free; > 24 h up to and including 48 h mid; 24 h or less late (exactly 24 h = late).
  assert.equal(E.cancelBand(48.01), "free");
  assert.equal(E.cancelBand(48), "mid");
  assert.equal(E.cancelBand(24.01), "mid");
  assert.equal(E.cancelBand(24), "late", "exactly 24 hours falls in the <24 hours tier");
  assert.equal(E.cancelBand(0), "late");
  // Mid band: 50% of one day's team wage, max Rp100.000, split 90/10 (B-12).
  for (const h of [24.5, 30, 47.9, 48]) {
    assert.deepEqual(pick5(E.cancelSplit({ held, dayWage: 300_000, hoursBefore: h })), ["mid", 100_000, 10_000, 90_000, 900_000], `${h} h`);
  }
  assert.deepEqual(pick5(E.cancelSplit({ held, dayWage: 150_000, hoursBefore: 36 })), ["mid", 75_000, 7_500, 67_500, 925_000]);
  // Late band: one day's team wage, max Rp200.000, split 90/10, platform cap Rp50.000 (B-13, A-19).
  assert.deepEqual(pick5(E.cancelSplit({ held, dayWage: 150_000, hoursBefore: 10 })), ["late", 150_000, 15_000, 135_000, 850_000], "Final A-19 example 150.000");
  assert.deepEqual(pick5(E.cancelSplit({ held, dayWage: 300_000, hoursBefore: 24 })), ["late", 200_000, 20_000, 180_000, 800_000], "Final A-19 example 200.000");
  const capped = E.cancelSplit({ held: 2_000_000, dayWage: 900_000, hoursBefore: 2 }, { ...ORDER.cancel, lateMax: 900_000 });
  assert.deepEqual(pick5(capped), ["late", 900_000, 50_000, 850_000, 1_100_000], "10% would be 90.000: capped");
  // The team share is split proportionally between tukang and kenek (§3.6; Final §2.5 example).
  const sh = E.cancelSplit({ held, dayWage: 330_000, hoursBefore: 10, weights: { tk1: 200_000, kn1: 130_000 } });
  assert.deepEqual(sh.shares, { tk1: 109_091, kn1: 70_909 }, "Final §2.5: worker ±109.000, helper ±71.000");
  assert.equal(sh.shares.tk1 + sh.shares.kn1, sh.team);
  // Ghosting / arrival forfeits (B-15) use the same 90/10 split with the cap.
  assert.deepEqual(E.splitForfeit(300_000), { forfeit: 300_000, platform: 30_000, team: 270_000 });
  assert.deepEqual(E.splitForfeit(800_000), { forfeit: 800_000, platform: 50_000, team: 750_000 });
  // Free band: nothing forfeited.
  assert.deepEqual(pick5(E.cancelSplit({ held, dayWage: 300_000, hoursBefore: 49 })), ["free", 0, 0, 0, held]);
  // Order level: every tier with a forfeit writes the platform row and one team row per person.
  for (let i = 0; i < 50; i++) {
    const o = paidOrder();
    const c = O.cancelOrder(o, { now: O.startMs(o) - int(1, 48 * 60) * 60000 });
    if (!c.ok || !c.order.cancel.forfeit) continue;
    assert.ok(c.order.escrow.ledger.some((m) => m.kind === "forfeit_platform"), c.order.cancel.band);
    assert.ok(c.order.cancel.platform <= ORDER.cancel.platformMax);
    const team = c.order.escrow.ledger.filter((m) => m.kind === "forfeit_team");
    assert.deepEqual(team.map((m) => m.to).sort(), o.deal.persons.map((p) => p.id).filter((k) => c.order.cancel.shares[k] > 0).sort(), "one row per person");
  }
});

// Keputusan Final v1.1 B-10 (repair R2, Task 7): the worker-cancellation path.
test("Unit: a tukang cancelling unilaterally = full refund to the homeowner + 1 strike", () => {
  const o = paidOrder();
  const c = O.cancelOrder(o, { now: T0 + 10, by: "tukang" });
  assert.ok(c.ok);
  assert.equal(c.order.escrow.state, "REFUNDED");
  assert.equal(E.sumOf(c.order.escrow, "refund"), o.escrow.held, "everything held goes back");
  assert.equal(E.sumOf(c.order.escrow, "forfeit_team") + E.sumOf(c.order.escrow, "forfeit_platform"), 0, "no money penalty");
  assert.deepEqual(c.order.cancel.strike, { tukangId: o.tukangId, at: T0 + 10, kind: "worker_cancel", rule: "B-10" });
  assert.equal(O.strikesOf([c.order], o.tukangId).length, 1);
  // Not before the tukang committed (approved the Scope).
  assert.equal(O.cancelOrder(randomOrder(), { now: T0, by: "tukang" }).error, "state");
});

// Repair R2, Task 7: one money model only.
test("Unit: the legacy parallel quote model is retired (no 100%-held, no 24 h full refund)", async () => {
  const { BOOKING } = await import(at("lib/config.js"));
  assert.equal(BOOKING.heldPercent, undefined);
  assert.equal(BOOKING.fullRefundHours, undefined);
  assert.equal(BK.quote, undefined);
  assert.equal(BK.advance, undefined);
});

// Keputusan Final v1.1 DB-01 (repair R2, Task 12).
test("Unit: no demo fallback: an unmapped job cannot be booked; it shows the not-yet-verified path", async () => {
  const PO = await import(at("lib/posting.js"));
  const post = { id: "jx", job: "wall_crack", trade: "masonry", ahsp: null, estimate: { totalMid: 999_000, days: 1, team: 1 }, answers: { pay: "daily" }, survey: { required: false } };
  assert.equal(PO.canBook(post), false);
  assert.equal(PO.postTotal(post), null, "the demo estimate is never a price");
});
