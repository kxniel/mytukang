// Completion, handover and double-blind review (spec .kiro/specs/completion-review/).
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
const MT = await import(at("lib/matching/index.js"));
const R = await import(at("lib/router.js"));
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const A = await import(at("lib/auth.js"));
const { availabilityOf } = await import(at("lib/availability.js"));
const { ORDER } = await import(at("lib/config.js"));
const { TUKANG, byId } = await import(at("data/tukang.js"));
const { COMMON, BY_TRADE } = await import(at("data/checklists.js"));

const N = 200;
const r = rng(Number(process.env.SEED) || 20261121);
const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (list) => list[int(0, list.length - 1)];
const HOUR = 3600000;
const DAY = 24 * HOUR;
const T0 = Date.UTC(2026, 10, 20, 2); // 20 Nov 2026, 09:00 WIB
const PHOTO = "data:image/jpeg;base64,AAAA";
const GPS = { lat: -6.9406, lng: 107.5776 };
const shot = (t) => ({ src: PHOTO, at: t, gps: { ...GPS } });

const rightAnswers = (o) => Object.fromEntries(S.quizFor(o.scope).map((q) => [q.id, q.correct]));
const randomOrder = (now = T0) => O.createOrder({ tukang: pick(TUKANG), now, days: int(1, 5) });
const paidOrder = (now = T0) => {
  let o = randomOrder(now);
  o = O.approveTukang(o, { now: now + 1 }).order;
  o = O.approveOwner(o, { now: now + 2, answers: rightAnswers(o) }).order;
  o = O.payDeposit(o, { now: now + 3 }).order;
  // The deposit counts toward Stage 1; the shortfall is topped up before work (Final §2.10).
  return E.fundStage(o, { n: 1, now: now + 4 }).order;
};
const started = (o, now) => C.startWork(o, { now, before: Array.from({ length: int(1, 3) }, () => shot(now)) }).order;
const afterOf = (o, t) => o.work.before.map((b) => ({ beforeId: b.id, ...shot(t), sameAngle: true }));
// P9 (spec leaderboard-escrow B2-B3): stages before the last are proofed,
// confirmed and released, and the next one funded and started, before the handover.
const throughStages = (o, t) => {
  for (let n = 1; n < E.lastStageNo(o); n++) {
    o = E.submitStageProof(o, { n, now: t, photos: [shot(t)] }).order;
    o = E.confirmStage(o, { n, now: t }).order;
    o = E.fundStage(o, { n: n + 1, now: t }).order;
    o = E.startStage(o, { n: n + 1, now: t }).order;
  }
  return o;
};
const submit = (o, now) => C.submitCompletion(throughStages(o, now), { now, after: afterOf(o, now), checks: C.checklistOf(o), note: "Selesai, sudah dibersihkan." });
// A completed order: confirmed by the homeowner, or auto-released after the class window.
const completed = (now = T0) => {
  let o = submit(started(paidOrder(now), now + HOUR), now + 2 * HOUR).order;
  o = r() < 0.5 ? C.confirmCompletion(o, { now: now + 3 * HOUR, checks: C.checklistOf(o) }).order : O.sweep(o, now + 2 * HOUR + C.inspectionHoursOf(o) * HOUR + int(0, 5) * HOUR);
  assert.ok(E.DONE_STATES.includes(o.escrow.state), o.escrow.state);
  return o;
};
// Keputusan Final C-01, written out independently of lib/config.js.
const WINDOW = { light: 24, medium: 48, heavy: 72 };
const withClass = (o, cls) => ({ ...o, deal: { ...o.deal, cls, warrantyDays: ORDER.warrantyDays[cls] } });
const sum = (o, kind) => o.escrow.ledger.filter((m) => m.kind === kind).reduce((s, m) => s + m.amount, 0);

// Feature: completion-review, Property 1: review visibility never reverses
test("Property 1: review visibility never reverses (hidden -> revealed only)", () => {
  for (let i = 0; i < N; i++) {
    let o = completed();
    const done = o.completion.doneAt;
    let seen = null; // the revealed record, frozen
    let now = done;
    for (let s = 0, n = int(2, 14); s < n; s++) {
      const a = pick(["tukang", "owner", "tukangBad", "ownerBad", "sweep", "sweepBack", "reveal", "time"]);
      if (a === "time") now += int(0, 30) * HOUR;
      if (a === "tukang") o = RV.reviewTukang(o, { stars: int(1, 5), text: "Rapi", now }).order;
      if (a === "tukangBad") o = RV.reviewTukang(o, { stars: pick([0, 6, 2.5, null]), now }).order;
      if (a === "owner") o = RV.reviewOwner(o, { answers: { ready: pick(RV.ANSWERS), again: pick(RV.ANSWERS) }, text: "Ok", now }).order;
      if (a === "ownerBad") o = RV.reviewOwner(o, { answers: { ready: "maybe" }, text: "x".repeat(int(0, 200)), now }).order;
      if (a === "sweep") o = O.sweep(o, now);
      // Time going backwards (a clock change) must not hide anything either.
      if (a === "sweepBack") o = O.sweep(o, done - int(0, 100) * HOUR);
      if (a === "reveal") o = { ...o, reviews: RV.reveal(o.reviews, pick([now, done - DAY, done + 100 * HOUR])) };
      const rv = o.reviews;
      if (seen) {
        assert.equal(rv.state, "revealed", "revealed stays revealed");
        assert.equal(rv.revealedAt, seen.revealedAt);
        assert.deepEqual([rv.tukang, rv.owner], [seen.tukang, seen.owner], "nothing changes after the reveal");
      }
      if (rv.state === "revealed") {
        seen = seen || rv;
        assert.ok(RV.bothIn(rv) || rv.revealedAt === rv.closesAt, "revealed only when both are in or the window closed");
        for (const v of ["owner", "tukang"]) assert.deepEqual(RV.visibleTo(o, v), { tukang: rv.tukang, owner: rv.owner, revealed: true }, "both shown at once");
      } else {
        assert.equal(RV.visibleTo(o, "owner").owner, null, "the homeowner never sees the tukang's assessment early");
        assert.equal(RV.visibleTo(o, "tukang").tukang, null, "the tukang never sees the homeowner's review early");
      }
    }
  }
});

// Feature: completion-review, Property 2: no review without a completed paid order
test("Property 2: a review is accepted only for a completed, paid order", () => {
  const drive = (now) => {
    let o = randomOrder(now);
    const steps = int(0, 9);
    const acts = [
      (x) => O.approveTukang(x, { now: now + 1 }), (x) => O.approveOwner(x, { now: now + 2, answers: rightAnswers(x) }),
      (x) => O.payDeposit(x, { now: now + 3 }), (x) => C.startWork(x, { now: now + 4, before: [shot(now + 4)] }),
      (x) => (x.work ? submit(x, now + 5) : { order: x }), (x) => C.confirmCompletion(x, { now: now + 6, checks: C.checklistOf(x) }),
      (x) => ({ ok: true, order: O.sweep(x, now + 5 + int(0, 60) * HOUR) }),
    ];
    for (let s = 0; s < steps; s++) {
      if (r() < 0.12) o = O.cancelOrder(o, { now: now + s }).order;
      else if (r() < 0.1) o = C.raiseDispute(o, { by: pick(["owner", "tukang"]), reason: "quality", photos: [shot(now + 5)], now: now + 5 }).order;
      else if (r() < 0.05) o = O.sweep(o, now + int(30, 80) * HOUR);
      else o = (acts[s] || pick(acts))(o).order;
    }
    return o;
  };
  const states = new Set();
  for (let i = 0; i < N; i++) {
    const o = drive(T0);
    states.add(o.escrow.state);
    const paid = E.DONE_STATES.includes(o.escrow.state) && Number.isFinite(o.completion?.doneAt);
    const now = (o.completion?.doneAt ?? T0) + int(0, 47) * HOUR;
    // Accepted => completed and paid; a paid order takes reviews while its window is open.
    const ok = paid && o.reviews.state === "hidden" && now < o.reviews.closesAt;
    const a = RV.reviewTukang(o, { stars: int(1, 5), now });
    const b = RV.reviewOwner(o, { answers: { ready: "yes", again: "no" }, now });
    if (a.ok || b.ok) assert.ok(paid, `review accepted in ${o.escrow.state}`);
    assert.equal(a.ok, ok, `homeowner review in ${o.escrow.state}`);
    assert.equal(b.ok, ok, `tukang assessment in ${o.escrow.state}`);
    if (!ok) assert.ok(a.order === o && b.order === o, "a refused review changes nothing");
    // Forged orders: PAID without a completion, or a completion without PAID.
    const forged = pick([{ ...o, escrow: { ...o.escrow, state: "PAID" }, completion: undefined, reviews: RV.newReviews(T0) },
      { ...o, escrow: { ...o.escrow, state: pick(["SUBMITTED", "RELEASED", "DISPUTED", "REFUNDED"]) }, completion: { doneAt: T0 }, reviews: RV.newReviews(T0) }]);
    assert.equal(RV.reviewTukang(forged, { stars: 5, now: T0 + 1 }).ok, false);
    assert.equal(RV.reviewOwner(forged, { answers: { ready: "yes", again: "yes" }, now: T0 + 1 }).ok, false);
    assert.deepEqual(RV.entriesOf([forged, o].map((x) => ({ ...x, reviews: { ...(x.reviews || RV.newReviews(T0)), state: "revealed", tukang: { stars: 5 } } }))).map((e) => e.id), paid ? [o.id] : [], "only paid orders feed the rating");
  }
  assert.ok(states.size >= 6, `walks reach many states: ${[...states]}`);
});

// Feature: completion-review, Property 3: the 4th job between the same pair within 90 days never changes the rating
test("Property 3: the 4th job of the same homeowner-tukang pair within 90 days never changes the rating", () => {
  const OWNERS = ["h1", "h2", "h3", "h4"];
  const IDS = ["t03", "t07", "t13"];
  const job = MT.searchJob("painting", "2026-11-23");
  for (let i = 0; i < N; i++) {
    let k = 0;
    const e = (ownerId, tukangId, t) => ({ id: `e${k++}`, ownerId, tukangId, at: t, stars: int(1, 5) });
    const base = Array.from({ length: int(0, 20) }, () => e(pick(OWNERS), pick(IDS), T0 + int(-400, 400) * DAY + int(0, 23) * HOUR));
    // Three counted jobs of a fresh pair inside 90 days, maybe later jobs of the pair too.
    const t1 = T0 + int(-100, 100) * DAY;
    const t2 = t1 + int(0, 40) * DAY + 1;
    const t3 = t2 + int(0, 40) * DAY + 1;
    const tid = pick(IDS);
    const three = [e("pair", tid, t1), e("pair", tid, t2), e("pair", tid, t3)];
    const later = r() < 0.5 ? [e("pair", tid, t1 + 90 * DAY + int(0, 200) * DAY)] : [];
    const t4 = t3 + 1 + Math.floor(r() * Math.max(0, t1 + 90 * DAY - t3 - 2));
    const fourth = e("pair", tid, t4);
    const without = [...base, ...three, ...later];
    const withIt = [...without, fourth];
    assert.ok(t4 > t3 && t4 - t1 < 90 * DAY);
    assert.deepEqual(RV.ratingInputs(withIt), RV.ratingInputs(without), "rating inputs unchanged");
    const tk = byId(tid);
    assert.equal(MT.inputsFor(tk, job, { ratings: RV.ratingInputs(withIt) }).stars, MT.inputsFor(tk, job, { ratings: RV.ratingInputs(without) }).stars, "Bayesian rating unchanged");
    // Any 90-day window holds at most 3 counted jobs of one pair.
    const counted = RV.countedEntries(withIt);
    for (const c of counted) {
      const n = counted.filter((x) => x.ownerId === c.ownerId && x.tukangId === c.tukangId && x.at > c.at - 90 * DAY && x.at <= c.at).length;
      assert.ok(n <= ORDER.collusion.maxJobs, `pair ${c.ownerId}|${c.tukangId}: ${n} in 90 days`);
    }
  }
});

// Feature: completion-review, Property 4: escrow never PAID before confirmation or the class auto-release; hold = exactly 10% of team wage
test("Property 4: escrow never reaches PAID before the homeowner's confirmation or the class auto-release (24/48/72 h); the warranty hold is exactly 10% of the team wage", () => {
  const STATES_SEEN = new Set();
  for (let i = 0; i < N; i++) {
    let o = withClass(paidOrder(), pick(Object.keys(WINDOW)));
    const H = WINDOW[o.deal.cls] * HOUR;
    let now = T0 + 10;
    let clock = now; // the latest time any step ran at (the wall clock of this walk)
    for (let s = 0, n = int(3, 16); s < n; s++) {
      const a = pick(["start", "startBad", "submit", "submitBad", "confirm", "confirm", "confirmBad", "sweep", "time", "time", "dispute", "retention"]);
      now += int(0, 3) * HOUR + int(0, 59) * 60000;
      if (a === "time") now += int(0, 30) * HOUR;
      if (a === "start") o = started(o, now);
      if (a === "startBad") o = C.startWork(o, { now, before: pick([[], [{ src: "x", at: now, gps: GPS }], [{ ...shot(now), gps: null }]]) }).order;
      if (a === "submit" && o.work) o = submit(o, now).order;
      if (a === "submitBad" && o.work) {
        const after = afterOf(o, now);
        const bad = pick(["photo", "angle", "check", "note"]);
        const res = C.submitCompletion(o, {
          now, note: bad === "note" ? " " : "ok",
          after: bad === "photo" ? after.slice(1) : bad === "angle" ? after.map((x) => ({ ...x, sameAngle: false })) : after,
          checks: bad === "check" ? C.checklistOf(o).slice(1) : C.checklistOf(o),
        });
        assert.equal(res.ok, false, `submission with a missing ${bad}`);
      }
      if (a === "confirm") o = C.confirmCompletion(o, { now, checks: C.checklistOf(o) }).order;
      if (a === "confirmBad") assert.equal(C.confirmCompletion(o, { now, checks: C.checklistOf(o).slice(0, -1) }).ok, false);
      if (a === "sweep") o = O.sweep(o, now);
      if (a === "retention") { const t = now + int(0, 40) * DAY; clock = Math.max(clock, t); o = O.sweep(o, t); }
      clock = Math.max(clock, now);
      if (a === "dispute" && r() < 0.3) o = C.raiseDispute(o, { by: pick(["owner", "tukang"]), reason: pick(C.DISPUTE_REASONS), photos: [shot(now)], now }).order;
      STATES_SEEN.add(o.escrow.state);
      const st = o.escrow.state;
      if (o.completion) assert.equal(o.completion.autoReleaseAt - o.completion.submittedAt, H, `timer of a ${o.deal.cls} job`);
      if (["RELEASED", "PAID", "RETENSI_DITAHAN"].includes(st)) {
        const sub = o.escrow.log.find((l) => l.to === "SUBMITTED");
        const rel = o.escrow.log.find((l) => l.from === "SUBMITTED" && l.to === "RELEASED");
        assert.ok(sub && rel, "PAID only through SUBMITTED -> RELEASED");
        const confirmed = rel.by === "owner" && rel.at < sub.at + H && o.completion.handover.owner?.at === rel.at
          && C.checklistOf(o).every((c) => o.completion.ownerChecks.includes(c));
        const auto = rel.by === "system" && rel.at >= sub.at + H && clock >= sub.at + H && o.completion.handover.system?.at === rel.at;
        assert.ok(confirmed || auto, `released by ${rel.by} ${(rel.at - sub.at) / HOUR} h after the submission`);
        // 10% of each person's wage, carved out at every stage (C-06): within a
        // rupiah per stage of 10% of the team wage (each stage rounds its own share).
        const expect = Math.round((o.deal.teamWage * 10) / 100);
        assert.ok(Math.abs(o.retention.amount - expect) <= o.stages.length, `retention ${o.retention.amount} ~ ${expect}`);
        assert.equal(o.retention.amount, C.retentionOf(o));
        assert.equal(o.retention.base, o.deal.teamWage);
        assert.equal(o.escrow.held, o.retention.status === "held" ? o.retention.amount : 0);
        // Everything the homeowner paid has gone out: per person, the store, the platform fee.
        assert.equal(sum(o, "stage_release") + sum(o, "fee") + sum(o, "retention_release") + o.escrow.held, o.total, "the money flow closes with no remainder");
        if (o.retention.status === "released") assert.ok(o.retention.releasedAt >= rel.at + o.deal.warrantyDays * DAY);
      } else {
        // Before the handover only stages before the last that were confirmed or
        // auto-released may have been paid out (minus their retention).
        assert.equal(sum(o, "retention_release"), 0, `no retention release in ${st}`);
        const out = o.escrow.ledger.filter((m) => m.kind === "stage_release" || m.kind === "fee");
        for (const m of out) {
          const n = Number(m.key.split(":stage:")[1].split(":")[0]);
          const stg = o.stages.find((x) => x.no === n);
          assert.ok(n < o.stages.length && (E.isSettled(stg) || stg.state === "DISPUTED"), `paid from stage ${n} in ${stg.state}`);
        }
      }
      if (st === "DISPUTED") assert.equal(o.escrow.log[o.escrow.log.length - 1].reason, "dispute");
    }
  }
  for (const s of ["IN_PROGRESS", "SUBMITTED", "RETENSI_DITAHAN", "DISPUTED"]) assert.ok(STATES_SEEN.has(s), s);
});

// ---- Units --------------------------------------------------------------------

test("Unit: the handover record holds both names, both times, the checklist and the pairs", () => {
  let o = withClass(paidOrder(), "medium");
  const H = 48 * HOUR;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0 + HOUR), shot(T0 + HOUR)] }).order;
  o = submit(o, T0 + 5 * HOUR).order;
  assert.equal(o.escrow.state, "SUBMITTED");
  assert.equal(o.completion.autoReleaseAt, T0 + 5 * HOUR + H);
  const conf = C.confirmCompletion(o, { now: T0 + 6 * HOUR, checks: C.checklistOf(o) }).order;
  assert.deepEqual(C.handoverOf(conf), {
    orderId: o.id, checklist: C.checklistOf(o), pairs: 2,
    tukang: { name: o.scope.header.tukang, at: T0 + 5 * HOUR },
    owner: { name: o.scope.header.owner, at: T0 + 6 * HOUR },
    system: null,
  });
  assert.equal(conf.completion.doneAt, T0 + 6 * HOUR);
  assert.equal(conf.completion.by, "owner");
  assert.deepEqual(conf.escrow.log.slice(-4).map((l) => `${l.from}>${l.to}:${l.by}`), ["IN_PROGRESS>SUBMITTED:tukang", "SUBMITTED>RELEASED:owner", "RELEASED>PAID:system", "PAID>RETENSI_DITAHAN:system"]);
  assert.equal(C.confirmCompletion(o, { now: T0 + 5 * HOUR + H, checks: C.checklistOf(o) }).error, "late", "after the window the system has released it");
  // Silent homeowner: the system signs at the class deadline, never earlier.
  assert.equal(O.sweep(o, T0 + 5 * HOUR + H - 1).escrow.state, "SUBMITTED");
  const auto = O.sweep(o, T0 + 5 * HOUR + H + 11 * HOUR);
  assert.equal(auto.escrow.state, "RETENSI_DITAHAN");
  assert.deepEqual(C.handoverOf(auto).system, { at: T0 + 5 * HOUR + H });
  assert.equal(C.handoverOf(auto).owner, null);
  assert.equal(auto.reviews.closesAt, T0 + 5 * HOUR + H + 48 * HOUR, "the review window applies to an auto-released job");
});

test("Unit: Penilaian Pemilik has no star field (nor rating, average or score)", () => {
  const o = completed();
  const res = RV.reviewOwner(o, { answers: { ready: "yes", again: "yes" }, text: "Tepat bayar", stars: 5, rating: 4, average: 3, now: o.completion.doneAt + 1 });
  assert.ok(res.ok);
  const rec = res.order.reviews.owner;
  assert.deepEqual(Object.keys(rec).sort(), ["answers", "at", "facts", "flags", "text"]);
  const keys = JSON.stringify(rec).match(/"[a-zA-Z]+":/g).map((k) => k.slice(1, -2).toLowerCase());
  assert.ok(!keys.some((k) => /star|rating|avg|average|score/.test(k)), keys.join());
  assert.deepEqual(Object.keys(rec.facts).sort(), ["paidOnTime", "scopeRespected", "suguhan"]);
  assert.deepEqual(rec.answers, { ready: "yes", again: "yes" });
  // 140 characters at most; phone numbers masked.
  assert.equal(RV.reviewOwner(o, { answers: { ready: "yes", again: "no" }, text: "x".repeat(141), now: o.completion.doneAt + 1 }).error, "long");
  const masked = RV.reviewOwner(o, { answers: { ready: "yes", again: "no" }, text: "WA 0812 3456 7890", now: o.completion.doneAt + 1 }).order.reviews.owner;
  assert.ok(!masked.text.includes("3456") && masked.flags.includes("phone") && masked.flags.includes("offapp"));
});

// Keputusan Final v1.1 §2.4, §3.13, §2.9 (repair R2, Task 6).
test("Unit: a dispute freezes release (no confirmation, no auto-release, no money out)", () => {
  let o = submit(started(paidOrder(), T0 + HOUR), T0 + 2 * HOUR).order;
  assert.equal(o.escrow.state, "SUBMITTED");
  const deadline = o.completion.autoReleaseAt;
  assert.equal(C.raiseDispute(o, { by: "owner", reason: "quality", photos: [], now: T0 + 3 * HOUR }).error, "photos", "a photo is required");
  assert.equal(C.raiseDispute(o, { by: "owner", reason: "", photos: [shot(T0)], now: T0 + 3 * HOUR }).error, "reason");
  assert.equal(C.raiseDispute(o, { by: "owner", reason: "quality", photos: [shot(T0)], now: deadline }).error, "state", "not after the class deadline");
  const d = C.raiseDispute(o, { by: "owner", reason: "not_scope", photos: [shot(T0 + 3 * HOUR)], now: T0 + 3 * HOUR }).order;
  assert.equal(d.escrow.state, "DISPUTED");
  assert.equal(d.status, "disputed");
  assert.deepEqual(d.escrow.log[d.escrow.log.length - 1], { by: "owner", at: T0 + 3 * HOUR, from: "SUBMITTED", to: "DISPUTED", reason: "dispute" });
  assert.equal(d.dispute.reason, "not_scope");
  assert.equal(d.dispute.stage, E.lastStageNo(d));
  assert.equal(C.confirmCompletion(d, { now: T0 + 4 * HOUR, checks: C.checklistOf(d) }).ok, false);
  assert.equal(C.autoRelease(d, T0 + 100 * HOUR).ok, false);
  const later = O.sweep(d, T0 + 400 * HOUR);
  assert.equal(later, d, "the sweep leaves a dispute untouched");
  // Only the tukang's part is frozen: a kenek's share of the disputed stage still went out (§3.6).
  const kenekOut = d.escrow.ledger.filter((m) => m.key.includes(":kenek:"));
  assert.equal(kenekOut.length, d.deal.persons.filter((p) => p.role === "kenek").length);
  assert.deepEqual(d.escrow.ledger.filter((m) => !m.key.includes(":kenek:")), o.escrow.ledger, "nothing else moved");
  assert.equal(RV.reviewTukang(later, { stars: 5, now: T0 + 5 * HOUR }).ok, false);
  // No dispute while the work is in progress (no IN_PROGRESS -> DISPUTED edge).
  const w = started(paidOrder(), T0 + HOUR);
  assert.equal(C.raiseDispute(w, { by: "tukang", reason: "payment", photos: [shot(T0)], now: T0 + 2 * HOUR }).error, "state");
});

test("Unit: a dispute over one stage freezes only that stage; later stages still fund, work and release", () => {
  // A 3-stage order (3+ days): dispute stage 1, the job goes on.
  let o = O.createOrder({ tukang: byId("t13"), now: T0, days: 4 });
  o = O.approveOwner(O.approveTukang(o, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = E.fundStage(O.payDeposit(o, { now: T0 + 3 }).order, { n: 1, now: T0 + 4 }).order;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0 + HOUR)] }).order;
  assert.equal(o.stages.length, 3);
  o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  const d = C.raiseDispute(o, { by: "owner", reason: "quality", photos: [shot(T0 + 3 * HOUR)], now: T0 + 3 * HOUR });
  assert.ok(d.ok);
  assert.equal(d.order.escrow.state, "IN_PROGRESS", "the order goes on");
  assert.equal(E.stageOf(d.order, 1).state, "DISPUTED");
  const heldAtDispute = d.order.escrow.held;
  // Stage 2 can still be funded, started, proofed and released.
  let x = E.fundStage(d.order, { n: 2, now: T0 + 4 * HOUR }).order;
  x = E.startStage(x, { n: 2, now: T0 + 5 * HOUR }).order;
  x = E.submitStageProof(x, { n: 2, now: T0 + 6 * HOUR, photos: [shot(T0 + 6 * HOUR)] }).order;
  x = E.confirmStage(x, { n: 2, now: T0 + 7 * HOUR }).order;
  assert.equal(E.stageOf(x, 2).state, "RETENSI_DITAHAN", "the undisputed stage was released and paid");
  assert.equal(E.stageOf(x, 1).state, "DISPUTED", "the disputed stage stays frozen");
  assert.ok(x.escrow.held >= E.stageOf(x, 1).dispute.frozen, "the frozen part is still held");
  assert.ok(heldAtDispute > 0);
  // The sweep never auto-releases a disputed stage.
  assert.equal(E.stageOf(O.sweep(x, T0 + 500 * HOUR), 1).state, "DISPUTED");
});

test("Unit: direct settlement (NEGOSIASI) pauses the timer; 7 days without agreement goes to mediation", () => {
  let o = submit(started(paidOrder(), T0 + HOUR), T0 + 2 * HOUR).order;
  const left = o.completion.autoReleaseAt - (T0 + 3 * HOUR);
  const n = O.negotiate(o, { by: "owner", now: T0 + 3 * HOUR });
  assert.ok(n.ok);
  assert.equal(n.order.escrow.state, "NEGOSIASI");
  assert.equal(O.sweep(n.order, o.completion.autoReleaseAt + HOUR).escrow.state, "NEGOSIASI", "no auto-release while negotiating");
  // Agreement: back to SUBMITTED, the timer resumes with the time that was left.
  const g = O.agree(n.order, { by: "tukang", now: T0 + 30 * HOUR });
  assert.equal(g.order.escrow.state, "SUBMITTED");
  assert.equal(g.order.completion.autoReleaseAt, T0 + 30 * HOUR + left);
  // No agreement for 7 days: DISPUTED (mediation) by itself.
  const t = O.sweep(n.order, T0 + 3 * HOUR + 7 * DAY);
  assert.equal(t.escrow.state, "DISPUTED");
  assert.equal(t.escrow.log.at(-1).reason, "negotiation_timeout");
});

test("Unit: start needs a before photo; checklist per trade from Scope part 8", () => {
  const o = paidOrder();
  assert.equal(C.startWork(o, { now: T0 + 1, before: [] }).error, "before");
  assert.equal(O.startOrder(o, { now: T0 + 1 }).ok, false);
  const paint = O.createOrder({ tukang: byId("t07"), now: T0, skill: "painting" });
  assert.deepEqual(paint.scope.completion.checklist, [...BY_TRADE.painting, ...COMMON]);
  const tile = O.createOrder({ tukang: byId("t03"), now: T0, skill: "tiling" });
  assert.deepEqual(C.checklistOf(tile), [...BY_TRADE.tiling, ...COMMON]);
  const legacy = { ...tile, scope: { ...tile.scope, completion: { items: [] } } };
  assert.deepEqual(C.checklistOf(legacy), [...BY_TRADE.tiling, ...COMMON], "older orders derive it from the skill");
});

// Keputusan Final v1.1 C-06, §2.3 step 5, §2.9 PAID -> RETENSI_DITAHAN (repair R2, Task 4).
test("Unit: retention = 10% of each person's wage, carved out at EVERY stage release, released once at the warranty end", () => {
  const two = O.createOrder({ tukang: byId("t03"), now: T0, days: 2 });
  assert.equal(two.stages.length, 2);
  for (const st of two.stages) for (const [id, w] of Object.entries(st.wages)) assert.equal(st.retention[id], Math.round(w * 0.1), `stage ${st.no} ${id}`);
  let o = O.approveOwner(O.approveTukang(two, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(two) }).order;
  o = E.fundStage(O.payDeposit(o, { now: T0 + 3 }).order, { n: 1, now: T0 + 4 }).order;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0 + HOUR)] }).order;
  o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  o = E.confirmStage(o, { n: 1, now: T0 + 3 * HOUR }).order;
  const s1 = E.stageOf(o, 1);
  // Stage 1 (not the final stage) already keeps its retention: PAID -> RETENSI_DITAHAN.
  assert.deepEqual(s1.log.slice(-3).map((l) => l.to), ["RELEASED", "PAID", "RETENSI_DITAHAN"]);
  assert.equal(s1.retentionHeld, Object.values(s1.retention).reduce((a, v) => a + v, 0));
  assert.equal(E.sumOf(o.escrow, "stage_release", "tk1"), s1.wages.tk1 - s1.retention.tk1 + s1.transport.tk1, "wage minus retention + transport");
  assert.equal(E.sumOf(o.escrow, "fee", "platform"), s1.fee, "the fee of the stage to the platform");
  o = E.startStage(E.fundStage(o, { n: 2, now: T0 + 4 * HOUR }).order, { n: 2, now: T0 + 5 * HOUR }).order;
  o = submit(o, T0 + 6 * HOUR).order;
  o = C.confirmCompletion(o, { now: T0 + 7 * HOUR, checks: C.checklistOf(o) }).order;
  assert.equal(o.escrow.state, "RETENSI_DITAHAN");
  assert.equal(o.retention.amount, C.retentionOf(o), "every stage's retention");
  assert.equal(o.retention.until, T0 + 7 * HOUR + o.deal.warrantyDays * DAY);
  assert.equal(o.escrow.held, o.retention.amount);
  const early = O.sweep(o, o.retention.until - 1);
  assert.ok(early.retention.status === "held" && early.escrow.held === o.retention.amount, "not before the warranty ends");
  const rel = O.sweep(o, o.retention.until + DAY);
  assert.equal(rel.retention.status, "released");
  assert.equal(rel.escrow.held, 0);
  assert.equal(rel.escrow.state, "PAID");
  assert.ok(rel.stages.every((x) => x.state === "PAID"));
  assert.equal(rel.escrow.ledger.filter((m) => m.kind === "retention_release").length, 2, "one row per stage and person");
  assert.equal(O.sweep(rel, o.retention.until + 9 * DAY), rel, "released once");
  assert.equal(C.releaseRetention({ ...o, claim: { at: T0 } }, o.retention.until + DAY).ok, false, "a claim keeps it held");
});

// Keputusan Final v1.1 §2.1 point 3, F-03, §3.6 (repair R2, Task 5).
test("Unit: per-person money: the tukang and each kenek are paid to their own rows; kenek money never passes through the tukang", () => {
  const job = { id: "jk", trade: "painting", answers: { pay: "daily" }, workClass: { class: "medium" },
    ahsp: { tier: "standard", result: { team: { tukang: 1, kenek: 1, days: 2, size: 2 }, wages: { tukang: { mid: 200_000 }, kenek: { mid: 130_000 } },
      labour: { daily: { mid: 660_000 }, borongan: { mid: 600_000 } }, roles: [], transport: { amount: null }, goodsTotal: { standard: 450_000 }, parts: [], materials: [], equipment: [] } } };
  let o = O.createOrder({ tukang: byId("t07"), now: T0, post: job, days: 2 });
  assert.deepEqual(o.deal.persons.map((p) => [p.id, p.role, p.wage]), [["tk1", "tukang", 400_000], ["kn1", "kenek", 260_000]], "Final §2.2 team");
  assert.equal(o.deal.fee, 66_000, "10% of the team wage 660.000");
  assert.equal(o.deal.materials.channel, "A", "daily default: the homeowner buys the materials (BH-02)");
  assert.equal(o.deal.depositBase, 660_000, "Channel A materials are not in the deposit base");
  o = O.approveOwner(O.approveTukang(o, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = E.fundStage(O.payDeposit(o, { now: T0 + 3 }).order, { n: 1, now: T0 + 4 }).order;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0 + HOUR)] }).order;
  o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  o = E.confirmStage(o, { n: 1, now: T0 + 3 * HOUR }).order;
  const rows = o.escrow.ledger.filter((m) => m.kind === "stage_release");
  // P12 (D-07): each person's row also carries their own stage transport (t07 lives in Bekasi: the cap applies).
  const tr = o.stages[0].transport;
  assert.ok(tr.tk1 > 0 && tr.kn1 === tr.tk1, "the kenek travels with the team: same transport");
  assert.deepEqual(rows.map((m) => [m.to, m.amount]), [["tk1", 180_000 + tr.tk1], ["kn1", 117_000 + tr.kn1]], "Final §2.3: worker 90%, helper 90% of the stage wage, + own transport");
  assert.ok(rows.every((m) => m.key.endsWith(":" + m.to)), "one key per person");
  const m = C.moneyView(o);
  assert.equal(m.people.kn1, 117_000 + tr.kn1);
  assert.equal(m.people.tk1, 180_000 + tr.tk1, "the tukang's rows never include the kenek's money");
});

// Keputusan Final v1.1 F-18, §2.9 RELEASED -> HELD (repair R2, Task 6).
test("Unit: a failed payout returns the money to escrow (RELEASED -> HELD, payout gagal)", () => {
  let o = O.createOrder({ tukang: byId("t03"), now: T0, days: 2 });
  o = O.approveOwner(O.approveTukang(o, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = E.fundStage(O.payDeposit(o, { now: T0 + 3 }).order, { n: 1, now: T0 + 4 }).order;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0 + HOUR)] }).order;
  o = E.submitStageProof(o, { n: 1, now: T0 + 2 * HOUR, photos: [shot(T0 + 2 * HOUR)] }).order;
  const heldBefore = o.escrow.held;
  const rel = E.releaseStage(o, 1, { at: T0 + 3 * HOUR, by: "owner" }).order;
  assert.equal(E.stageOf(rel, 1).state, "RELEASED");
  const back = E.settlePayout(rel, 1, { at: T0 + 4 * HOUR, failed: true });
  assert.ok(back.ok);
  assert.equal(E.stageOf(back.order, 1).state, "HELD");
  assert.equal(E.stageOf(back.order, 1).log.at(-1).reason, "payout_failed");
  assert.equal(back.order.escrow.held, heldBefore, "every released rupiah came back");
});

// Keputusan Final v1.1 §3.1, §2.9 IN_PROGRESS -> LINGKUP_TIDAK_DAPAT_DILAKSANAKAN (repair R2, Task 6).
test("Unit: scope cannot be carried out after a rejected change order: pro-rata stop, then REFUNDED", () => {
  let o = O.createOrder({ tukang: byId("t03"), now: T0, days: 2 });
  o = O.approveOwner(O.approveTukang(o, { now: T0 + 1 }).order, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = E.fundStage(O.payDeposit(o, { now: T0 + 3 }).order, { n: 1, now: T0 + 4 }).order;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0 + HOUR)] }).order;
  assert.equal(O.scopeNotPossible(o, { now: T0 + 2 * HOUR, coId: "co1" }).error, "no_rejected_co");
  o = O.proposeChange(o, { by: "tukang", description: "Rotten frame", basis: { days: 1 }, photos: [shot(T0 + 2 * HOUR)], minutes: 60, now: T0 + 2 * HOUR }).order;
  o = O.rejectChange(o, { id: "co1", by: "owner", now: T0 + 3 * HOUR }).order;
  const r = O.scopeNotPossible(o, { now: T0 + 4 * HOUR, coId: "co1" });
  assert.ok(r.ok);
  assert.deepEqual(r.order.escrow.log.slice(-2).map((l) => l.to), ["LINGKUP_TIDAK_DAPAT_DILAKSANAKAN", "REFUNDED"]);
  assert.equal(r.order.escrow.held, 0, "nothing was paid yet: everything back to the homeowner");
  assert.equal(r.order.cancel.strike, undefined, "no strike, no penalty");
});

test("Unit: completing frees the tukang (Tersedia, JK-04) and the calendar lock; feeds ratings and leaderboard inputs", () => {
  const tk = byId("t03"); // no seed status, no homecoming, no seeded calendar
  let o = O.createOrder({ tukang: tk, now: T0, days: 2 });
  o = O.approveTukang(o, { now: T0 + 1 }).order;
  assert.ok(o.lock && MT.lockedOn(tk, o.date, { bookings: [o] }), "locked after the tukang's approval");
  o = O.approveOwner(o, { now: T0 + 2, answers: rightAnswers(o) }).order;
  o = O.payDeposit(o, { now: T0 + 3 }).order;
  o = E.fundStage(o, { n: 1, now: T0 + 4 }).order;
  o = C.startWork(o, { now: T0 + HOUR, before: [shot(T0)] }).order;
  assert.equal(availabilityOf(tk, { bookings: [o], today: o.date }).state, "working");
  o = submit(o, T0 + 2 * HOUR).order;
  o = C.confirmCompletion(o, { now: T0 + 3 * HOUR, checks: C.checklistOf(o) }).order;
  assert.equal(o.lock, false);
  assert.equal(availabilityOf(tk, { bookings: [o], today: o.date }).state, "available", "back to Tersedia");
  assert.equal(MT.lockedOn(tk, o.date, { bookings: [o] }), false, "calendar lock freed");
  o = RV.reviewTukang(o, { stars: 5, now: T0 + 4 * HOUR }).order;
  assert.equal(o.reviews.state, "hidden");
  o = RV.reviewOwner(o, { answers: { ready: "yes", again: "yes" }, now: T0 + 5 * HOUR }).order;
  assert.equal(o.reviews.state, "revealed");
  assert.equal(o.reviews.revealedAt, T0 + 5 * HOUR);
  assert.deepEqual(RV.ratingInputs(RV.entriesOf([o])), { [o.tukangId]: { sum: 5, n: 1 } });
  const lb = C.leaderboardInputs([o], o.tukangId, { now: T0 + 6 * HOUR });
  assert.deepEqual(lb, { completed: 1, onTime: 1, onTimeRate: 1, quality: { sum: 5, n: 1 }, disputes: 0 });
  assert.equal(C.leaderboardInputs([o], o.tukangId, { now: T0 + 91 * DAY }).completed, 0, "90-day window");
});

test("Unit: the screens render the flow (completion and review routes)", () => {
  A.requestOtp("0812 0000 0000");
  A.verifyOtp("123456");
  R.start();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  let o = paidOrder(Date.now() - 60000);
  const save = (x) => { store["mytukang:homeowner:bookings"] = JSON.stringify([x]); return x; };
  save(o);
  assert.ok(page(`#/complete/${o.id}`).includes('data-action="start"'));
  o = save(C.startWork(o, { now: Date.now(), before: [shot(Date.now())] }).order);
  let html = page(`#/complete/${o.id}`);
  // P9: a stage before the last asks for its proof first; the handover form comes with the last stage.
  if (o.stages.length > 1) {
    assert.ok(html.includes("data-stage-proof") && !html.includes("data-submit") && !html.includes("data-dispute"), "no dispute before a stage is submitted");
    o = save(throughStages(o, Date.now()));
    html = page(`#/complete/${o.id}`);
  }
  assert.ok(html.includes("data-submit") && html.includes('data-after="b1"'));
  o = save(submit(o, Date.now()).order);
  html = page(`#/complete/${o.id}`);
  assert.ok(html.includes("data-confirm-form") && html.includes('name="ocheck"') && html.includes("data-handover") && html.includes("data-dispute"));
  o = save(C.confirmCompletion(o, { now: Date.now(), checks: C.checklistOf(o) }).order);
  html = page(`#/complete/${o.id}`);
  assert.ok(html.includes('data-retention="held"') && html.includes(`href="#/review/${o.id}"`));
  html = page(`#/review/${o.id}`);
  assert.ok(html.includes("data-rv-tukang") && html.includes("data-rv-owner") && html.includes('data-rv-state="hidden"'));
  const ownerPart = html.slice(html.indexOf('data-rv="owner"'));
  assert.ok(!/class="ic star/.test(ownerPart) && !ownerPart.includes('name="stars"'), "no stars in Penilaian Pemilik");
  delete store["mytukang:homeowner:bookings"];
});

test("Unit: the auto-release timer follows the locked work class (Ringan 24 h, Sedang 48 h, Berat 72 h; Keputusan Final C-01)", () => {
  assert.deepEqual(ORDER.inspectionHours, { light: 24, medium: 48, heavy: 72 });
  for (const [cls, h] of Object.entries(WINDOW)) {
    const o = submit(started(withClass(paidOrder(), cls), T0 + HOUR), T0 + 2 * HOUR).order;
    assert.equal(C.inspectionHoursOf(o), h, cls);
    assert.equal(o.completion.autoReleaseAt, T0 + 2 * HOUR + h * HOUR, cls);
    assert.equal(O.sweep(o, T0 + 2 * HOUR + h * HOUR - 1).escrow.state, "SUBMITTED", `${cls}: not one ms early`);
    const a = O.sweep(o, T0 + 2 * HOUR + h * HOUR);
    assert.equal(a.escrow.state, "RETENSI_DITAHAN", `${cls}: released and paid at ${h} h, retention held`);
    assert.equal(a.escrow.log.find((l) => l.to === "RELEASED").at, T0 + 2 * HOUR + h * HOUR);
  }
  // The class comes from the job's locked work class, frozen on the deal at booking.
  const post = { id: "j1", answers: { pay: "daily", meals: "owner" }, estimate: { team: 2, days: 4, wageMid: 1_200_000, total: 1_500_000 }, workClass: { class: "heavy" } };
  const fromJob = O.dealFor({ tukang: byId("t07"), post, days: 4, rate: 300_000 });
  assert.equal(fromJob.cls, "heavy");
  assert.equal(fromJob.inspectionHours, 72);
});

// Keputusan Final v1.1 C-10, C-05 (repair R2, Task 9): per-category warranty; the longer one wins.
test("Unit: warranty per category (Paint 30, Ceramics 90, Stone 90, Wood 60, Ceiling 60, Odd Jobs 7, Leaks 30); the longer one applies", () => {
  assert.deepEqual(ORDER.warrantyByTrade, { painting: 30, tiling: 90, masonry: 90, carpentry: 60, ceiling: 60, handyman: 7, leaks: 30, electrical: 30 });
  const w = (cls, trade) => C.warrantyFor({ cls, trade }).warrantyDays;
  assert.equal(w("light", "painting"), 30, "light class 7 vs Paint 30");
  assert.equal(w("medium", "tiling"), 90, "medium 30 vs Ceramics 90");
  assert.equal(w("heavy", "masonry"), 90);
  assert.equal(w("light", "carpentry"), 60);
  assert.equal(w("medium", "ceiling"), 60);
  assert.equal(w("heavy", "handyman"), 30, "heavy 30 vs Odd Jobs 7: the class wins");
  assert.equal(w("light", "handyman"), 7);
  assert.equal(w("light", "unknown_trade"), 7, "no category rule: the class warranty");
  // On the order: frozen at booking, shown in the Scope, used for the retention release date.
  const tile = O.createOrder({ tukang: byId("t03"), now: T0, skill: "tiling", days: 2 });
  assert.equal(tile.deal.trade, "tiling");
  assert.equal(tile.deal.warrantyDays, 90);
  assert.equal(tile.scope.warranty.days, 90);
  assert.equal(tile.scope.warranty.tradeDays, 90);
});
