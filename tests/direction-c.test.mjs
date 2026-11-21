// Direction C implementation (spec .kiro/specs/direction-c-implementation/).
// One section per phase; each test names the requirement it covers.
// Run: node --test
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));

// ---- P1: documents ----

test("R9.5: 'daftar sebagai' is banned in every UI string, with the Final §4.8 words", () => {
  for (const [k, v] of [...Object.entries(id), ...Object.entries(en)]) {
    assert.ok(!/daftar sebagai/i.test(v), `${k}: ${v}`);
    assert.ok(!/terbaik|dijamin 100%|nomor satu/i.test(v), `${k}: ${v}`);
  }
});

test("R4: Final §3.29 exists, interprets §1, and its table is pending owner ratification", () => {
  const f = read("docs/keputusan-final-mytukang-v1.1-en.md");
  const s = f.slice(f.indexOf("### 3.29"), f.indexOf("## 4. Final Platform Limitations"));
  assert.match(s, /Account sides and cross-side sanctions \(ratified 21 Nov 2026\)/);
  assert.match(s, /On any conflict, §1 governs/);
  assert.match(s, /proposed by the implementation session, pending owner ratification/);
  assert.match(f.split("\n").find((l) => l.startsWith("**Status:**")), /Amendment of 21 Nov 2026/);
});

// ---- P2: logic and data ----

const { TUKANG, byId } = await import(at("data/tukang.js"));
const ST = await import(at("lib/store.js"));
const A = await import(at("lib/auth.js"));
const SD = await import(at("lib/sides.js"));
const PR = await import(at("lib/profile.js"));
const ID = await import(at("lib/identity.js"));
const SK = await import(at("lib/strikes.js"));
const CH = await import(at("lib/chat.js"));
const CFG = await import(at("lib/config.js"));
const DAY = 86400000;
const clear = () => { for (const k of Object.keys(store)) delete store[k]; };
const login = (phone) => { A.requestOtp(phone); return A.verifyOtp("123456"); };

test("R14.1-R14.4: every dailyRate and rateMax is at most Rp280.000 and carries rateUpdatedAt 2026-11-20", () => {
  assert.ok(TUKANG.length >= 23);
  for (const x of TUKANG) {
    assert.ok(x.dailyRate <= 280000, `${x.id} dailyRate ${x.dailyRate}`);
    if (x.rateMax != null) assert.ok(x.rateMax <= 280000 && x.rateMax >= x.dailyRate, `${x.id} rateMax ${x.rateMax}`);
    assert.equal(x.rateUpdatedAt, "2026-11-20", x.id);
  }
  // The former order of the Jabodetabek seeds is kept (design §13).
  const order = ["t01", "t02", "t08", "t09", "t05", "t10", "t03", "t11", "t07"].map((i) => byId(i).dailyRate);
  assert.deepEqual([...order].sort((a, b) => b - a), order);
  assert.equal(byId("t03").dailyRate, byId("t06").dailyRate);
});

test("R14.5-R14.6: rate source line renders the sample date; a rate older than 30 days is unverified", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200000000");
  location.hash = "#/worker/t13";
  R.render();
  assert.ok(els.main.innerHTML.includes("Sumber tarif: profil tukang, data contoh · "), "source line");
  assert.ok(!els.main.innerHTML.includes("data-rate-stale") || PR.rateStale(byId("t13")));
  assert.equal(PR.rateStale({ rateUpdatedAt: "2026-11-20" }, Date.parse("2026-12-10")), false);
  assert.equal(PR.rateStale({ rateUpdatedAt: "2026-11-20" }, Date.parse("2026-12-21")), true);
  assert.equal(PR.rateStale({}, Date.now()), true, "no date = unverified");
  assert.equal(en["rate.source"], "Rate source: worker profile, sample data · {date}");
});

test("R10: the drawn demo number has both sides, a seed worker profile, and enters the homeowner side first", () => {
  clear();
  assert.ok(login("0812 0000 1234").ok);
  const a = A.getAccount();
  assert.deepEqual(SD.activeSides(a), ["homeowner", "tukang"]);
  assert.equal(SD.ownProfileId(a), "t03");
  assert.equal(ST.getRole(), "homeowner");
  // After that, the last-used side governs: a stored side is not overwritten.
  ST.setRole("tukang");
  A.logout();
  login("0812 0000 1234");
  assert.equal(ST.getRole(), "tukang");
});

test("R10/R6.5: an account from an earlier build migrates to both sides active", () => {
  clear();
  const now = Date.now();
  store["mytukang:accounts"] = JSON.stringify({ "+6281299990000": { phone: "+6281299990000", createdAt: now, reputation: {} } });
  store["mytukang:session"] = JSON.stringify({ phone: "+6281299990000", createdAt: now, expiresAt: now + DAY });
  store["mytukang:profileTukang"] = JSON.stringify("t13");
  const a = A.getAccount();
  assert.deepEqual(SD.activeSides(a), ["homeowner", "tukang"]);
  assert.equal(a.sides.tukang.profileId, "t13");
  assert.equal(JSON.parse(store["mytukang:accounts"])["+6281299990000"].schema, 2, "written back");
});

test("R10/R6.6: a fresh number gets no side with the gate on, both sides while the gate is off", () => {
  assert.equal(CFG.ACCOUNT.sideGate, false, "P2 ships the gate off");
  const off = SD.newSides("+6281277770000", 1, { ...CFG.ACCOUNT, sideGate: false });
  assert.deepEqual(SD.activeSides({ sides: off }), ["homeowner", "tukang"]);
  const on = SD.newSides("+6281277770000", 1, { ...CFG.ACCOUNT, sideGate: true });
  assert.deepEqual(SD.activeSides({ sides: on }), []);
  const demo = SD.newSides(CFG.ACCOUNT.demoPhone, 1, { ...CFG.ACCOUNT, sideGate: true });
  assert.deepEqual(SD.activeSides({ sides: demo }), ["homeowner", "tukang"]);
});

test("R6.4: the worker profile is the account's own profile, by its own id, with no t03 fallback", () => {
  clear();
  login("081266660000");
  const accounts = JSON.parse(store["mytukang:accounts"]);
  const a = accounts["+6281266660000"];
  // An app-created profile keyed by its own id is used everywhere.
  SD.saveOwnProfile({ ...byId("t13"), id: "a-0000beef", name: "Profil Sendiri", status: "complete" });
  SD.saveAccount({ ...a, sides: { ...a.sides, tukang: { ...a.sides.tukang, profileId: "a-0000beef" } } });
  assert.equal(PR.getProfileTukangId(), "a-0000beef");
  assert.equal(PR.getProfileTukang().name, "Profil Sendiri");
  // No worker side: no profile at all (never the seed t03).
  SD.saveAccount({ ...a, sides: { ...a.sides, tukang: { active: false, since: null, profileId: null, status: null } } });
  assert.equal(PR.getProfileTukangId(), null);
  assert.equal(PR.getProfileTukang(), null);
  // An unknown own id is not replaced by a seed profile either.
  SD.saveAccount({ ...a, sides: { ...a.sides, tukang: { active: true, since: 1, profileId: "a-missing", status: "draft" } } });
  assert.equal(PR.getProfileTukang(), null);
  // The demo panel picker impersonates a seed tukang, separately.
  PR.setProfileTukangId("t05");
  assert.equal(PR.getProfileTukang().id, "t05");
  PR.clearImpersonation();
  assert.equal(PR.getProfileTukang(), null);
});

test("R7.3: a draft profile is never listed; a complete one is", () => {
  clear();
  SD.saveOwnProfile({ ...byId("t13"), id: "a-draft001", status: "draft" });
  SD.saveOwnProfile({ ...byId("t13"), id: "a-done0001", status: "complete" });
  const ids = PR.listedTukang().map((x) => x.id);
  assert.ok(!ids.includes("a-draft001"));
  assert.ok(ids.includes("a-done0001"));
  assert.equal(ids.length, TUKANG.length + 1);
});

test("R6.2-R6.3: the NIK is stored only as a keyed hash; one NIK, one worker side; blocked hashes refused", async () => {
  clear();
  const nik = "3273010101900001";
  const r = await ID.claimNik("+6281211110000", nik);
  assert.ok(r.ok && /^[0-9a-f]{64}$/.test(r.hash));
  assert.equal(r.hash, await ID.hashNik(nik), "deterministic HMAC");
  assert.notEqual(r.hash, await ID.hashNik(nik, "another-key"), "keyed");
  for (const v of Object.values(store)) assert.ok(!v.includes(nik), "raw NIK never stored");
  assert.deepEqual(await ID.claimNik("+6281211110000", nik), { ok: true, hash: r.hash }, "same account again");
  assert.deepEqual(await ID.claimNik("+6281222220000", nik), { ok: false, error: "taken" });
  assert.deepEqual(await ID.claimNik("+6281222220000", "123"), { ok: false, error: "format" });
  const other = "3273010101900002";
  ID.blockHash(await ID.hashNik(other));
  assert.deepEqual(await ID.claimNik("+6281233330000", other), { ok: false, error: "blocked" });
  for (const v of Object.values(store)) assert.ok(!v.includes(other));
});

test("R11.2-R11.3: sanction states per class and side", () => {
  const now = Date.UTC(2026, 10, 21, 12);
  const ev = (code, side, d, extra = {}) => ({ id: code + d, code, side, at: now - d * DAY, reason: "r", ...extra });
  // Service, worker side: 2 strikes -> suspended 3 days; homeowner untouched.
  let s = SK.sanctionsOf({ events: [ev("B-09", "tukang", 5), ev("B-05", "tukang", 1)], now });
  assert.equal(s.tukang.state, "suspended");
  assert.equal(s.tukang.until, now - 1 * DAY + 3 * DAY);
  assert.equal(s.homeowner.state, "active");
  // Service, homeowner side: 3 strikes -> restricted until the 3-working-day review ends.
  s = SK.sanctionsOf({ events: [ev("S-11", "homeowner", 3), ev("S-16", "homeowner", 2), ev("S-34", "homeowner", 0.5)], now });
  assert.equal(s.homeowner.state, "restricted");
  assert.equal(s.tukang.state, "active");
  assert.equal(s.homeowner.kycRequired, true, "S-07 after a strike");
  assert.equal(SK.sanctionsOf({ events: [ev("S-11", "homeowner", 3)], kycVerified: true, now }).homeowner.kycRequired, false, "worker KTP satisfies S-07");
  // B-17: 2 no-shows restrict the homeowner side.
  assert.equal(SK.sanctionsOf({ events: [ev("B-17", "homeowner", 2), ev("B-17", "homeowner", 1)], now }).homeowner.state, "restricted");
  // Fraud: one strike counts on BOTH sides; two reach a suspension of the worker side.
  s = SK.sanctionsOf({ events: [ev("S-32", "homeowner", 1)], now });
  assert.equal(s.homeowner.strikes.length, 1);
  assert.equal(s.tukang.strikes.length, 1);
  s = SK.sanctionsOf({ events: [ev("S-32", "homeowner", 2), ev("S-13", "homeowner", 1)], now });
  assert.equal(s.tukang.state, "suspended");
  // Closures: S-31 and S-20 close both sides.
  for (const code of ["S-31", "S-20"]) {
    s = SK.sanctionsOf({ events: [ev(code, "homeowner", 1)], now });
    assert.equal(s.homeowner.state, "closed");
    assert.equal(s.tukang.state, "closed");
    assert.equal(s.tukang.canTakeNewWork, false);
  }
  // Money-only codes change no state; unclassified codes are ignored and reported.
  s = SK.sanctionsOf({ events: [ev("B-03", "tukang", 1), ev("S-22", "homeowner", 1)], now });
  assert.equal(s.tukang.state, "active");
  assert.equal(s.homeowner.state, "active");
  assert.deepEqual(s.unknown, ["S-22"]);
  // Every event keeps its written reason and rebuttal slot (§4.8).
  assert.deepEqual(Object.keys(SK.sanctionsOf({ events: [ev("B-09", "tukang", 1)], now }).tukang.reasons[0]), ["id", "code", "class", "at", "reason", "rebuttal", "appeal"]);
});

test("R11.2: B-19 the worker may keep working while an appeal runs", () => {
  const now = Date.UTC(2026, 10, 21, 12);
  const events = [{ id: "a", code: "B-09", side: "tukang", at: now - 2 * DAY }, { id: "b", code: "B-10", side: "tukang", at: now - DAY, appeal: { at: now, status: "open" } }];
  const s = SK.sanctionsOf({ events, now });
  assert.equal(s.tukang.state, "suspended");
  assert.equal(s.tukang.appealOpen, true);
  assert.equal(s.tukang.canTakeNewWork, true);
  assert.equal(SK.sanctionsOf({ events: events.map((e) => ({ ...e, appeal: null })), now }).tukang.canTakeNewWork, false);
});

test("R13.2: B-21 recovery, 5 clean jobs erase the oldest strike; S-05 3 for the homeowner; B-28 two light strikes = one", () => {
  const now = Date.UTC(2026, 10, 21, 12);
  const events = [{ id: "a", code: "B-09", side: "tukang", at: now - 20 * DAY }, { id: "b", code: "B-10", side: "tukang", at: now - 10 * DAY }];
  const jobs = (n, d) => Array.from({ length: n }, (_, k) => now - d * DAY + k * 3600000);
  assert.equal(SK.sanctionsOf({ events, cleanJobs: { tukang: jobs(4, 15) }, now }).tukang.strikes.length, 2, "4 clean jobs: nothing erased");
  const r = SK.sanctionsOf({ events, cleanJobs: { tukang: jobs(5, 15) }, now }).tukang;
  assert.equal(r.strikes.length, 1);
  assert.equal(r.strikes[0].code, "B-10", "the oldest strike is erased");
  assert.equal(r.recovery.erased, 1);
  assert.equal(r.state, "active");
  // Jobs before a strike do not erase it.
  assert.equal(SK.sanctionsOf({ events, cleanJobs: { tukang: jobs(5, 30) }, now }).tukang.strikes.length, 2);
  const h = [{ id: "c", code: "S-11", side: "homeowner", at: now - 10 * DAY }];
  assert.equal(SK.sanctionsOf({ events: h, cleanJobs: { homeowner: jobs(3, 5) }, now }).homeowner.strikes.length, 0);
  const light = [1, 2].map((d) => ({ id: "l" + d, code: "B-28", side: "tukang", at: now - d * DAY }));
  const l = SK.sanctionsOf({ events: light, now }).tukang;
  assert.equal(l.lights.length, 2);
  assert.equal(l.strikes.length, 1, "two light strikes count as one strike");
});

test("R11.6 property: a service event never changes the other side", () => {
  const { rng } = { rng: (seed = 7) => { let a = seed; return () => ((a = (a * 1103515245 + 12345) % 2147483648) / 2147483648); } };
  const r = rng(20261121);
  const now = Date.UTC(2026, 10, 21, 12);
  const codes = Object.keys(SK.CODES);
  const service = codes.filter((c) => SK.CODES[c].class === "service");
  for (let run = 0; run < 300; run++) {
    const events = Array.from({ length: Math.floor(r() * 6) }, (_, k) => {
      const code = codes[Math.floor(r() * codes.length)];
      return { id: `${run}-${k}`, code, side: SK.CODES[code].side || (r() < 0.5 ? "tukang" : "homeowner"), at: now - Math.floor(r() * 120) * DAY };
    });
    const before = SK.sanctionsOf({ events, now });
    const code = service[Math.floor(r() * service.length)];
    const side = SK.CODES[code].side;
    const after = SK.sanctionsOf({ events: [...events, { id: `${run}-x`, code, side, at: now - Math.floor(r() * 90) * DAY }], now });
    const o = SK.otherSide(side);
    const strip = (x) => ({ state: x.state, until: x.until, strikes: x.strikes.length, lights: x.lights.length, can: x.canTakeNewWork });
    assert.deepEqual(strip(after[o]), strip(before[o]), `${code} on ${side} changed ${o}`);
  }
});

test("R12: chat sender per role, text and photo; the simulated reply comes from the counterpart", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const CP = await import(at("pages/chat.js"));
  clear();
  login("081200000000");
  const photo = "data:image/png;base64,iVBORw0KGgo=";
  ST.setRole("tukang");
  CP.sendMessage("o-test", { text: "halo dari tukang" });
  CP.sendMessage("o-test", { photo });
  let th = CH.getThread("o-test");
  assert.deepEqual(th.map((m) => [m.from, m.kind]), [["tukang", "text"], ["tukang", "photo"]]);
  CH.simulateReply("o-test", Date.now(), CH.readerOf("tukang"));
  th = CH.getThread("o-test");
  assert.equal(th.at(-1).from, "owner");
  assert.equal(th.at(-1).key, "chat.demoReplyOwner");
  ST.setRole("homeowner");
  CP.sendMessage("o-test2", { text: "halo dari pemilik" });
  CP.sendMessage("o-test2", { photo });
  assert.deepEqual(CH.getThread("o-test2").map((m) => m.from), ["owner", "owner"]);
  CH.simulateReply("o-test2", Date.now(), "owner");
  assert.equal(CH.getThread("o-test2").at(-1).from, "tukang");
  // The message side follows `me`: in Worker Mode the worker's own message is "mine".
  const { messageItem } = await import(at("components/chat-message.js"));
  const mine = messageItem({ id: "m", from: "tukang", kind: "text", text: "x", at: 1 }, { me: "tukang" });
  const theirs = messageItem({ id: "m", from: "tukang", kind: "text", text: "x", at: 1 }, { me: "owner" });
  assert.notEqual(mine, theirs);
  // One worker-side thread can be created for the demo.
  ST.setRole("tukang");
  const o = CP.seedWorkerThread();
  assert.ok(o && CH.getThread(o.id).length >= 1);
  assert.equal(CP.seedWorkerThread(), null, "created once");
  ST.setRole("homeowner");
});
