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
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const { lockedOn } = await import(at("lib/matching/calendar.js"));
const { availabilityOf } = await import(at("lib/availability.js"));
const { ORDER } = await import(at("lib/config.js"));
const { TUKANG, byId } = await import(at("data/tukang.js"));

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
const paidOrder = (now = T0) => {
  let o = randomOrder(now);
  o = O.approveTukang(o, { now: now + 1 }).order;
  o = O.approveOwner(o, { now: now + 2, answers: rightAnswers(o) }).order;
  return O.payDeposit(o, { now: now + 3 }).order;
};

// Logged-in router for rendering checks.
A.requestOtp("0812 0000 0000");
A.verifyOtp("123456");
R.start();
const page = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };
const reset = () => { for (const k of ["bookings", "chats"]) delete store["mytukang:homeowner:" + k]; };

// Feature: booking-chat, Property 1: deposit never enabled before both approvals
test("Property 1: the deposit is never payable, nor its button enabled, before both approvals", () => {
  const ACTIONS = ["tukang", "ownerRight", "ownerWrong", "offer", "answer", "time", "pay", "pay", "cancel", "help"];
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
      if (a === "offer") res = O.makeOffer(o, { by: "owner", amount: Math.round(o.deal.base * (0.5 + r() * 2)), now });
      if (a === "answer" && o.offers.length) res = O.answerOffer(o, { id: o.offers[o.offers.length - 1].id, by: "tukang", accept: r() < 0.6, now });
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
        assert.ok(btn, "deposit button shown before the deposit");
        assert.equal(Boolean(btn[1]), !O.bothApproved(o), `button disabled iff an approval is missing (${o.escrow.state})`);
        const esc = page("#/escrow/" + o.id);
        assert.equal(/data-action="pay" disabled/.test(esc), !O.bothApproved(o));
      } else assert.ok(!btn || btn[1], "no enabled deposit button after the gate");
    }
  }
  reset();
});

// Feature: booking-chat, Property 2: no transition outside the allowed state edges
// The edges as written in the spec (requirements E2), independent of lib/escrow/.
const SPEC_EDGES = new Set(["DRAFT>MENUNGGU_DEPOSIT", "DRAFT>CANCELLED", "MENUNGGU_DEPOSIT>HELD", "MENUNGGU_DEPOSIT>CANCELLED",
  "MENUNGGU_DEPOSIT>EXPIRED", "HELD>IN_PROGRESS", "HELD>CANCELLED", "IN_PROGRESS>SUBMITTED", "IN_PROGRESS>DISPUTED",
  "SUBMITTED>RELEASED", "SUBMITTED>DISPUTED", "RELEASED>PAID", "DISPUTED>RESOLVED_RELEASE", "DISPUTED>RESOLVED_REFUND",
  "DISPUTED>RESOLVED_SPLIT", "CANCELLED>REFUNDED"]);
const allowed = (from, to) => SPEC_EDGES.has(`${from}>${to}`);

test("Property 2: only the allowed edges are accepted; every audit entry is an edge with who and when", () => {
  const ALL = [...E.STATES, "PENDING", "", "held", null];
  assert.equal(E.STATES.length, 14);
  for (const a of E.STATES) for (const b of E.STATES) assert.equal(E.canMove(a, b), allowed(a, b), `${a} -> ${b}`);
  for (let i = 0; i < N; i++) {
    // Single moves from every state to any target.
    const from = pick(E.STATES);
    const to = pick(ALL);
    const e = { ...E.newEscrow({ deposit: 1000 }), state: from };
    const res = E.transition(e, to, { by: pick(E.ACTORS), at: T0 });
    assert.equal(res.ok, allowed(from, to), `${from} -> ${to}`);
    if (!res.ok) assert.equal(res.escrow, e, "a refused move leaves the escrow untouched");
    // Random walks.
    let w = E.newEscrow();
    for (let s = 0, n = int(1, 15); s < n; s++) {
      const target = r() < 0.6 && E.EDGES[w.state].length ? pick(E.EDGES[w.state]) : pick(ALL);
      const actor = r() < 0.1 ? "stranger" : pick(E.ACTORS);
      const next = E.transition(w, target, { by: actor, at: T0 + s });
      assert.equal(next.ok, allowed(w.state, target) && actor !== "stranger");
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
    const p = CO.propose(o, { by: "tukang", description: "extra", price: int(1, 10) * 1000, minutes: 30, now: T0 + 21 });
    if (p.ok) {
      o = CO.approve(p.order, { id: p.order.changeOrders[0].id, by: "owner", now: T0 + 22 }).order;
      const once = CO.fund(o, { id: o.changeOrders[0].id, now: T0 + 23 }).order;
      const again = CO.fund(once, { id: o.changeOrders[0].id, now: T0 + 24 });
      assert.equal(again.ok, false);
      assert.equal(again.order, once);
      // Even a direct replay of the top-up key moves nothing.
      const raw = E.applyMove(once.escrow, { key: `${o.id}:topup:${o.changeOrders[0].id}`, kind: "topup", amount: o.changeOrders[0].price, at: T0 + 25 });
      assert.ok(raw.replay && raw.escrow === once.escrow);
      assert.equal(E.sumOf(once.escrow, "topup"), o.changeOrders[0].price);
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
    if (r() < 0.5) o = O.startOrder(o, { now: T0 + 5, before: [{ src: "data:image/jpeg;base64,AAAA", at: T0 + 5, gps: { lat: -6.94, lng: 107.58 } }] }).order;
    const limit = o.deal.price + Math.floor((o.deal.price * ORDER.changeOrders.capPct) / 100);
    for (let s = 0, n = int(1, 14); s < n; s++) {
      const a = pick(["propose", "propose", "approve", "fund", "reject"]);
      const by = pick(["owner", "tukang"]);
      const id = o.changeOrders.length ? pick(o.changeOrders).id : "none";
      if (a === "propose") {
        const price = r() < 0.3 ? int(1, 49) * 1000 : int(1, Math.max(2, Math.round(o.deal.price / 1000))) * 1000;
        o = CO.propose(o, { by, description: "extra " + s, price, minutes: int(0, 120), now: T0 + 10 + s }).order;
      }
      if (a === "approve") o = CO.approve(o, { id, by, now: T0 + 10 + s }).order;
      if (a === "fund") o = CO.fund(o, { id, now: T0 + 10 + s }).order;
      if (a === "reject") o = CO.reject(o, { id, by, now: T0 + 10 + s }).order;
      assert.ok(CO.committed(o) <= CO.capOf(o.deal), "committed within the cap");
      assert.ok(o.total <= limit, `total ${o.total} > ${limit}`);
      assert.equal(o.total, CO.dealTotal(o));
      assert.equal(E.sumOf(o.escrow, "topup"), CO.fundedSum(o), "every funded change order is in escrow");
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
      assert.ok(li.includes('class="chat-warn"'), "flagged message carries the warning");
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

test("Unit: deposit is 40% with min/max clamps; totals up to Rp500.000 are full escrow", () => {
  assert.deepEqual(E.depositFor(1_000_000), { deposit: 400_000, full: false });
  assert.deepEqual(E.depositFor(2_000_000), { deposit: 800_000, full: false });
  assert.deepEqual(E.depositFor(10_000_000), { deposit: 1_500_000, full: false }, "max Rp1.500.000");
  assert.deepEqual(E.depositFor(500_000), { deposit: 500_000, full: true }, "<= Rp500.000 full escrow");
  assert.deepEqual(E.depositFor(230_000), { deposit: 230_000, full: true });
  assert.deepEqual(E.depositFor(500_001), { deposit: 200_000, full: false });
  assert.deepEqual(E.depositFor(0), { deposit: 0, full: false });
  // The minimum only bites below Rp375.000, which the full-escrow rule already covers;
  // checked with the full-escrow rule switched off.
  const noFull = { ...ORDER.deposit, fullEscrowMax: 0 };
  assert.equal(E.depositFor(200_000, noFull).deposit, 150_000, "min Rp150.000");
  assert.equal(E.depositFor(100_000, noFull).deposit, 100_000, "never above the total");
  for (let i = 0; i < N; i++) {
    const total = int(1, 20_000) * 1000;
    const { deposit, full } = E.depositFor(total);
    assert.ok(deposit <= total && (full ? deposit === total : deposit >= 150_000 && deposit <= 1_500_000));
  }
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
  const small = CO.propose(o, { by: "tukang", description: "One more nail", price: 40_000, minutes: 10, now: T0 + 10 }).order;
  const c = small.changeOrders[0];
  assert.ok(c.deMinimis && c.status === "noted");
  assert.equal(small.total, o.total, "no effect before approval");
  assert.equal(CO.approve(small, { id: c.id, by: "tukang", now: T0 + 11 }).ok, false, "the tukang cannot approve his own note");
  const tapped = CO.approve(small, { id: c.id, by: "owner", now: T0 + 11 }).order;
  assert.equal(tapped.changeOrders[0].status, "funded", "1 tap approves and tops up");
  assert.equal(tapped.escrow.held, held + 40_000);
  assert.equal(tapped.total, o.total + 40_000);
  // Boundaries: exactly Rp50.000 or 15 minutes is not de minimis.
  assert.ok(!CO.isDeMinimis(50_000, 5) && !CO.isDeMinimis(10_000, 15) && CO.isDeMinimis(49_999, 14));
  const big = CO.propose(tapped, { by: "tukang", description: "Extra wall", price: 60_000, minutes: 90, now: T0 + 12 }).order;
  const b = big.changeOrders[1];
  assert.equal(b.status, "proposed");
  const ok = CO.approve(big, { id: b.id, by: "owner", now: T0 + 13 }).order;
  assert.equal(ok.changeOrders[1].status, "approved");
  assert.equal(ok.total, tapped.total, "approved but not funded: no effect yet");
  const funded = CO.fund(ok, { id: b.id, now: T0 + 14 }).order;
  assert.equal(funded.changeOrders[1].status, "funded");
  assert.equal(funded.escrow.held, held + 100_000);
  // Before the deposit there are no change orders.
  assert.equal(CO.propose(randomOrder(), { by: "tukang", description: "x", price: 1000, minutes: 1, now: T0 }).error, "state");
});

test("Unit: cancellation follows Keputusan Final (free before deposit; split after)", () => {
  const o = O.createOrder({ tukang: byId("t13"), now: T0, days: 1 });
  const free = O.cancelOrder(o, { now: T0 + 1 }).order;
  assert.equal(free.escrow.state, "CANCELLED");
  assert.equal(free.escrow.ledger.length, 0);
  const held = 1_000_000;
  const split = (h) => E.cancelSplit({ held, dayWage: 300_000, hoursBefore: h });
  assert.deepEqual(split(49), { band: "free", forfeit: 0, platform: 0, team: 0, refund: held });
  assert.deepEqual(split(30), { band: "mid", forfeit: 100_000, platform: 0, team: 100_000, refund: 900_000 }, "mid band: 100% to the team (B-12)");
  assert.deepEqual(split(10), { band: "late", forfeit: 200_000, platform: 20_000, team: 180_000, refund: 800_000 });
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

test("Unit: chat never changes the deal price; only a formal offer (before approval) does", () => {
  reset();
  const o = O.bookOrder({ tukang: byId("t13") });
  CH.send(o.id, { text: "Deal Rp100.000 saja ya, sudah sepakat" });
  CH.simulateReply(o.id);
  assert.equal(O.getOrder(o.id).total, o.total);
  const bounds = O.offerBounds(o);
  assert.equal(O.makeOfferNow(o.id, "owner", bounds.min - 1000).error, "bounds");
  assert.ok(O.approveTukangNow(o.id).ok);
  assert.ok(O.makeOfferNow(o.id, "owner", bounds.min).ok);
  assert.equal(O.answerOfferNow(o.id, "of1", "owner", true).error, "party", "the offerer cannot accept");
  assert.ok(O.answerOfferNow(o.id, "of1", "tukang", true).ok);
  const after = O.getOrder(o.id);
  assert.equal(after.total, bounds.min);
  assert.equal(after.scope.price.total, bounds.min);
  assert.deepEqual(after.approvals, { tukang: null, owner: null }, "the changed scope is approved again");
  assert.equal(after.lock, false);
  reset();
});

test("Unit: paying the deposit makes the tukang Working on the start date (JK-04)", () => {
  const o = paidOrder();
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

test("Unit: the Scope has all 10 parts and 3 questions", () => {
  const o = O.createOrder({ tukang: byId("t13"), now: T0 });
  for (const p of S.PARTS) assert.ok(o.scope[p], p);
  assert.equal(S.quizFor(o.scope).length, 3);
  assert.ok(S.quizPassed(o.scope, rightAnswers(o)));
  assert.ok(!S.quizPassed(o.scope, wrongAnswers(o)));
  assert.equal(o.money.buyerPrice, o.total);
  assert.equal(o.money.sellerPayout, o.total);
});

test("Unit: cancellation split per band (Keputusan Final B-12, B-13, B-15, A-19)", () => {
  const held = 1_000_000;
  // Mid band (24-48 h before the start): all of the compensation to the team, platform 0.
  for (const h of [24, 30, 47.9, 48]) {
    const m = E.cancelSplit({ held, dayWage: 300_000, hoursBefore: h });
    assert.equal(m.band, "mid", `${h} h`);
    assert.equal(m.platform, 0, `${h} h: platform takes nothing`);
    assert.equal(m.team, m.forfeit);
  }
  assert.deepEqual(E.cancelSplit({ held, dayWage: 150_000, hoursBefore: 36 }), { band: "mid", forfeit: 75_000, platform: 0, team: 75_000, refund: 925_000 });
  // Late band (< 24 h): 90% team / 10% platform dues, capped at Rp50.000 per incident.
  assert.deepEqual(E.cancelSplit({ held, dayWage: 150_000, hoursBefore: 10 }), { band: "late", forfeit: 150_000, platform: 15_000, team: 135_000, refund: 850_000 });
  assert.deepEqual(E.cancelSplit({ held, dayWage: 300_000, hoursBefore: 23.9 }), { band: "late", forfeit: 200_000, platform: 20_000, team: 180_000, refund: 800_000 });
  const capped = E.cancelSplit({ held: 2_000_000, dayWage: 900_000, hoursBefore: 2 }, { ...ORDER.cancel, lateMax: 900_000 });
  assert.deepEqual(capped, { band: "late", forfeit: 900_000, platform: 50_000, team: 850_000, refund: 1_100_000 }, "10% would be 90.000: capped");
  // Ghosting / arrival forfeits (B-15) use the same 90/10 split with the cap.
  assert.deepEqual(E.splitForfeit(300_000), { forfeit: 300_000, platform: 30_000, team: 270_000 });
  assert.deepEqual(E.splitForfeit(800_000), { forfeit: 800_000, platform: 50_000, team: 750_000 });
  // Free band: nothing forfeited.
  assert.deepEqual(E.cancelSplit({ held, dayWage: 300_000, hoursBefore: 49 }), { band: "free", forfeit: 0, platform: 0, team: 0, refund: held });
  // Order level: a mid-band cancellation writes no platform row.
  for (let i = 0; i < 50; i++) {
    const o = paidOrder();
    const c = O.cancelOrder(o, { now: O.startMs(o) - int(24 * 60, 48 * 60) * 60000 });
    if (c.ok && c.order.cancel.band === "mid") assert.equal(c.order.escrow.ledger.some((m) => m.kind === "forfeit_platform"), false);
    if (c.ok && c.order.cancel.band === "late") assert.ok(c.order.cancel.platform <= ORDER.cancel.platformMax);
  }
});
