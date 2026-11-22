// Leaderboard, stage escrow and earnings (spec .kiro/specs/leaderboard-escrow/).
// Run: node --test
// Property tests use the repo's seeded fast-check-style harness (mulberry32
// from stub-dom.mjs; fast-check is not installed: the repo has no package.json).
// Every property runs N = 200 iterations (minimum 100). SEED=<n> explores other seeds.
import { store, els, at, rng } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const O = await import(at("lib/order.js"));
const C = await import(at("lib/completion.js"));
const E = await import(at("lib/escrow/index.js"));
const RV = await import(at("lib/review.js"));
const S = await import(at("lib/scope.js"));
const LB = await import(at("lib/leaderboard.js"));
const EA = await import(at("lib/earnings.js"));
const ST = await import(at("lib/store.js"));
const R = await import(at("lib/router.js"));
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const { ORDER, LEADERBOARD, PENALTY } = await import(at("lib/config.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const { sampleHistory } = await import(at("data/sample-history.js"));
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));

const N = 200;
const r = rng(Number(process.env.SEED) || 20261120);
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const HOUR = 3600000;
const DAY = 24 * HOUR;
const T0 = Date.UTC(2026, 10, 20, 2);
const PHOTO = "data:image/jpeg;base64,AAAA";
const GPS = { lat: -6.9406, lng: 107.5776 };
const shot = (t) => ({ src: PHOTO, at: t, gps: { ...GPS } });
const sum = (o, ...kinds) => o.escrow.ledger.filter((m) => kinds.includes(m.kind)).reduce((s, m) => s + m.amount, 0);
const rightAnswers = (o) => Object.fromEntries(S.quizFor(o.scope).map((q) => [q.id, q.correct]));

// A booked order, sometimes at a "Tawar harga" team wage agreed BEFORE booking
// (the plan is frozen at booking and never re-planned).
const booked = (now) => {
  const tukang = pick(TUKANG);
  const days = int(1, 6);
  const plain = O.createOrder({ tukang, now, days });
  if (r() >= 0.3) return plain;
  const b = O.offerBounds(plain.deal);
  return O.createOrder({ tukang, now, days, offer: int(b.min, b.max) });
};

// One random step of the whole money flow, valid and invalid moves mixed.
// noCancel: leave out cancellation (Property 2 is about the funded flow).
const step = (o, now, { noCancel = false } = {}) => {
  const n = int(0, 4);
  const acts = ["approveT", "approveO", "deposit", "fund", "fundBad", "start", "startStage", "proof", "proofBad", "confirmStage",
    "co", "coApprove", "coFund", "submit", "confirm", "sweep", "retention", "dispute", "replay", "raw", "time"];
  if (!noCancel) acts.push("cancel");
  const a = pick(acts);
  const before = o.work?.before || [];
  switch (a) {
    case "approveT": return O.approveTukang(o, { now }).order;
    case "approveO": return O.approveOwner(o, { now, answers: rightAnswers(o) }).order;
    case "deposit": return O.payDeposit(o, { now }).order;
    case "fund": return E.fundStage(o, { n: E.nextUnfunded(o) ?? n, now }).order;
    case "fundBad": return E.fundStage(o, { n, now }).order;
    case "start": return C.startWork(o, { now, before: [shot(now)] }).order;
    case "startStage": return E.startStage(o, { n: E.currentStage(o)?.no ?? n, now }).order;
    case "proof": return E.submitStageProof(o, { n: E.currentStage(o)?.no ?? n, now, photos: [shot(now)] }).order;
    case "proofBad": return E.submitStageProof(o, { n, now, photos: pick([[], [{ src: "x", at: now, gps: GPS }]]) }).order;
    case "confirmStage": return E.confirmStage(o, { n: r() < 0.7 ? E.currentStage(o)?.no ?? n : n, now }).order;
    case "co": return O.proposeChange(o, { by: "tukang", description: "Tambah", basis: { days: pick([0.1, 0.5, 1]) }, photos: [shot(now)], minutes: int(0, 60), now }).order;
    case "coApprove": return (o.changeOrders || []).length ? O.approveChange(o, pick(o.changeOrders).id, "owner", now).order : o;
    case "coFund": return (o.changeOrders || []).length ? O.fundChange(o, pick(o.changeOrders).id, now).order : o;
    case "submit": return C.submitCompletion(o, { now, after: before.map((b) => ({ beforeId: b.id, ...shot(now), sameAngle: true })), checks: C.checklistOf(o), note: "ok" }).order;
    case "confirm": return C.confirmCompletion(o, { now, checks: C.checklistOf(o) }).order;
    case "sweep": return O.sweep(o, now + int(0, 80) * HOUR);
    case "retention": return O.sweep(o, now + int(0, 40) * DAY);
    case "dispute": return r() < 0.15 ? C.raiseDispute(o, { by: pick(["owner", "tukang"]), reason: pick(C.DISPUTE_REASONS), photos: [shot(now)], now }).order : o;
    case "cancel": return O.cancelOrder(o, { now }).order;
    // Replaying a key that already moved money moves nothing.
    case "replay": {
      const m = o.escrow.ledger.length ? pick(o.escrow.ledger) : null;
      if (!m) return o;
      const res = E.applyMove(o.escrow, { ...m, at: now });
      assert.equal(res.escrow, o.escrow, "a replayed key moves nothing");
      return o;
    }
    // A raw out-movement larger than what is held is refused.
    case "raw": {
      const res = E.applyMove(o.escrow, { key: `raw:${now}`, kind: pick(["fee", "stage_release", "refund"]), amount: o.escrow.held + int(1, 500000), at: now });
      assert.equal(res.ok, false);
      assert.equal(res.error, "negative");
      return o;
    }
    default: return o;
  }
};

// The happy path, so every property also sees long multi-stage walks to PAID.
// steps: how many of its moves to make (default all); the walk then goes on
// from that point (an open stage, a stage waiting for proof or funding, ...).
const happy = (o, now, steps = Infinity) => {
  const moves = [
    (x) => O.approveTukang(x, { now }).order,
    (x) => O.approveOwner(x, { now: now + 1, answers: rightAnswers(x) }).order,
    (x) => O.payDeposit(x, { now: now + 2 }).order,
    // Stage-1 top-up: the deposit counts toward Stage 1 (Final §2.10 step 3).
    (x) => E.fundStage(x, { n: 1, now: now + 2 }).order,
    (x) => C.startWork(x, { now: now + 3, before: [shot(now + 3)] }).order,
  ];
  for (let n = 1, t = now + 4; n < E.lastStageNo(o); n++, t += 4) {
    moves.push((x) => E.submitStageProof(x, { n, now: t, photos: [shot(t)] }).order);
    moves.push((x) => E.confirmStage(x, { n, now: t + 1 }).order);
    moves.push((x) => E.fundStage(x, { n: n + 1, now: t + 2 }).order);
    moves.push((x) => E.startStage(x, { n: n + 1, now: t + 3 }).order);
  }
  for (const m of moves.slice(0, steps)) o = m(o);
  return o;
};

const walk = (check, opts = {}) => {
  for (let i = 0; i < N; i++) {
    let now = T0 + i * 1000;
    let o = booked(now);
    if (r() < 0.8) o = happy(o, now, r() < 0.3 ? Infinity : int(0, 12));
    now += 100; // the walk's clock continues after the happy path
    check(o);
    for (let s = 0, k = int(4, 40); s < k; s++) {
      now += int(0, 6) * HOUR;
      o = step(o, now, opts);
      check(o);
    }
  }
};

// Feature: leaderboard-escrow, Property 1: escrow balance never negative
test("Property 1: the escrow balance is never negative, and always equals the ledger", () => {
  let seen = 0;
  walk((o) => {
    assert.ok(o.escrow.held >= 0, `held ${o.escrow.held}`);
    assert.equal(o.escrow.held, E.heldOf(o.escrow.ledger));
    assert.equal(new Set(o.escrow.ledger.map((m) => m.key)).size, o.escrow.ledger.length, "one row per idempotency key");
    if (o.escrow.ledger.some((m) => m.kind === "stage_release")) seen++;
  });
  assert.ok(seen > 0, "stage releases were exercised");
});

// Feature: leaderboard-escrow, Property 2: released + remaining always equals the funded total
test("Property 2: released + remaining always equals the funded total (deal price + funded change orders)", () => {
  let paid = 0;
  walk((o) => {
    // Orders ended by the system (approval or deposit deadline) or cancelled: covered by Property 1.
    if (["CANCELLED", "REFUNDED", "EXPIRED"].includes(o.escrow.state)) return;
    const m = C.moneyView(o);
    assert.equal(m.total, o.deal.buyerPrice + o.changeOrders.filter((c) => c.status === "funded").reduce((s, c) => s + c.price + c.fee, 0));
    assert.equal(m.released + m.remaining, m.total, `${o.escrow.state}: ${m.released} + ${m.remaining} != ${m.total}`);
    assert.ok(m.funded <= m.total, "never funded above the deal");
    assert.equal(m.heldNow + m.retention, m.held);
    if (E.DONE_STATES.includes(o.escrow.state)) paid++;
  }, { noCancel: true });
  assert.ok(paid > 0, "walks reached PAID");
});

// Feature: leaderboard-escrow, Property 3: a stage is never released before its funding exists and its proof + confirmation (or the class auto-release) are recorded
test("Property 3: a stage is never released before its funding exists and its proof + confirmation (or silence for the class window) are recorded", () => {
  let released = 0;
  let auto = 0;
  walk((o) => {
    if (!E.hasStages(o)) return;
    assert.equal(o.stages.reduce((s, x) => s + x.amount, 0), o.deal.buyerPrice, "the plan sums to what the homeowner pays");
    const L = o.escrow.ledger;
    // Index of the ledger row at which the funding of stages 1..n first existed.
    const fundedAt = (n) => {
      const need = o.stages.slice(0, n).reduce((s, x) => s + x.amount, 0);
      let acc = 0;
      for (let i = 0; i < L.length; i++) {
        if (L[i].kind === "deposit" || L[i].kind === "stage_fund") acc += L[i].amount;
        if (acc >= need) return i;
      }
      return Infinity;
    };
    for (const s of o.stages) {
      // Funded BEFORE it is worked: the funding row exists and is not later than the start.
      if (s.startedAt) assert.ok(fundedAt(s.no) < L.length && L[fundedAt(s.no)].at <= s.startedAt, `stage ${s.no} started before its funding existed`);
      const last = s.no === o.stages.length;
      const ri = L.findIndex((m) => m.key.startsWith(`${o.id}:stage:${s.no}:release:`) || m.key === `${o.id}:stage:${s.no}:fee`);
      if (!s.releasedAt) {
        assert.equal(ri, -1, `stage ${s.no} paid without being released`);
        continue;
      }
      released++;
      assert.ok(s.proof && Number.isFinite(s.proof.at), `stage ${s.no}: no proof`);
      const byOwner = s.by === "owner" && Number.isFinite(s.confirmedAt) && s.proof.at <= s.confirmedAt && s.confirmedAt === s.releasedAt && s.releasedAt < s.autoReleaseAt;
      const bySilence = s.by === "system" && s.releasedAt === s.autoReleaseAt;
      if (bySilence) auto++;
      assert.ok(byOwner || bySilence, `stage ${s.no}: released by ${s.by} without confirmation or the class window`);
      if (!last) {
        assert.ok(s.proof.photos.length >= 1 && s.proof.photos.every(E.isStamped));
        assert.equal(s.autoReleaseAt - s.proof.at, C.inspectionHoursOf(o) * HOUR, "per-stage inspection timer of the class (C-01)");
      } else assert.ok(o.completion && ["owner", "system"].includes(o.completion.by) && o.completion.submittedAt === s.proof.at);
      assert.ok(Number.isFinite(s.startedAt) && s.startedAt <= s.proof.at, `stage ${s.no} proofed before it started`);
      if (ri >= 0) assert.ok(fundedAt(s.no) < ri, `stage ${s.no} released before its funding existed`);
      // Stage n started only after n-1 was finished (or parked in a dispute), and only when funded.
      if (s.no > 1) assert.ok(E.previousDone(o, s.no));
      // The retention of this stage stays held (C-06): its rows never include it.
      const outRows = L.filter((m) => m.key.startsWith(`${o.id}:stage:${s.no}:release:`)).reduce((t, m) => t + m.amount, 0);
      const p = E.payoutOf(o, s.no);
      assert.equal(outRows, Object.values(p.people).reduce((t, v) => t + v, 0) + p.materials, `stage ${s.no}: per-person payout minus retention`);
    }
  });
  assert.ok(released > 0, "stages were released");
  assert.ok(auto > 0, "silence auto-released some stages");
});

// ---- Leaderboard -----------------------------------------------------------------

const STATUSES = [
  { completed: true, paid: true }, { completed: true, paid: false }, { completed: false, paid: false },
  { completed: false, paid: true }, { completed: "yes", paid: 1 }, { completed: true, paid: true, doneAt: null },
];
const randomFact = (tukang, now, j) => {
  const st = pick(STATUSES);
  return {
    id: `f${j}`, tukangId: pick(tukang).id, ownerId: r() < 0.95 ? `o${int(0, 4)}` : undefined, skill: pick(["painting", "tiling", "carpentry"]),
    doneAt: "doneAt" in st ? st.doneAt : now - int(-5, 140) * DAY,
    completed: st.completed, paid: st.paid,
    stars: r() < 0.8 ? int(1, 5) : null, onTime: r() < 0.7, honest: r() < 0.8, clean: r() < 0.85, responseHours: r() < 0.9 ? int(0, 48) : null,
  };
};

// Feature: leaderboard-escrow, Property 4: leaderboard inputs never include an unpaid or incomplete job; a new tukang scores exactly 50 with "Tukang Baru"
test("Property 4: leaderboard inputs never include an unpaid or incomplete job; a new tukang's score is exactly 50 with the Tukang Baru label", () => {
  let newSeen = 0;
  for (let i = 0; i < N; i++) {
    const now = T0 + i * DAY;
    const pool = Array.from({ length: int(2, 6) }, (_, k) => ({ id: `x${i}-${k}`, name: `T ${k}`, city: pick(["kota_bandung", "kab_bandung"]), skills: ["painting", pick(["tiling", "carpentry"])] }));
    const facts = Array.from({ length: int(0, 30) }, (_, j) => randomFact(pool, now, j));
    // Facts from real orders in random states: only PAID + completed ones may count.
    for (let k = 0; k < int(0, 3); k++) {
      let o = O.createOrder({ tukang: TUKANG[int(0, TUKANG.length - 1)], now, days: int(1, 4) });
      if (r() < 0.7) o = happy(o, now);
      for (let s = 0; s < int(0, 6); s++) o = step(o, now + s * HOUR);
      const f = LB.factOf({ ...o, tukangId: pick(pool).id });
      if (f) facts.push(f);
      assert.equal(Boolean(f?.paid && f?.completed), E.DONE_STATES.includes(o.escrow.state) && Number.isFinite(o.completion?.doneAt));
    }
    for (const t of pool) {
      for (const skill of t.skills) {
        const inputs = LB.inputsFor(facts, t.id, skill, now);
        assert.ok(inputs.every((f) => f.completed === true && f.paid === true && Number.isFinite(f.doneAt)), "only completed, paid jobs");
        assert.ok(inputs.every((f) => f.doneAt > now - 90 * DAY && f.doneAt <= now), "90-day window");
        // E-22: the pair cap holds on every input set (at most 3 per homeowner in the 90-day window).
        const perPair = inputs.reduce((m, f) => m.set(f.ownerId, (m.get(f.ownerId) || 0) + 1), new Map());
        assert.ok([...perPair.values()].every((c) => c <= ORDER.collusion.maxJobs), "pair cap");
        const g = LB.gateOf(inputs);
        const onBoard = LB.board({ city: t.city, skill, tukang: pool, facts, now }).some((x) => x.tukang.id === t.id);
        assert.equal(onBoard, g.jobs >= 5 && g.owners >= 3, "on the board exactly when the gate passes");
        const s = LB.scoreOf(inputs);
        assert.ok(s.score >= 0 && s.score <= 100);
        if (!inputs.length) assert.equal(s.score, 50, "no counted job: exactly 50");
      }
      if (!facts.some((f) => f.tukangId === t.id && LB.eligible(f))) {
        newSeen++;
        assert.equal(LB.isNew(facts, t.id), true);
        for (const skill of t.skills) {
          // E-22: below the gate, so not on the board; its own standing is exactly 50 + "Tukang Baru".
          const own = LB.standingOf(t, skill, facts, now);
          assert.equal(own.score, 50);
          assert.equal(own.isNew, true);
          assert.equal(own.ranked, false);
          assert.ok(Object.values(own.components).every((c) => c === 50));
          assert.ok(!LB.board({ city: t.city, skill, tukang: pool, facts, now }).some((x) => x.tukang.id === t.id));
          const rk = LB.rankOf(t, { tukang: pool, facts, now, skill });
          assert.ok(rk.isNew && !rk.ranked && rk.score === 50);
        }
      } else assert.equal(LB.isNew(facts, t.id), false);
    }
  }
  assert.ok(newSeen > 0, "new tukang were generated");
});

// ---- Units ------------------------------------------------------------------------

test("Unit: the five leaderboard weights sum to 1.0 (30/20/20/15/15)", () => {
  const w = LEADERBOARD.weights;
  assert.deepEqual(Object.keys(w).sort(), [...LB.COMPONENTS].sort());
  assert.ok(Math.abs(Object.values(w).reduce((s, x) => s + x, 0) - 1) < 1e-12);
  assert.deepEqual(w, { quality: 0.30, punctuality: 0.20, honesty: 0.20, warranty: 0.15, response: 0.15 });
  assert.equal(LEADERBOARD.windowDays, 90);
  assert.equal(LEADERBOARD.startScore, 50);
});

test("Unit: a penalty day is the only red day type; a day without a job is never red", () => {
  assert.deepEqual(Object.entries(EA.DAY_COLOR).filter(([, c]) => c === "red").map(([k]) => k), ["penalty"]);
  assert.equal(EA.DAY_COLOR.income, "violet");
  assert.equal(EA.DAY_COLOR.none, "grey");
  assert.equal(EA.dayType({ jobs: 0, penalty: 5000 }), "none");
  assert.equal(EA.dayType({ jobs: 1, penalty: 0 }), "income");
  assert.equal(EA.dayType({ jobs: 1, penalty: 1 }), "penalty");
  // A penalty on a day that is not a day of its job never makes that day red.
  const v = EA.monthView({
    year: 2026, month: 11,
    jobs: [{ id: "a", title: "A", amounts: { "2026-11-02": 200000, "2026-11-03": 200000 } }],
    penalties: [{ jobId: "a", day: "2026-11-03", kind: "late_1_2h", amount: 4000 }, { jobId: "a", day: "2026-11-05", kind: "no_show", amount: 20000 }],
  });
  assert.deepEqual(v.days.filter((d) => d.type === "penalty").map((d) => d.iso), ["2026-11-03"]);
  assert.equal(v.days.find((d) => d.iso === "2026-11-05").type, "none");
  assert.ok(v.days.filter((d) => d.type === "penalty").every((d) => d.entries.length > 0));
  // One list: tiles = rows = total; no fee field anywhere.
  assert.equal(v.days.reduce((s, d) => s + d.net, 0), v.total);
  assert.equal(v.jobs.reduce((s, j) => s + j.net, 0), v.total);
  assert.equal(v.total, 400000 - 4000);
  assert.ok(!/fee|platform/i.test(JSON.stringify(v)));
  assert.equal(v.first, 6, "1 Nov 2026 is a Sunday (Monday-first column 6)");
});

test("Unit: penalties follow product.md (percent of that day's team wage, halved with notice)", () => {
  assert.equal(EA.penaltyAmount({ kind: "late_1_2h", dayWage: 300000 }), 6000);
  assert.equal(EA.penaltyAmount({ kind: "late_2_4h", dayWage: 300000 }), 15000);
  assert.equal(EA.penaltyAmount({ kind: "late_2_4h", dayWage: 300000, notice: true }), 7500);
  assert.equal(EA.penaltyAmount({ kind: "no_show", dayWage: 300000 }), 30000);
  assert.equal(EA.penaltyAmount({ kind: "platform_fee", dayWage: 300000 }), 0, "only listed penalties");
  assert.deepEqual(Object.keys(PENALTY.pct).sort(), ["late_1_2h", "late_2_4h", "late_4h", "no_show"]);
});

// Keputusan Final v1.1 §2.10 (repair R2, Task 3): a stage is a termin with its own cost composition.
test("Unit: stage plan: each stage carries its own composition; the deposit counts toward Stage 1 and the homeowner tops up the shortfall", () => {
  // The Final §2.10 borongan example (Dewi + Agus, 3 days): team wages 990.000, transport 120.000,
  // materials 900.000 (Channel B), fee 99.000 = 2.109.000; DP 756.000.
  const deal = { full: false, persons: [{ id: "tk1", wage: 600_000, transport: 60_000 }, { id: "kn1", wage: 390_000, transport: 60_000 }], escrowMaterials: 900_000, fee: 99_000 };
  const plan = E.stagePlan(deal, { days: 2 });
  assert.equal(plan.length, 2, "two termin, as in the Final's example");
  const tot = (k) => plan.reduce((t, x) => t + (typeof x[k] === "number" ? x[k] : Object.values(x[k]).reduce((a, v) => a + v, 0)), 0);
  assert.deepEqual([tot("wages"), tot("transport"), tot("materials"), tot("fee"), tot("amount")], [990_000, 120_000, 900_000, 99_000, 2_109_000]);
  for (const x of plan) {
    const parts = Object.values(x.wages).reduce((a, v) => a + v, 0) + Object.values(x.transport).reduce((a, v) => a + v, 0) + x.materials + x.fee;
    assert.equal(x.amount, parts, `stage ${x.no} = its own composition`);
    assert.ok(x.fee > 0 && x.materials > 0, "every stage has its own fee and materials part");
    for (const [id, w] of Object.entries(x.wages)) assert.equal(x.retention[id], Math.round(w * 0.1));
  }
  assert.deepEqual(E.stagePlan({ ...deal, full: true }, { days: 3 }).map((x) => x.amount), [2_109_000], "held in full: 1 stage");
  // The deposit counts TOWARD Stage 1; the shortfall is the top-up before work starts.
  const o = { id: "x", stages: E.newStages(plan), escrow: { ledger: [{ key: "x:deposit", kind: "deposit", amount: 756_000 }] } };
  assert.equal(E.isFunded(o, 1), false, "the deposit alone does not fund Stage 1 here");
  assert.equal(E.fundAmountOf(o, 1), plan[0].amount - 756_000, "Stage-1 top-up = Stage 1 - deposit");
  assert.ok(!/stage 1 = the deposit/i.test(JSON.stringify(ORDER)), "no 'stage 1 = the deposit' model");
  for (let i = 0; i < 100; i++) {
    const x = O.createOrder({ tukang: pick(TUKANG), now: T0 + i, days: int(1, 8) });
    assert.equal(x.stages.reduce((t, st) => t + st.amount, 0), x.deal.buyerPrice);
    assert.ok(x.stages.length <= 3);
    assert.equal(x.stages.length === 1, x.deal.full);
    assert.ok(x.stages.every((st) => st.state === "MENUNGGU_DEPOSIT"));
  }
});

test("Unit: stage gates (fund in order or several at once, start only when funded, release only after proof + confirmation; idempotent)", () => {
  let o = O.createOrder({ tukang: TUKANG[2], now: T0, days: 4 });
  assert.equal(o.stages.length, 3);
  o = O.approveTukang(o, { now: T0 }).order;
  o = O.approveOwner(o, { now: T0, answers: rightAnswers(o) }).order;
  assert.equal(E.fundStage(o, { n: 2, now: T0 }).error, "state", "no funding before the deposit");
  o = O.payDeposit(o, { now: T0 + 1 }).order;
  o = E.fundStage(o, { n: 1, now: T0 + 1 }).order;
  assert.ok(E.isFunded(o, 1) && !E.isFunded(o, 2));
  assert.equal(E.fundStage(o, { n: 9, now: T0 }).error, "stage");
  // Several stages at once (A-03): one row, every stage up to n funded.
  const all = E.fundStage(o, { n: 3, now: T0 + 1 }).order;
  assert.ok(E.isFunded(all, 3) && all.stages.every((x) => x.state === "HELD"));
  o = C.startWork(o, { now: T0 + 2, before: [shot(T0 + 2)] }).order;
  assert.equal(E.confirmStage(o, { n: 1, now: T0 + 3 }).error, "no_proof");
  assert.equal(C.submitCompletion(o, { now: T0 + 3, after: [{ beforeId: "b1", ...shot(T0 + 3), sameAngle: true }], checks: C.checklistOf(o), note: "x" }).error, "stages");
  o = E.submitStageProof(o, { n: 1, now: T0 + 3, photos: [shot(T0 + 3)] }).order;
  o = E.confirmStage(o, { n: 1, now: T0 + 4 }).order;
  const s1 = o.stages[0];
  assert.equal(sum(o, "stage_release"), s1.amount - s1.fee - Object.values(s1.retention).reduce((a, v) => a + v, 0), "per person minus retention");
  assert.equal(sum(o, "fee"), s1.fee);
  assert.equal(E.startStage(o, { n: 2, now: T0 + 5 }).error, "unfunded");
  const f = E.fundStage(o, { n: 2, now: T0 + 5 });
  assert.equal(f.order.escrow.ledger.at(-1).key, `${o.id}:stage:2:fund`);
  assert.equal(E.fundStage(f.order, { n: 2, now: T0 + 6 }).replay, true);
  assert.equal(E.fundStage(f.order, { n: 2, now: T0 + 6 }).order.escrow.ledger.length, f.order.escrow.ledger.length);
  o = E.startStage(f.order, { n: 2, now: T0 + 6 }).order;
  // No dispute while a stage is being worked; once it is submitted only it freezes (§3.13).
  assert.equal(C.raiseDispute(o, { by: "owner", reason: "quality", photos: [shot(T0 + 7)], now: T0 + 7 }).error, "state");
  o = E.submitStageProof(o, { n: 2, now: T0 + 8, photos: [shot(T0 + 8)] }).order;
  o = C.raiseDispute(o, { by: "owner", reason: "quality", photos: [shot(T0 + 9)], now: T0 + 9 }).order;
  assert.equal(E.stageOf(o, 2).state, "DISPUTED");
  assert.equal(E.confirmStage(o, { n: 2, now: T0 + 10 }).ok, false, "the disputed stage is frozen");
  o = E.fundStage(o, { n: 3, now: T0 + 10 }).order;
  assert.ok(E.startStage(o, { n: 3, now: T0 + 11 }).ok, "the next stage still goes on");
});

// Keputusan Final v1.1 C-01 (repair R2, leaderboard-escrow spec fix): per-stage inspection timer, auto-release on silence.
test("Unit: a stage before the last auto-releases at its class inspection window when the homeowner is silent", () => {
  let o = O.createOrder({ tukang: TUKANG[2], now: T0, days: 4 });
  o = O.approveOwner(O.approveTukang(o, { now: T0 }).order, { now: T0, answers: rightAnswers(o) }).order;
  o = E.fundStage(O.payDeposit(o, { now: T0 + 1 }).order, { n: 1, now: T0 + 1 }).order;
  o = C.startWork(o, { now: T0 + 2, before: [shot(T0 + 2)] }).order;
  o = E.submitStageProof(o, { n: 1, now: T0 + 3, photos: [shot(T0 + 3)] }).order;
  const at = E.stageOf(o, 1).autoReleaseAt;
  assert.equal(at, T0 + 3 + C.inspectionHoursOf(o) * HOUR);
  assert.equal(E.stageOf(O.sweep(o, at - 1), 1).state, "SUBMITTED", "not one ms early");
  const x = O.sweep(o, at + HOUR);
  assert.equal(E.stageOf(x, 1).state, "RETENSI_DITAHAN");
  assert.equal(E.stageOf(x, 1).releasedAt, at, "released AT the deadline");
  assert.equal(E.stageOf(x, 1).by, "system");
  assert.equal(E.confirmStage(o, { n: 1, now: at }).error, "late");
});

test("Unit: boards are per kabupaten/kota and per skill only; seed board in Kota Bandung (painting)", () => {
  const now = T0;
  const facts = sampleHistory(now);
  const rows = LB.board({ city: "kota_bandung", skill: "painting", tukang: TUKANG, facts, now });
  assert.ok(rows.length >= 2 && rows.every((x) => x.tukang.city === "kota_bandung" && x.tukang.skills.includes("painting")));
  assert.deepEqual(rows.map((x) => x.rank), rows.map((_, i) => i + 1));
  // E-22: every row passes the gate; Cecep (new) is not on the board; Iwan (3 jobs, 2 homeowners) is off the Kab. Bandung board.
  assert.ok(rows.every((x) => x.gate.jobs >= 5 && x.gate.owners >= 3));
  assert.ok(!rows.some((x) => ["t18"].includes(x.tukang.id)));
  const cecep = LB.rankOf(TUKANG.find((x) => x.id === "t18"), { tukang: TUKANG, facts, now });
  assert.ok(cecep.isNew && !cecep.ranked && cecep.score === 50);
  assert.deepEqual([LB.rankOf(TUKANG.find((x) => x.id === "t19"), { tukang: TUKANG, facts, now }).progress.jobs, LB.rankOf(TUKANG.find((x) => x.id === "t19"), { tukang: TUKANG, facts, now }).progress.owners], [3, 2]);
  assert.equal(LB.board({ city: null, skill: "painting", tukang: TUKANG, facts, now }).length, 0, "no national board");
  // The sample data holds unpaid and open jobs, and none of them is an input.
  assert.ok(facts.some((f) => !f.paid) && facts.some((f) => !f.completed));
  for (const t of TUKANG) for (const s of t.skills) assert.ok(LB.inputsFor(facts, t.id, s, now).every(LB.eligible));
});

test("Unit: screens render (leaderboard, earnings, escrow money view) in id and en", () => {
  A.requestOtp("0812 0000 1234");
  A.verifyOtp("123456");
  R.start();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  let o = happy(O.createOrder({ tukang: TUKANG[2], now: Date.now() - 60000, days: 4 }), Date.now() - 50000);
  store["mytukang:homeowner:bookings"] = JSON.stringify([o]);
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const D = lang === "id" ? id : en;
    const lb = page("#/leaderboard?city=kota_bandung&skill=painting");
    // K-14: podium seats and dense rows are li.lb-row; each opens its sheet with the five parts; the
    // gate rule and meanings are in the "how scores are calculated" sheet.
    assert.ok(lb.includes('<li class="lb-row lb-seat" data-tukang=') && lb.includes('data-open-sheet="lb-p-') && !lb.includes('class="card lb-row"') && !lb.includes('data-new="1"') && lb.includes("data-gate") && lb.includes(D["lb.c.honesty"]) && lb.includes(D["lb.m.quality"]));
    // Below the gate: off the board. E-25: the profile is SEPARATE from the board: it
    // shows only the leaderboard badge + the review rating (no rank cell, no progress);
    // the progress line lives on the tukang's own standing view (Beranda card).
    assert.ok(!page("#/leaderboard?city=kab_bandung&skill=painting").includes('data-tukang="t19"') && !lb.includes('data-tukang="t18"'));
    const w19 = page("#/worker/t19");
    assert.ok(!w19.includes(D["lb.progress"].split("{jobs}")[0]) && !w19.includes("data-progress") && !w19.includes("data-lb-badge") && w19.includes(D["tp.rating"]));
    const w18 = page("#/worker/t18");
    assert.ok(w18.includes(D["lb.new"]) && !w18.includes(D["lb.startScore"].replace("{score}", "50")));
    const top = LB.board({ city: "kota_bandung", skill: "painting", tukang: TUKANG, facts: sampleHistory(Date.now()), now: Date.now() })[0].tukang;
    const wt = page("#/worker/" + top.id);
    assert.ok(wt.includes("data-lb-badge") && wt.includes(D["lb.badgeOn"]) && !/#\d+ (dari|of) \d+/.test(wt), "badge only, no rank number on the profile");
    // No national board: the only mention is the footnote saying there is none (mockup leaderboard.html .foot).
    assert.ok(lb.includes(`<p class="foot">${D["lb.foot"]}</p>`) && !/national|nasional/i.test(lb.replace(`<p class="foot">${D["lb.foot"]}</p>`, "")));
    const es = page(`#/escrow/${o.id}`);
    assert.ok(es.includes(D["escrow.notReal"]) && es.includes('data-m="held"') && es.includes('data-m="released"') && es.includes('data-m="remaining"') && es.includes('data-m="retention"'));
    // Direction C (design §5): the cash warning (A-04) sits in "Rincian uang", open on this screen.
    assert.ok(es.includes("data-cash") && es.indexOf("data-cash") > es.indexOf('<details class="layer" open data-layer="money">') && es.includes(D["cash.warning"]));
    assert.ok(id["cash.warning"].startsWith("Pembayaran tunai di luar escrow tidak dilindungi"));
    ST.setRole("tukang");
    const ea = page("#/earnings");
    assert.ok(ea.includes('<section class="surface sec" data-earn-total="') && ea.includes('class="cal"') && ea.includes(D["earn.legend.penalty"]) && ea.includes('data-day-type="penalty"') && ea.includes('class="sheet-wrap"'));
    assert.ok(!/platform/i.test(ea), "no platform deduction line");
    assert.ok(page("#/account").includes('href="#/earnings"'));
    ST.setRole("homeowner");
    assert.ok(!page("#/account").includes('href="#/earnings"') && page("#/account").includes('href="#/leaderboard"'));
  }
  I.setLang("id");
  delete store["mytukang:homeowner:bookings"];
});

// ---- E-22 gate (Keputusan Final v1.1): >= 5 jobs from >= 3 homeowners, after the pair cap ----
const G_T = { id: "g1", name: "Gate", city: "kota_bandung", skills: ["painting"] };
const G_OTHERS = [1, 2, 3].map((k) => ({ id: `g-o${k}`, name: `Other ${k}`, city: "kota_bandung", skills: ["painting"] }));
// jobs: owner ids in time order (oldest first), all completed + paid, 5 stars, in the window.
const gateFacts = (owners, tukangId = G_T.id) => owners.map((o, j) => ({
  id: `${tukangId}-j${j}`, tukangId, ownerId: o, skill: "painting", doneAt: T0 - (80 - j * 10) * DAY,
  completed: true, paid: true, stars: 5, onTime: true, honest: true, clean: true, responseHours: 1,
}));
const onBoardOf = (facts) => LB.board({ city: "kota_bandung", skill: "painting", tukang: [G_T, ...G_OTHERS], facts, now: T0 });

test("Unit E-22 (a): 4 jobs from 3 homeowners -> not ranked", () => {
  const facts = gateFacts(["A", "B", "C", "A"]);
  assert.deepEqual(LB.gateOf(LB.inputsFor(facts, G_T.id, "painting", T0)), { jobs: 4, owners: 3, needJobs: 5, needOwners: 3, ranked: false });
  assert.equal(onBoardOf(facts).length, 0);
  assert.equal(LB.rankOf(G_T, { tukang: [G_T], facts, now: T0 }).ranked, false);
});

test("Unit E-22 (b): 5 jobs from only 2 homeowners -> not ranked", () => {
  const facts = gateFacts(["A", "B", "A", "B", "A"]);
  const g = LB.gateOf(LB.inputsFor(facts, G_T.id, "painting", T0));
  assert.equal(g.jobs, 5);
  assert.equal(g.owners, 2);
  assert.equal(g.ranked, false);
  assert.equal(onBoardOf(facts).length, 0);
});

test("Unit E-22 (c): 5 jobs from 3 homeowners -> ranked", () => {
  const facts = gateFacts(["A", "B", "C", "A", "B"]);
  const rows = onBoardOf(facts);
  assert.deepEqual(rows.map((x) => [x.tukang.id, x.rank, x.gate.jobs, x.gate.owners]), [["g1", 1, 5, 3]]);
  assert.ok(rows[0].score > 50);
  const rk = LB.rankOf(G_T, { tukang: [G_T, ...G_OTHERS], facts, now: T0 });
  assert.ok(rk.ranked && rk.rank === 1 && rk.total === 1);
});

test("Unit E-22 (d): 6 jobs, 4 from the same homeowner -> only 3 of that pair count; the gate runs on the capped set", () => {
  const facts = gateFacts(["A", "A", "B", "A", "C", "A"]);
  const inputs = LB.inputsFor(facts, G_T.id, "painting", T0);
  assert.equal(inputs.length, 5, "the 4th job of pair A is dropped");
  assert.equal(inputs.filter((f) => f.ownerId === "A").length, 3);
  assert.ok(!inputs.some((f) => f.id === "g1-j5"), "the latest job of the pair (over the cap) counts for nothing");
  assert.deepEqual(LB.gateOf(inputs), { jobs: 5, owners: 3, needJobs: 5, needOwners: 3, ranked: true });
  assert.equal(onBoardOf(facts)[0].jobs, 5);
  // The dropped job adds no score: a bad 4th job of the pair changes nothing.
  const worse = facts.map((f) => (f.id === "g1-j5" ? { ...f, stars: 1, onTime: false, honest: false, clean: false, responseHours: 24 } : f));
  assert.equal(onBoardOf(worse)[0].score, onBoardOf(facts)[0].score);
  // Without the cap it would also pass: show that a pair over the cap cannot carry the gate on its own.
  const gaming = gateFacts(["A", "A", "A", "A", "A", "B", "C"]);
  assert.deepEqual(LB.gateOf(LB.inputsFor(gaming, G_T.id, "painting", T0)), { jobs: 5, owners: 3, needJobs: 5, needOwners: 3, ranked: true });
  const gaming2 = gateFacts(["A", "A", "A", "A", "A", "A", "B", "C"].slice(0, 7).map((o, i) => (i < 6 ? "A" : "B")));
  assert.equal(LB.gateOf(LB.inputsFor(gaming2, G_T.id, "painting", T0)).ranked, false, "6 jobs of one pair + 1 other = 4 counted, 2 homeowners");
});

test("Unit E-22 (e): the progress text shows the capped counts (id + en)", async () => {
  const { progressText, rankCell } = await import(at("components/rank.js"));
  const facts = gateFacts(["A", "A", "A", "A", "B"]); // 5 jobs, 4 of pair A -> 4 counted, 2 homeowners
  const rk = LB.rankOf(G_T, { tukang: [G_T], facts, now: T0 });
  assert.deepEqual([rk.ranked, rk.progress.jobs, rk.progress.owners], [false, 4, 2]);
  I.setLang("id");
  assert.equal(progressText(rk.progress), "Belum masuk papan peringkat — 4 dari 5 pekerjaan selesai, 2 dari 3 pemilik berbeda.");
  assert.ok(rankCell(rk).includes('data-progress="4/2"'));
  I.setLang("en");
  assert.equal(progressText(rk.progress), "Not on the leaderboard yet — 4 of 5 completed jobs, 2 of 3 different homeowners.");
  // The brief's example values.
  assert.equal(progressText({ jobs: 3, needJobs: 5, owners: 2, needOwners: 3 }), "Not on the leaderboard yet — 3 of 5 completed jobs, 2 of 3 different homeowners.");
  I.setLang("id");
  assert.equal(progressText({ jobs: 3, needJobs: 5, owners: 2, needOwners: 3 }), "Belum masuk papan peringkat — 3 dari 5 pekerjaan selesai, 2 dari 3 pemilik berbeda.");
  // Zero eligible jobs keeps "Tukang Baru" + 50, not the progress line.
  const fresh = LB.rankOf(G_T, { tukang: [G_T], facts: [], now: T0 });
  assert.ok(fresh.isNew && fresh.score === 50 && rankCell(fresh).includes(id["lb.new"]) && !rankCell(fresh).includes("data-progress"));
});

test("Unit E-22: the top tukang of every seeded board passes the gate", () => {
  const facts = sampleHistory(T0);
  const boards = new Set(facts.map((f) => `${TUKANG.find((t) => t.id === f.tukangId).city}|${f.skill}`));
  for (const b of boards) {
    const [city, skill] = b.split("|");
    const rows = LB.board({ city, skill, tukang: TUKANG, facts, now: T0 });
    assert.ok(rows.length > 0 && rows[0].gate.jobs >= 5 && rows[0].gate.owners >= 3, b);
  }
  assert.equal(LEADERBOARD.gate.minJobs, 5);
  assert.equal(LEADERBOARD.gate.minOwners, 3);
});

// ---- Correction round: Orders empty state per role (item A), leaderboard entry cards (item B) ----
test("Unit: Orders empty state is role-aware; tukang mode never shows the Find a tukang CTA (id + en)", () => {
  A.requestOtp("0812 0000 1234");
  A.verifyOtp("123456");
  R.start();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  const saved = {};
  for (const k of Object.keys(store)) if (/^mytukang:(homeowner|tukang):(bookings|jobPosts|notifications)$/.test(k)) { saved[k] = store[k]; delete store[k]; }
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const D = lang === "id" ? id : en;
    ST.setRole("homeowner");
    const h = page("#/orders");
    assert.ok(h.includes('data-empty="owner"') && h.includes(D["orders.emptyTitle"]) && h.includes(D["orders.emptyText"]) && h.includes(`<a class="btn" href="#/search">${D["orders.cta"]}</a>`));
    ST.setRole("tukang");
    const k = page("#/orders");
    assert.ok(k.includes('data-empty="tukang"') && k.includes(D["orders.tk.emptyTitle"]) && k.includes(D["orders.tk.emptyText"]) && k.includes(`<a class="btn" href="#/home">${D["orders.tk.cta"]}</a>`));
    assert.ok(!k.includes(D["orders.cta"]) && !k.includes('href="#/search"') && !k.includes(D["orders.emptyTitle"]), "no homeowner copy or CTA in tukang mode");
  }
  assert.equal(id["orders.tk.emptyTitle"], "Belum ada pekerjaan berjalan.");
  assert.equal(en["orders.tk.cta"], "See jobs near you");
  ST.setRole("homeowner");
  I.setLang("id");
  Object.assign(store, saved);
});

// Direction C (feature map §4.3): the tukang's own standing moved from a Beranda card to the Akun row "Peringkatmu".
test("Unit: the Akun 'Peringkatmu' row opens the leaderboard; it shows the rank, the E-22 progress, or Tukang Baru", async () => {
  const PR = await import(at("lib/profile.js"));
  const { myRankLine } = await import(at("components/rank.js"));
  const SD = await import(at("lib/standing.js"));
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const D = lang === "id" ? id : en;
    ST.setRole("homeowner");
    const h = page("#/home");
    // The owner leaderboard card moved off Rumah to Akun > Peringkat tukang (feature map §4.5).
    assert.ok(!h.includes('data-lb-entry="owner"') && page("#/account").includes('href="#/leaderboard"'));
    ST.setRole("tukang");
    for (const [tid, ranked] of [["t03", "1"], ["t19", "0"], ["t18", "0"]]) {
      PR.setProfileTukangId(tid);
      assert.ok(!page("#/home").includes("data-lb-entry"), "not on Beranda");
      const k = page("#/account");
      const x = TUKANG.find((y) => y.id === tid);
      const line = myRankLine(SD.domicileRank(x)).replaceAll("&", "&amp;");
      assert.ok(k.includes('data-lb-entry="tukang"') && k.includes(`data-ranked="${ranked}"`) && k.includes(D["home.lbTukangTitle"]) && k.includes(line), `${lang} ${tid}`);
      assert.ok(k.includes(`href="#/leaderboard?city=${x.city}&amp;skill=${x.skills[0]}"`));
    }
    assert.ok(myRankLine(SD.domicileRank(TUKANG.find((y) => y.id === "t19"))).startsWith(lang === "id" ? "Belum masuk papan peringkat" : "Not on the leaderboard yet"));
    assert.ok(myRankLine(SD.domicileRank(TUKANG.find((y) => y.id === "t18"))).includes(D["lb.new"]));
    assert.ok(myRankLine(SD.domicileRank(TUKANG.find((y) => y.id === "t03"))).startsWith("#1"));
  }
  PR.setProfileTukangId("t03");
  ST.setRole("homeowner");
  I.setLang("id");
});

// ---- Correction round: earnings entry card on the tukang Beranda (item C) ----
// Direction C (feature map §4.3): this month's earnings moved from a Beranda card to the Akun row "Penghasilan".
test("Unit: the tukang Akun row 'Penghasilan' shows this month's earnings (same total as the Earnings screen) and opens #/earnings", async () => {
  const PR = await import(at("lib/profile.js"));
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const D = lang === "id" ? id : en;
    ST.setRole("tukang");
    for (const tid of ["t03", "t13"]) {
      PR.setProfileTukangId(tid);
      assert.ok(!page("#/home").includes("data-earn-entry"), "not on Beranda");
      const home = page("#/account");
      const total = Number(page("#/earnings").match(/data-earn-total="(\d+)"/)[1]);
      assert.ok(total > 0, "the sample month has income");
      assert.ok(home.includes(`<a class="rowlink" href="#/earnings" data-row="earnings" data-earn-entry="${total}">`), `${lang} ${tid}`);
      assert.ok(home.includes(`<strong>${D["earn.title"]}</strong>`) && home.includes(` · Rp${total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}</span>`));
      assert.ok(!/platform/i.test(home));
    }
    ST.setRole("homeowner");
    assert.ok(!page("#/home").includes("data-earn-entry") && !page("#/account").includes("data-earn-entry"), "no earnings row in owner mode");
  }
  assert.equal(id["home.earnTitle"], "Penghasilan bulan ini");
  assert.equal(en["home.earnTitle"], "This month's earnings");
  PR.setProfileTukangId("t03");
  I.setLang("id");
});
