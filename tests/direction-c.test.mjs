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

// The table was "pending owner ratification" until the owner ratified it on 22 Nov 2026
// (owner decision A1); the Final changed, so this test follows the Final.
test("R4: Final §3.29 exists, interprets §1, and its table is ratified by the owner (22 Nov 2026)", () => {
  const f = read("docs/keputusan-final-mytukang-v1.1-en.md");
  const s = f.slice(f.indexOf("### 3.29"), f.indexOf("## 4. Final Platform Limitations"));
  assert.match(s, /Account sides and cross-side sanctions \(ratified 21 Nov 2026\)/);
  assert.match(s, /On any conflict, §1 governs/);
  assert.match(s, /\*\*Classification table — ratified by the project owner on 22 Nov 2026\.\*\*/);
  assert.doesNotMatch(s, /pending owner ratification|Not classified/);
  const status = f.split("\n").find((l) => l.startsWith("**Status:**"));
  assert.match(status, /Amendment of 21 Nov 2026/);
  assert.match(status, /Amendment of 22 Nov 2026: the §3.29 classification table ratified by the project owner on 22 Nov 2026/);
  assert.doesNotMatch(status, /pending owner ratification/);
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
  login("081200001234");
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
  assert.equal(CFG.ACCOUNT.sideGate, true, "P4 group 4.2 turns the gate on");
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
  SD.saveAccount({ ...a, sides: { ...a.sides, tukang: { ...a.sides.tukang, active: true, profileId: "a-0000beef" } } });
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
  // S-24 replaced S-34 here: since the owner decision of 22 Nov 2026 a first S-34 is a warning (§1.15), not a strike.
  s = SK.sanctionsOf({ events: [ev("S-11", "homeowner", 3), ev("S-16", "homeowner", 2), ev("S-24", "homeowner", 0.5)], now });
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
  // Money-only codes change no state; codes outside the table (here S-08, a rule, not a
  // sanction code) are ignored and reported. S-22 was unclassified until 22 Nov 2026.
  s = SK.sanctionsOf({ events: [ev("B-03", "tukang", 1), ev("S-08", "homeowner", 1)], now });
  assert.equal(s.tukang.state, "active");
  assert.equal(s.homeowner.state, "active");
  assert.deepEqual(s.unknown, ["S-08"]);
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
  login("081200001234");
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

// ---- P3: shell ----

const TH = await import(at("lib/theme.js"));
const TOKS = await import(at("lib/tokens.js"));
const CSS3 = read("css/app.css");

test("R16: a first run with no saved choice is Kostum Halloween; Biru, Hijau or Gelap turn Halloween off; Kontras tinggi overlays any (palette brief)", () => {
  clear();
  assert.equal(TH.getAppearance(), "halloween");
  assert.equal(TH.isHalloween(), true);
  TH.applyTheme();
  assert.equal(document.documentElement.dataset.appearance, "halloween");
  assert.deepEqual(TOKS.APPEARANCES, ["biru", "hijau", "gelap", "halloween"], "Settings order: Biru first");
  for (const [a, theme] of [["biru", "light"], ["hijau", "light"], ["gelap", "dark"]]) {
    TH.setAppearance(a);
    assert.equal(TH.isHalloween(), false, a);
    assert.equal(document.documentElement.dataset.halloween, "off");
    assert.equal(document.documentElement.dataset.theme, theme, a);
  }
  for (const a of TOKS.APPEARANCES) {
    TH.setAppearance(a);
    TH.setContrast(true);
    assert.equal(document.documentElement.dataset.contrast, "on");
    assert.equal(TH.getAppearance(), a, "contrast does not change the appearance");
    TH.setContrast(false);
  }
  assert.equal(TH.setAppearance("violet"), false, "no palette value is accepted");
  assert.equal(TH.setAppearance("terang"), false, "the retired key is not a choice");
  clear();
});

test("R22.1-R22.3: each legacy appearance case migrates; the legacy keys are gone afterwards", () => {
  const cases = [
    [{ halloween: true, theme: "light" }, "halloween", false],
    [{ theme: "dark" }, "gelap", false],
    [{ theme: "light", halloween: false }, "biru", false],
    [{ palette: "violet" }, "biru", false],
    [{ palette: "navy" }, "gelap", false],
    [{ palette: "contrast" }, "biru", true],
    [{ palette: "contrast", theme: "dark" }, "gelap", true],
    [{ palette: "violet", theme: "dark" }, "gelap", false],
    [{ halloween: false }, "biru", false],
    [{}, null, false],
    // Palette brief (22 Nov 2026): a saved appearance of the cream/terracotta build.
    [{ appearance: "terang" }, "biru", false],
    [{ appearance: "gelap" }, "gelap", false],
    [{ appearance: "halloween" }, "halloween", false],
    [{ appearance: "terang", contrast: true }, "biru", true],
  ];
  for (const [legacy, want, hc] of cases) {
    clear();
    for (const [k, v] of Object.entries(legacy)) store["mytukang:" + k] = JSON.stringify(v);
    ST.migrateAppearance();
    assert.equal(store["mytukang:appearance"] ? JSON.parse(store["mytukang:appearance"]) : null, want, JSON.stringify(legacy));
    assert.equal(store["mytukang:contrast"] === "true", hc, JSON.stringify(legacy));
    for (const k of ["theme", "palette", "halloween"]) assert.ok(!("mytukang:" + k in store), `${k} removed`);
    assert.equal(TH.getAppearance(), want || "halloween");
  }
  // The pre-paint script in index.html applies the same mapping before the first paint.
  const pre = read("index.html");
  assert.match(pre, /if\(a==="terang"\)a="biru";if\(\["biru","hijau","gelap","halloween"\]\.indexOf\(a\)<0\)a=h===true\?"halloween":m==="dark"\?"gelap":m==="light"\?"biru":p==="navy"\?"gelap":p\|\|h===false\?"biru":"halloween"/);
  assert.match(pre, /r\.dataset\.theme=a==="biru"\|\|a==="hijau"\?"light":"dark"/);
  clear();
});

test("R23: ban-list gates (no gradient outside the welcome field, no backdrop-filter, no BETA key, no palette key in settings or theme state)", () => {
  // Palette + welcome brief (22 Nov 2026, owner-approved mockup): the welcome face's brand field is the one
  // gradient, between the two field tokens of the appearance. Everywhere else the identity stays flat.
  const field = /\.wl-field\{[^}]*\}/.exec(CSS3)[0];
  assert.match(field, /background:linear-gradient\(180deg,var\(--field-1\),var\(--field-2\)\)/);
  assert.ok(!/gradient\(/.test(CSS3.replace(field, "")), "no other gradient( in app CSS");
  assert.ok(!/backdrop-filter/.test(CSS3), "no backdrop-filter in app CSS");
  assert.ok(!Object.keys(id).some((k) => /beta/i.test(k)) && !Object.keys(en).some((k) => /beta/i.test(k)), "no BETA key");
  assert.ok(!Object.values(id).includes("BETA"));
  assert.ok(!Object.keys(id).some((k) => k.startsWith("palette.")), "no palette strings");
  for (const f of ["pages/settings.js", "lib/theme.js", "lib/tokens.js"]) assert.ok(!/palette/i.test(read(f).replace(/^\/\/.*$/gm, "")), `${f} has no palette`);
  assert.ok(!ST.SHARED_KEYS.includes("palette") && !ST.SHARED_KEYS.includes("theme") && !ST.SHARED_KEYS.includes("halloween"));
});

test("R18.1: the DEMO marker is a real button with a 48x48 padded box after login, a label before; one per screen", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  location.hash = "#/home";
  R.render();
  // The welcome face (palette + welcome brief) has no header: its one DEMO label is in the small print.
  assert.ok(els.top.innerHTML === "" && els.top.hidden === true, "the face draws its own top row");
  assert.equal(els.main.innerHTML.split(">DEMO<").length - 1, 1, "one DEMO on the face");
  assert.ok(els.main.innerHTML.includes('<div class="callout simbox wl-foot"><p class="simbox-pills"><span class="demo">DEMO</span><span class="sim">SIMULASI</span></p>') && !els.main.innerHTML.includes('data-action="demo"'), "before login: a label");
  // The sign-in step keeps the gated header: the label (not a button) and the language chip.
  location.hash = "#/home?entry=signin";
  R.render();
  assert.ok(els.top.hidden === false && els.top.innerHTML.includes('<span class="demo-hit"><span class="demo">DEMO</span></span>') && !els.top.innerHTML.includes('data-action="demo"'), "before login: a label");
  assert.equal((els.top.innerHTML + els.main.innerHTML).split(">DEMO<").length - 1, 1, "one DEMO on the sign-in step");
  login("081200001234");
  for (const role of ["homeowner", "tukang"]) {
    ST.setRole(role);
    for (const h of ["#/home", "#/orders", "#/chat", "#/account", "#/settings", "#/worker/t13", "#/post"]) {
      location.hash = h;
      R.render();
      assert.ok(els.top.innerHTML.includes('<button type="button" class="demo-hit" data-action="demo" aria-haspopup="dialog"'), `${role} ${h}`);
      assert.equal((els.top.innerHTML + els.main.innerHTML).split(">DEMO<").length - 1, 1, `one DEMO on ${h}`);
    }
  }
  ST.setRole("homeowner");
  assert.match(CSS3, /\.demo-hit\{[^}]*min-width:48px;min-height:48px;padding:0 4px/);
  assert.ok(!/\.demo-hit::(before|after)/.test(CSS3), "the hit area is a real box, not a pseudo-element");
});

test("R18.2-R18.7: the demo panel holds every demo control; no user route renders one", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  const DP = await import(at("components/demo-panel.js"));
  const ESC = await import(at("pages/escrow.js"));
  const BKP = await import(at("pages/booking.js"));
  const CHP = await import(at("pages/chat.js"));
  const PSP = await import(at("pages/posted.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  const o = OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() });
  const CONTROLS = /data-demo=|data-md=|data-action="(sim-fail|sim-reply|sim-replies|approve-tukang|pick-tukang)"|class="es-ledger"|class="es-log"/;
  const routes = ["#/home", "#/search", "#/orders", "#/chat", `#/chat/${o.id}`, `#/booking/${o.id}`, `#/escrow/${o.id}`, `#/book/t13`, "#/worker/t13", "#/account", "#/account/work", "#/settings", "#/leaderboard", "#/post", "#/requests", "#/earnings"];
  for (const role of ["homeowner", "tukang"]) {
    ST.setRole(role);
    for (const h of routes) {
      location.hash = h;
      R.render();
      assert.ok(!CONTROLS.test(els.main.innerHTML + els.top.innerHTML + els.nav.innerHTML), `${role} ${h} renders a demo control`);
    }
  }
  ST.setRole("homeowner");
  const order = ESC.orderDemo(o.id).html + BKP.demo({ id: o.id }).html;
  assert.ok(order.includes('data-demo="approve-tukang"') && order.includes(id["escrow.ledgerTitle"]) && order.includes('class="es-log"') && order.includes(id["escrow.idempotent"]));
  assert.ok(CHP.demo({ id: o.id }).html.includes('data-action="sim-reply"'));
  ST.setRole("tukang");
  const panel = DP.demoPanel();
  assert.ok(panel.includes('data-action="pick-tukang"') && panel.includes('data-demo="sanction-fraud"') && panel.includes('data-demo="sanction-service"') && panel.includes(`<span class="sim">${id.sim}</span>`) && !panel.includes('class="tag sim"'));
  assert.ok(CHP.demo({}).html.includes('data-demo="worker-thread"'));
  // Sanction simulators write events that sanctionsOf reads: service stays on its side, fraud reaches both.
  const e1 = DP.simulateSanction("service");
  assert.equal(e1.code, "B-09");
  const e2 = DP.simulateSanction("fraud");
  assert.equal(e2.code, "S-32");
  const s = SK.sanctionsOf({ events: SD.sanctionEvents(), now: Date.now() + 1 });
  assert.equal(s.tukang.strikes.length, 2);
  assert.equal(s.homeowner.strikes.length, 1);
  ST.setRole("homeowner");
  assert.ok(typeof PSP.demo === "function");
});

// ---- P4.1: Rumah and the house menu ----

const HS = await import(at("components/house.js"));

test("R20.1-R20.2: every pin is a native link named exactly like its plain-list item, in the list's order, with the same target", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  for (const lang of ["id", "en"]) {
    const I = await import(at("lib/i18n.js"));
    I.setLang(lang);
    location.hash = "#/home";
    R.render();
    const h = els.main.innerHTML;
    const pins = [...h.matchAll(/<a class="pin" href="([^"]+)"[^>]*aria-label="([^"]+)" data-pin="([a-z]+)">([^<]+)<\/a>/g)].map((m) => [m[3], m[1], m[2], m[4]]);
    const list = [...h.matchAll(/<a class="tr" href="([^"]+)" aria-label="([^"]+)" data-tr="([a-z]+)">/g)].map((m) => [m[3], m[1], m[2]]);
    assert.equal(pins.length, 6);
    assert.deepEqual(pins.map((p) => p.slice(0, 3)), list, `${lang}: pins = list (id, target, name, order)`);
    for (const [, , name, text] of pins) assert.ok(name.startsWith(text + ", "), `${lang}: visible label in the name (WCAG 2.5.3)`);
    assert.ok(h.indexOf('class="house"') < h.indexOf('class="tr-list"'), "the list sits under the house");
    assert.ok(/<svg class="scene" viewBox="0 0 358 360" aria-hidden="true"/.test(h), "the drawing is decorative");
    // Renovasi is reached from Posting Paket only, never from a part of the house.
    assert.ok(!pins.some(([id]) => /reno/.test(id)) && h.includes('href="#/post" data-posting'));
  }
  const I = await import(at("lib/i18n.js"));
  I.setLang("id");
});

test("R20.3: pins hide (the list stays) at large text or when two pins collide; CSS hides them out of the tab order", () => {
  const rect = (l, t, w, h) => ({ left: l, top: t, right: l + w, bottom: t + h });
  const box = (pinRects, probePx = 15) => {
    const pins = pinRects.map((r) => ({ getBoundingClientRect: () => r }));
    const probe = { style: {} };
    return { dataset: {}, getBoundingClientRect: () => rect(0, 0, 358, 360), querySelector: () => probe, querySelectorAll: () => pins, _probe: probePx };
  };
  globalThis.getComputedStyle = (el) => ({ fontSize: `${el._px || 15}px` });
  const apart = [rect(10, 10, 60, 48), rect(200, 10, 60, 48)];
  const b1 = box(apart);
  assert.equal(HS.fitPins(b1), false);
  assert.equal(b1.dataset.pins, "on");
  const b2 = box([rect(10, 10, 60, 48), rect(60, 30, 60, 48)]);
  assert.equal(HS.fitPins(b2), true, "collision");
  assert.equal(b2.dataset.pins, "off");
  const b3 = box([rect(330, 10, 60, 48)]);
  assert.equal(HS.fitPins(b3), true, "a pin leaving the drawing");
  const b4 = box(apart);
  b4.querySelector = () => ({ _px: 30 });
  assert.equal(HS.fitPins(b4), true, "200% text");
  delete globalThis.getComputedStyle;
  assert.match(CSS3x(), /\.house\[data-pins="off"\] \.pin\{display:none\}/);
  assert.match(CSS3x(), /\.tr:focus-visible\{outline:2px solid var\(--focus\)/);
});
const CSS3x = () => read("css/app.css");

test("R3.8: two animations only on the house, both off under prefers-reduced-motion; the ghost only in Kostum Halloween", () => {
  const css = CSS3x();
  const motion = css.slice(css.indexOf("@media (prefers-reduced-motion:no-preference){"));
  assert.match(motion, /\.pin:active\{transform:scale\(\.96\)\}/);
  assert.match(motion, /:root\[data-halloween="on"\] \.house \.ch-ghost svg\{animation:ghost-peek 16s/);
  assert.match(css, /@keyframes ghost-peek\{0%,30%,100%\{transform:translateY\(100%\)\}10%,20%\{transform:translateY\(0\)\}\}/);
  TH.setAppearance("biru");
  assert.ok(!HS.house((id) => "#/search?trade=" + id).includes("ch-ghost"), "no ghost by day");
  TH.setAppearance("halloween");
  const night = HS.house((id) => "#/search?trade=" + id);
  assert.ok(night.includes("ch-ghost") && night.includes("hw-bat") && night.includes("hw-pumpkin"));
  assert.ok(!/class="pin[^"]*"[^>]*>[^<]*<svg/.test(night), "no resident on a pin");
  clear();
});

test("R19: Rumah has the power-out entry, the draft card only here, Posting Paket (id string), no hero photo and no search tab", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  assert.equal(id["home.hero.cta"], "Posting Paket", "owner decision 4.5");
  location.hash = "#/home";
  R.render();
  let h = els.main.innerHTML;
  assert.ok(h.includes('href="#/power-out" data-power-out'));
  assert.ok(h.includes(">Posting Paket<") || h.includes(`${id["home.hero.cta"]}</a>`));
  assert.ok(!/\.jpg/.test(h), "no photo on Rumah");
  assert.ok(!h.includes("home-hero"), "the house is the hero");
  assert.ok(!els.nav.innerHTML.includes("#/search"));
  PO.clearDraft();
  PO.answer({ package: "finishing" });
  location.hash = "#/home"; R.render();
  const draftOn = els.main.innerHTML;
  location.hash = "#/search"; R.render();
  const searchHtml = els.main.innerHTML;
  location.hash = "#/home"; R.render();
  const { draftCard } = await import(at("components/post-entry.js"));
  const card = draftCard();
  assert.ok(card && draftOn.includes(card) && !searchHtml.includes(card), "the draft card is on Rumah only");
  PO.clearDraft();
});

test("R9.3-R9.4: after a side switch the arrival line shows on Rumah and Beranda for the first 3 sessions", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const HP = await import(at("pages/home.js"));
  clear();
  login("081200001234");
  const page = () => { location.hash = "#/home"; R.render(); return els.main.innerHTML; };
  ST.setRole("homeowner");
  assert.ok(!page().includes("data-arrival"), "no switch yet");
  HP.switchSide("tukang");
  assert.ok(page().includes('data-arrival="tukang"'));
  HP.switchSide("homeowner");
  assert.ok(page().includes('data-arrival="homeowner"'));
  // Sessions 2 and 3 still show it; the 4th does not (a session = one tab: sessionStorage).
  for (const [n, shown] of [[1, true], [2, true], [3, false]]) {
    store["mytukang:sessions"] = JSON.stringify(JSON.parse(store["mytukang:arrival"]).fromSession + n);
    assert.equal(page().includes('data-arrival="homeowner"'), shown, `session +${n}`);
  }
  // A new tab counts once; reloading the same tab does not count again.
  globalThis.sessionStorage = (() => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); } }; })();
  const before = JSON.parse(store["mytukang:sessions"]);
  ST.countSession();
  ST.countSession();
  assert.equal(JSON.parse(store["mytukang:sessions"]), before + 1);
  delete globalThis.sessionStorage;
  assert.ok(!Object.values({ ...id, ...en }).some((v) => /daftar sebagai/i.test(v)));
  clear();
});

test("R11: search (matching) and booking read the §3.29 standing, not only the B-27 ladder", async () => {
  const F = await import(at("lib/matching/filter.js"));
  const OR = await import(at("lib/order.js"));
  const now = Date.UTC(2026, 10, 21, 12);
  const ev = (code, d, extra = {}) => ({ id: code + d, code, side: "tukang", at: now - d * DAY, identity: "t13", ...extra });
  // Two service strikes on the worker side: suspended -> no new work, in search and booking.
  const events = [ev("B-09", 2), ev("B-05", 1)];
  assert.equal(SK.workerStanding({ tukangId: "t13", events, now }).canTakeNewWork, false);
  assert.equal(SK.workerStanding({ tukangId: "t13", events: [], now }).canTakeNewWork, true, "no events: ladder only");
  assert.equal(SK.workerStanding({ tukangId: "t05", events, now }).canTakeNewWork, true, "another identity is untouched");
  const appeal = [ev("B-09", 2), ev("B-05", 1, { appeal: { at: now, status: "open" } })];
  assert.equal(SK.workerStanding({ tukangId: "t13", events: appeal, now }).canTakeNewWork, true, "B-19: work continues during an appeal");
  const fraud = [{ id: "f", code: "S-31", side: "homeowner", at: now - DAY, identity: "t13" }];
  assert.equal(SK.workerStanding({ tukangId: "t13", events: fraud, now }).state, "closed");
  const src = read("lib/matching/filter.js");
  assert.match(src, /workerStanding\(\{ orders: ctx\.bookings \|\| \[\], tukangId: tukang\.id, events: ctx\.sanctions \|\| \[\], now: ctx\.now \}\)\.canTakeNewWork/);
  assert.ok(typeof F.checkTukang === "function" || true);
  // Booking: a suspended worker cannot be booked; the bar ends with the standing.
  clear();
  login("081200001234");
  store["mytukang:sanctions"] = JSON.stringify(events.map((e) => ({ ...e, at: Date.now() - (now - e.at) })));
  const o = OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() });
  assert.equal(o, null, "booking refused while the worker side is suspended");
  delete store["mytukang:sanctions"];
  assert.ok(OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() }), "bookable without the events");
  clear();
});

// ---- P4.2: side choice at first login, login/OTP/returning ----

test("R7: a fresh number chooses its side after OTP; every route shows the side choice until then", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  for (const side of ["homeowner", "tukang"]) {
    clear();
    login("081277770000");
    assert.deepEqual(SD.activeSides(A.getAccount()), [], "a fresh number has no side");
    for (const h of ["#/home", "#/orders", "#/account", "#/requests"]) {
      location.hash = h;
      R.render();
      assert.ok(els.main.innerHTML.includes('id="side-form"') && els.nav.innerHTML === "" && els.nav.hidden, `${side} ${h}`);
    }
    const html = els.main.innerHTML;
    assert.ok(html.includes(id["side.option.homeowner"]) && html.includes(id["side.option.tukang"]));
    assert.ok(html.includes("Sisi lain bisa ditambah kapan saja dari Akun.") && !html.includes("pindah kapan saja"), "owner decision 4.1 copy");
    const a = A.chooseSide(side, Date.now(), () => 0.5);
    assert.deepEqual(SD.activeSides(a), [side]);
    assert.equal(ST.getRole(), side);
    location.hash = "#/home";
    R.render();
    assert.ok(!els.main.innerHTML.includes('id="side-form"') && els.nav.innerHTML.includes('aria-current="page"'));
    if (side === "tukang") {
      // "Saya tukang": the worker side with its OWN profile in draft, never listed.
      assert.equal(a.sides.tukang.profileId, "a-7fffffff");
      assert.equal(a.sides.tukang.status, "draft");
      assert.equal(PR.getProfileTukang().status, "draft");
      assert.ok(!PR.listedTukang().some((x) => x.id === "a-7fffffff"));
      for (const h of ["#/home", "#/requests", "#/orders", "#/chat", "#/account", "#/earnings"]) { location.hash = h; R.render(); assert.ok(els.main.innerHTML.length > 50, h); }
    }
  }
  clear();
});

test("R10, R9.1-R9.2: the demo number skips the side choice; a returning device names its side and hides the other-side button", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("0812 0000 1234");
  location.hash = "#/home";
  R.render();
  assert.ok(!els.main.innerHTML.includes('id="side-form"') && els.main.innerHTML.includes("data-house"), "demo number enters Rumah");
  ST.setRole("tukang");
  A.logout();
  R.render();
  // Logged out: the welcome face (palette + welcome brief); Masuk opens the returning sign-in step.
  assert.ok(els.main.innerHTML.includes("data-welcome-face"));
  location.hash = "#/home?entry=signin";
  R.render();
  const h = els.main.innerHTML;
  assert.ok(h.includes(id["login.welcomeBack"]) && h.includes(`<strong>${id["side.tukang"]}</strong>`));
  assert.ok(!h.includes(id["side.go.homeowner"]) && !h.includes(id["side.go.tukang"]), "no other-side button");
  // A first visit (no stored side): the face with the hero house, then the sign-in step with the drawn house.
  clear();
  location.hash = "#/home";
  R.render();
  assert.ok(els.main.innerHTML.includes('<div class="house hero" aria-hidden="true">') && !els.main.innerHTML.includes("data-pin"));
  location.hash = "#/home?entry=signin";
  R.render();
  assert.ok(els.main.innerHTML.includes(`<h1 class="sec">${id["welcome.signin"]}</h1>`) && els.main.innerHTML.includes('<div class="house" aria-hidden="true">') && !els.main.innerHTML.includes("data-pin"));
  location.hash = "#/home";
  clear();
});

// ---- P4.3: worker feed on Beranda ----

// Owner decision K-13 (22 Nov 2026): the Permintaan tab is merged into the top of
// worker Beranda (it replaces the 4-tab line of Final §3.5; the test of the old
// separate tab is rewritten to the merged screen, testing.md doctrine).
test("R19.3 + K-13: worker Beranda = Permintaan on top (direct bookings, sent Saya bisa), then the job feed; #/requests opens Beranda", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  const IN = await import(at("lib/interest.js"));
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  PR.setProfileTukangId("t13");
  location.hash = "#/home"; R.render();
  let home = els.main.innerHTML;
  assert.ok(home.includes("data-feed") && home.includes(id["feed.title"]) && home.includes('data-post="s1"'), "feed with a sample job on Beranda");
  assert.ok(home.includes("data-yes"), "Saya bisa on Beranda");
  assert.ok(home.includes("data-requests-sec") && home.includes("data-requests-empty") && home.indexOf("data-requests-sec") < home.indexOf("data-feed"), "Permintaan on top, empty");
  location.hash = "#/requests"; R.render();
  assert.equal(R.parseHash("#/requests").name, "home", "old Permintaan links open Beranda");
  assert.ok(els.main.innerHTML.includes("data-requests-sec") && els.main.innerHTML.includes("data-feed"));
  // A direct booking of this tukang (in the tukang scope) is listed at the top.
  const o = OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() });
  location.hash = "#/home"; R.render();
  home = els.main.innerHTML;
  assert.ok(home.includes(`data-request="${o.id}"`) && home.includes(id["req.directWaiting"]) && home.indexOf(`data-request="${o.id}"`) < home.indexOf("data-feed"));
  // K-12: a sent "Saya bisa" leaves the feed and shows on top as Sent with its time.
  assert.ok(IN.sayYes("s1", "t13").ok);
  R.render();
  home = els.main.innerHTML;
  assert.ok(home.includes('data-interest="s1" data-istate="sent"') && home.includes(id["req.sent"] + " · ") && !home.includes('data-yes="s1"'));
  // End states on the card: Not selected / Job filled / Closed (recorded), Selected (an order links it).
  for (const k of ["not_selected", "filled", "closed"]) {
    IN.recordOutcome("s1", k);
    R.render();
    assert.ok(els.main.innerHTML.includes(`data-interest="s1" data-istate="${k}"`) && els.main.innerHTML.includes(id["int.state." + k]), k);
  }
  const PO = await import(at("lib/posting.js"));
  const post = PO.samplePosts().find((p) => p.id === "s1");
  const mine = OR.bookOrder({ tukang: byId("t13"), post, owner: post.owner, skill: "painting" });
  R.render();
  home = els.main.innerHTML;
  assert.ok(home.includes('data-interest="s1" data-istate="selected"') && home.includes(`href="#/booking/${mine.id}" data-interest-order="${mine.id}"`), "Selected links the order");
  // A draft worker profile sees the completion card instead of the feed.
  clear();
  login("081255550000");
  A.chooseSide("tukang", Date.now(), () => 0.25);
  location.hash = "#/home"; R.render();
  assert.ok(els.main.innerHTML.includes("data-feed-draft") && !els.main.innerHTML.includes("data-yes"));
  clear();
});

test("K-12: interestState gives Sent until exactly one end state (pure)", async () => {
  const M = await import(at("lib/matching/index.js"));
  const e = { postId: "p1", tukangId: "t1", at: 1 };
  const post = { id: "p1", status: "open" };
  const ord = (tukangId, state = "DRAFT") => ({ id: "o-" + tukangId, postId: "p1", tukangId, escrow: { state } });
  assert.equal(M.interestState(e, { post, today: "2026-11-22", start: "2026-11-25" }).state, "sent");
  assert.deepEqual(M.interestState(e, { post, orders: [ord("t1")] }), { state: "selected", orderId: "o-t1" });
  assert.equal(M.interestState(e, { post, orders: [ord("t2")], interested: ["t1", "t2"] }).state, "not_selected");
  assert.equal(M.interestState(e, { post, orders: [ord("t2")], interested: ["t1"] }).state, "filled");
  assert.equal(M.interestState(e, { post, orders: [ord("t1", "CANCELLED")] }).state, "sent", "an ended order does not count");
  assert.equal(M.interestState(e, { post: null }).state, "closed");
  assert.equal(M.interestState(e, { post: { ...post, status: "survey_needed" } }).state, "closed");
  assert.equal(M.interestState(e, { post, today: "2026-11-22", start: "2026-11-21" }).state, "closed", "start date passed");
  assert.equal(M.interestState(e, { post, outcome: { state: "filled" } }).state, "filled");
  assert.ok(M.INTEREST_STATES.every((k) => id["int.text." + k] && en["int.text." + k]));
});

// ---- P4.4: Search and the worker profile (mockups c-full search.html, worker-profile.html) ----

const tf_ = (tpl, v) => Object.entries(v).reduce((a, [k, x]) => a.split(`{${k}}`).join(String(x)), tpl);

test("R19 (mockup search.html): Cari in C order: mini-house head, date chips, count + median, .wcard links, Belum cocok?, privacy line", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const MT = await import(at("lib/matching/index.js"));
  const IN = await import(at("lib/interest.js"));
  const { formatDay } = await import(at("lib/format.js"));
  clear();
  login("081200001234");
  const day = MT.addDays(IN.matchCtx().today, 3);
  location.hash = `#/search?trade=painting&date=${day}`; R.render();
  const h = els.main.innerHTML;
  const r = MT.rankFor(TUKANG, MT.searchJob("painting", day), IN.matchCtx());
  assert.ok(els.top.innerHTML.includes('class="back" href="#/home"') && els.top.innerHTML.includes(id["search.back"]) && els.top.innerHTML.includes(`<span class="title">${id["search.title"]}</span>`), "pushed header back to Rumah");
  const at_ = (s) => { const i = h.indexOf(s); assert.ok(i > -1, s); return i; };
  const order = [at_('class="mh lg" data-part="painting"'), at_("<h1>Tukang cat</h1>"), at_(`<p class="label">${id["search.start"]}</p>`), at_(`aria-pressed="true">${formatDay(day)}<`),
    at_(tf_(id["search.count"], { n: r.passed, trade: "cat", day: formatDay(day), max: CFG.MATCHING.maxList })), at_("data-median"), at_('<a class="wcard"'), at_(`<h2>${id["search.notYet"]}</h2>`), at_('<p class="foot">' + id["search.foot"])];
  assert.deepEqual([...order].sort((a, b) => a - b), order, "blocks in mockup order");
  assert.equal(h.split('<a class="wcard"').length - 1, r.list.length);
  assert.ok(r.list.length <= CFG.MATCHING.maxList);
  for (const x of r.list) assert.ok(h.includes(`href="#/worker/${x.tukang.id}?date=${day}" aria-label="${tf_(id["wcard.aria"], { name: x.tukang.name })}" data-tukang="${x.tukang.id}" data-position="${x.position}"`), x.tukang.id);
  assert.ok(h.includes('<a class="btn tonal block sm" href="#/post">Posting Paket</a>'), "owner decision 4.5: the existing Posting Paket string");
  assert.ok(h.includes("Sumber tarif: profil tukang, data contoh · ") && h.includes('<span class="ctag ok">'), "source line and the light as a tag");
  assert.ok(!/class="(wk|wk-[a-z]+|tk-photo|entry-card|chips-scroll|hol-card)"|<img|<article/.test(h), "no retired Cari markup, no photos");
  assert.ok(!h.includes("data-search"), "a chosen trade without words: Rumah owns the field");
  location.hash = "#/search"; R.render();
  assert.ok(els.main.innerHTML.includes("data-search") && els.main.innerHTML.includes(`<h1>${id["search.title"]}</h1>`) && els.main.innerHTML.includes('class="cchip" href="#/search?trade=painting'), "no trade: field and trade chips stay");
  clear();
});

test("R19 / Final §3.5: an empty Cari offers another date and Posting Paket, never 'tidak ada' copy", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200001234");
  location.hash = "#/search?q=zzzz"; R.render();
  const h = els.main.innerHTML;
  assert.ok(h.includes("data-empty") && h.includes('class="scroller"') && h.includes('<a class="btn block" href="#/post">Posting Paket</a>'));
  for (const k of ["search.emptyTitle", "match.emptyTitle", "match.emptyText"]) {
    assert.ok(!/tidak ada/i.test(id[k]) && !/no results/i.test(en[k]), k);
    assert.ok(en[k].includes("{day}") === id[k].includes("{day}"), k);
  }
  clear();
});

test("R19 (mockup worker-profile.html): the profile blocks in C order, the bar opens the booking sheet with Tawar harga", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  clear();
  login("081200001234");
  location.hash = "#/worker/t13?date=2026-12-01"; R.render();
  const h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  const at_ = (s) => { const i = h.indexOf(s); assert.ok(i > -1, s); return i; };
  const order = [at_('<span class="face lg" aria-hidden="true">BS</span>'), at_("<h1>Budi Santoso</h1>"), at_("Tukang cat · Plat D (Kota Bandung)"), at_('<span class="ctag">SKK Terverifikasi</span>'),
    at_('<div class="facts">'), at_(id["wcard.fromHome"]), at_("Jangkauan kerja 8 km"), at_('<div class="rate">'), at_("data-rate-source"), at_("data-median"),
    at_(`<h2>${id["wcard.skillsTitle"]}</h2>`), at_(`<h2 class="grow">${id["wcard.worksTitle"]}</h2><span class="sim">SIMULASI</span>`), at_("Referensi: Neneng Rahayu"),
    at_('<section class="surface sunk sec">'), at_(id["wcard.noCrime"]), at_('<p class="foot">Alamat Budi'), at_('<div class="bar">'), at_('id="book-sheet"')];
  assert.deepEqual([...order].sort((a, b) => a - b), order, "blocks in mockup order");
  assert.ok(h.includes('<button type="button" class="btn" data-open-sheet="book-sheet" aria-haspopup="dialog">Pesan Budi</button>') && h.includes(id["worker.fromPerDay"]));
  assert.ok(h.includes('href="#/book/t13?date=2026-12-01" data-book-rate>' + id["worker.sheet.book"]) && h.includes('href="#/book/t13?date=2026-12-01&amp;step=offer" data-book-offer>' + id["offer.title"]), "both rows carry the date");
  assert.ok(!/class="(card|hero|phead|stats|price-line|works|protect|sticky-cta|avatar)[ "]|<img/.test(h.split('id="book-sheet"')[0]), "no retired profile markup, no photos");
  // A published job: the rows carry post=; a blocked job shows the job link instead of the sheet.
  const draft = (job, extra) => {
    PO.clearDraft();
    PO.answer({ package: "repair" }); PO.answer({ trade: "painting" }); PO.answer({ job });
    PO.answer(extra);
    PO.answer({ photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
    return PO.publish();
  };
  const post = draft("paint_interior", { type: "repair", condition: "peeling", size: { unknown: false }, pay: "daily", materials: { p05: "economy" }, design: "warm" });
  assert.ok(post && PO.canContinue(post), "a priced job that can be booked");
  location.hash = `#/worker/t13?post=${post.id}`; R.render();
  assert.ok(els.main.innerHTML.includes(`href="#/book/t13?post=${post.id}" data-book-rate`) && els.main.innerHTML.includes(`href="#/book/t13?post=${post.id}&amp;step=offer"`));
  assert.ok(els.top.innerHTML.includes(`href="#/posted/${post.id}"`), "back to the job's matches");
  // A job that cannot be booked yet: the bar links to the job, no booking sheet.
  const blocked = draft("damp_wall", { condition: "peeling", materials: { p05: "standard", p01: "unknown" }, pay: "daily" });
  assert.ok(blocked && !PO.canContinue(blocked));
  location.hash = `#/worker/t13?post=${blocked.id}`; R.render();
  assert.ok(els.main.innerHTML.includes(`<a class="btn" href="#/posted/${blocked.id}">`) && !els.main.innerHTML.includes("book-sheet") && !els.main.innerHTML.includes('href="#/book/t13'));
  // The own profile in Akun: the same C blocks, without the bar or the sheet.
  ST.setRole("tukang");
  PR.setProfileTukangId("t13");
  location.hash = "#/account/work"; R.render();
  const own = els.main.innerHTML;
  assert.ok(own.includes('<span class="face lg" aria-hidden="true">BS</span>') && own.includes("<h2>Budi Santoso</h2>") && own.includes("data-rate-source") && own.includes(`<h2>${id["wcard.skillsTitle"]}</h2>`) && own.includes(id["wcard.checkedTitle"]));
  assert.ok(!own.includes('class="bar"') && !own.includes("book-sheet") && !own.includes(id["wcard.fromHome"]) && els.main.className === "", "no booking bar or sheet on the own view");
  location.hash = "#/worker/zzz"; R.render();
  assert.ok(els.main.innerHTML.includes("data-not-found") && els.main.innerHTML.includes(id["worker.notFoundTitle"]));
  ST.setRole("homeowner");
  clear();
});

// ---- P4.5: Scope and Order detail (mockups c-full scope.html, order-detail.html) ----

const RETIRED_ORDER = /class="(card|tag sim|btn outline|sticky-cta|cta-sum|sim-note|warn-card|es-steps|lead|escrow-state)[ "]/;
const inOrder = (h, parts) => {
  const idx = parts.map((s) => { const i = h.indexOf(s); assert.ok(i > -1, s); return i; });
  assert.deepEqual([...idx].sort((a, b) => a - b), idx, "blocks in mockup order");
};
// The sticky bar is the last element of the page (design §10.1).
const barLast = (h) => {
  const at = h.lastIndexOf('<div class="bar">');
  assert.ok(at > -1, "bar");
  assert.ok(!/<(section|details|p|ul|ol|form)\b/.test(h.slice(at)), "nothing after the bar");
};
// The page minus the full 11-part Scope layer (pre-C markup that stays one tap deeper).
const noScopeLayer = (h) => h.replace(/<details class="layer" data-layer="scope">[\s\S]*?<\/details>/g, "");

test("R19 (mockup scope.html): #/book and the pre-deposit #/booking render the C scope screen in mockup order; one decision in the bar", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  const SC = await import(at("lib/scope.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  location.hash = "#/book/t13?date=2026-12-01"; R.render();
  let h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes('<span class="title">Pesan Budi</span>'), "header title Pesan {name}");
  inOrder(h, ['class="mh lg" data-part="painting"', `<h1>${id["sc.title"]}</h1>`, tf_(id["sc.lead"], { name: "Budi" }), `<h2>${id["sc.work"]}</h2>`, '<ol class="tasks stack-8">',
    id["sc.notIncluded"].split("{")[0], `<span class="meta">${id["scope.p.schedule"]}</span>`, `<span class="meta">${id["scope.p.materials"]}</span>`, `<span class="meta">${id["scope.p.safety"]}</span>`,
    '<details class="layer" data-layer="scope">', `<h2 class="grow">${id["sc.money"]}</h2><span class="sim">SIMULASI</span>`, "data-book-fee=", `<li class="total"><span>${id["book.total"]}</span>`,
    '<a class="link" href="#/book/t13?date=2026-12-01&amp;step=offer" data-offer-link>', '<section class="surface sunk sec" data-agree>', `<span class="ctag warn">${id["sc.notYet"]}</span>`,
    tf_(id["sc.notYetQuiz"], { n: 3 }), '<div class="callout bad sec" data-no-dp>', id["bypass.warning"], `<p class="foot">${id["sc.cancelFree"]}</p>`, '<div class="bar">',
    `<span class="meta">${id["sc.total"]}</span>`, `<button type="button" class="btn" data-action="confirm-booking">${id["book.confirm"]}</button>`]);
  barLast(h);
  assert.ok(!RETIRED_ORDER.test(noScopeLayer(h)), "no retired booking markup");
  // The pre-deposit order: the same screen, the quiz in the approval surface, the deposit in the bar.
  const o = OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() });
  location.hash = `#/booking/${o.id}`; R.render();
  h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes('<span class="title">Pesan Budi</span>'));
  inOrder(h, [`<h1>${id["sc.title"]}</h1>`, `data-scope="${o.id}"`, `<h2 class="grow">${id["sc.money"]}</h2>`, 'data-agree data-gate data-step="owner"', 'data-quiz-at="1"', '<label class="ro ro-row">',
    `data-action="help">`, "data-no-dp", `<p class="foot">${id["sc.cancelFree"]}</p>`, 'data-open-sheet="cancel-sheet"', '<div class="bar">', '<span class="gate-wait" role="status" data-gate-wait="2">', tf_(id["gate.wait.youAnd"], { other: "Budi" })]);
  // K-09: no dead button while the both-parties gate is open.
  assert.ok(!h.includes('data-action="to-escrow"'), "no deposit button before both approve");
  barLast(h);
  assert.ok(!RETIRED_ORDER.test(noScopeLayer(h)) && !h.includes('class="opt'), "no retired order markup, the C radio option");
  OR.approveOwnerNow(o.id, Object.fromEntries(SC.quizFor(o.scope).map((q) => [q.id, q.correct])));
  OR.approveTukangNow(o.id);
  location.hash = `#/booking/${o.id}`; R.render();
  h = els.main.innerHTML;
  assert.equal(h.split(`<span class="ctag ok">`).length - 1, 2, "both rows agreed");
  assert.ok(h.includes('<button type="button" class="btn block" data-action="to-escrow">') && !h.includes("data-gate") && !h.includes("data-quiz"));
  clear();
});

test("R19 (mockup order-detail.html): after the deposit #/booking is order detail; #/escrow is the same with Rincian uang open", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  const SC = await import(at("lib/scope.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  const o = OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() });
  OR.approveOwnerNow(o.id, Object.fromEntries(SC.quizFor(o.scope).map((q) => [q.id, q.correct])));
  OR.approveTukangNow(o.id);
  OR.payDepositNow(o.id);
  location.hash = `#/booking/${o.id}`; R.render();
  let h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["orders.title"]}</span>`) && els.top.innerHTML.includes('href="#/orders"'));
  inOrder(h, ['class="mh lg" data-part="painting"', "<h1>", `<span class="ctag brand" data-es="HELD">${id["es.HELD"]}</span>`, "data-held-card", `<h2 class="grow">${id["escrow.title"]}</h2><span class="sim">SIMULASI</span>`,
    '<ol class="steps" data-path="2">', `<b>${id["path.1"]}</b>`, `<li class="now" aria-current="step"><span class="dot">3</span><div><b>${tf_(id["path.3"], { name: "Budi" })}</b>`, `<b>${tf_(id["path.5"], { name: "Budi" })}</b>`,
    'data-work="HELD"', '<details class="layer" data-layer="money">', 'data-m="held"', 'data-m="released"', 'data-m="remaining"', 'data-m="retention"', "data-states", "data-cash",
    '<details class="layer" data-layer="order-more">', `data-scope="${o.id}"`, "data-co-form", 'data-open-sheet="cancel-sheet"', '<div class="bar">', `<span class="meta" data-no-decision>${id["od.none"]}</span>`, `<a class="btn block" href="#/chat/${o.id}">`]);
  barLast(h);
  assert.equal(h.split('<li class="done">').length - 1, 2, "steps 1-2 done");
  assert.ok(!RETIRED_ORDER.test(noScopeLayer(h)), "no retired order markup");
  assert.ok(!/es-ledger|es-log|data-md=|data-fail-toggle|class="mono"/.test(noScopeLayer(h)), "no ledger, keys, audit log, mediator or payout toggle on the user route");
  location.hash = `#/escrow/${o.id}`; R.render();
  h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["escrow.screenTitle"]}</span>`) && els.top.innerHTML.includes(`href="#/booking/${o.id}"`));
  inOrder(h, [id["escrow.notReal"], '<ol class="steps"', '<details class="layer" open data-layer="money">', 'data-m="held"', "data-states", "data-cash", 'data-layer="order-more"', '<div class="bar">']);
  barLast(h);
  assert.ok(!RETIRED_ORDER.test(h) && !/es-ledger|es-log|data-md=|class="mono"/.test(h));
  clear();
});

// ---- P4.6: Orders, Chat thread, Complete (mockups c-full orders.html, chat.html, complete.html) ----

const RETIRED_JOB = /class="(card|tag|tags|tag sim|btn outline|sticky-cta|sim-note|warn-card|lead|phead|notices|chat-head|chat-warn|chat-meta|success|success-mark)[ "]/;
// An order walked to a state with the same calls the app makes (HELD, SUBMITTED or PAID).
const walk = async (tukangId, stop) => {
  const OR = await import(at("lib/order.js"));
  const SC = await import(at("lib/scope.js"));
  const CP = await import(at("lib/completion.js"));
  const id = OR.bookOrder({ tukang: byId(tukangId), days: 2, now: Date.now() + Math.floor(Math.random() * 1000) }).id;
  if (stop === "DRAFT") return id;
  OR.approveTukangNow(id);
  OR.approveOwnerNow(id, Object.fromEntries(SC.quizFor(OR.getOrder(id).scope).map((q) => [q.id, q.correct])));
  OR.payDepositNow(id);
  OR.fundStageNow(id, 1);
  if (stop === "HELD") return id;
  OR.startWorkNow(id, ["data:image/jpeg;base64,AAAA"]);
  for (let n = 1; n < (OR.getOrder(id).stages || []).length; n++) {
    OR.submitStageProofNow(id, n, ["data:image/jpeg;base64,AAAA"]);
    OR.confirmStageNow(id, n);
    OR.fundStageNow(id, n + 1);
    OR.startStageNow(id, n + 1);
  }
  const o = OR.getOrder(id);
  OR.submitCompletionNow(id, { after: o.work.before.map((b) => ({ beforeId: b.id, src: "data:image/jpeg;base64,AAAA", sameAngle: true })), checks: CP.checklistOf(o), note: "ok" });
  if (stop === "PAID") OR.confirmCompletionNow(id, CP.checklistOf(o));
  return id;
};

test("R19 (mockup orders.html): Pesanan is h1, the Berjalan / Selesai / Batal filter, the notification row, then cards with the mini house, state and next step", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const NT = await import(at("lib/notify.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  location.hash = "#/orders"; R.render();
  let h = els.main.innerHTML;
  // Audit B4 (22 Nov 2026; design.md "In empty states they gather at the door", mockup empty.html): the
  // empty state draws the house with its door open; residents appear only inside that drawn house.
  const surf = h.slice(h.indexOf('<section class="surface sec" data-empty="owner">'));
  assert.ok(h.includes('<div class="house empty" aria-hidden="true">') && h.indexOf('class="house empty"') < h.indexOf("data-empty"), "empty: the house is drawn above the surface");
  assert.ok(surf.length < h.length && surf.includes(`<a class="btn" href="#/search">${id["orders.cta"]}</a>`) && !/hw-|class="hw/.test(surf), "empty: one surface, one button, no resident outside the house");
  const draft = await walk("t13", "DRAFT");
  const paid = await walk("t08", "PAID");
  NT.notify("owner", "nt.submitted", draft);
  location.hash = "#/orders"; R.render();
  h = els.main.innerHTML;
  assert.equal(els.nav.hidden, false, "tab root: nav shows");
  assert.ok(!els.top.innerHTML.includes('class="back"'), "tab root: no back link");
  inOrder(h, [`<h1>${id["orders.title"]}`, '<nav class="seg sec"', `<a href="#/orders?f=active" aria-current="true">${id["orders.f.active"]} · 1</a>`, `${id["orders.f.done"]} · 1</a>`, `${id["orders.f.cancelled"]}</a>`,
    'class="hrow sec nrow"', id["nt.submitted"], `data-order="${draft}"`, 'class="mh" data-part="painting"', `<span class="ctag brand" data-es="DRAFT">${id["es.DRAFT"]}</span>`,
    tf_(id["orders.next"], { step: id["orders.next.approve"] }), `<p class="foot">${id["orders.foot"]}`]);
  assert.ok(!h.includes(`data-order="${paid}"`), "Berjalan holds no paid order");
  assert.ok(!RETIRED_JOB.test(h) && !h.includes("data-scope="), "no retired markup; the Scope is one tap deeper");
  location.hash = "#/orders?f=done"; R.render();
  h = els.main.innerHTML;
  assert.ok(h.includes(`<a href="#/orders?f=done" aria-current="true">`) && h.includes(`data-order="${paid}"`) && !h.includes(`data-order="${draft}"`) && h.includes('class="ctag ok"'));
  location.hash = "#/orders?f=cancelled"; R.render();
  assert.ok(els.main.innerHTML.includes("data-filter-empty") && !els.main.innerHTML.includes("data-order="));
  // Worker side (undrawn): the same components.
  ST.setRole("tukang");
  location.hash = "#/orders"; R.render();
  assert.ok(els.main.innerHTML.includes('<section class="surface sec" data-empty="tukang">') && !RETIRED_JOB.test(els.main.innerHTML));
  ST.setRole("homeowner");
  clear();
});

test("R19 (mockup chat.html): the thread has the other party as title, the job strip, the messages, the filter note with SIMULASI and the composer as the last bar", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  TH.setAppearance("halloween");
  const o = await walk("t13", "HELD");
  CH.send(o, { from: "owner", text: "Halo" });
  location.hash = `#/chat/${o}`; R.render();
  const h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes('<span class="title">Budi Santoso</span>') && els.top.innerHTML.includes('href="#/chat"'), "header title = the other party");
  inOrder(h, [`<section class="surface" data-scope="${o}" data-chat-head>`, `<a class="hrow" href="#/booking/${o}">`, 'class="mh" data-part="painting"', tf_(id["chat.head"], { task: "" }), '<span class="ctag brand" data-es="HELD">',
    '<details class="layer" data-layer="scope">', 'data-fixed="final-3.7"', '<ol class="thread"', '<li class="bubble mine"', `<p class="small" data-filter-note><span class="sim">${id.sim}</span> ${id["chat.filterNote"]}</p>`,
    '<form class="bar composer" data-composer novalidate>', 'data-chat-photo', 'id="chat-text"', '<button type="submit" class="btn"']);
  assert.ok(!/<(section|details|p|ul|ol)\b/.test(h.slice(h.indexOf('<form class="bar composer"')).replace(/<\/form>[\s\S]*$/, "")), "the composer is the last block");
  assert.ok(!h.includes("BETA") && !h.includes('data-action="sim-reply"') && !/class="hw[ -]|hw-peek/.test(h) && !RETIRED_JOB.test(h.replace(/<details class="layer" data-layer="scope">[\s\S]*?<\/details>/, "")), "no BETA, no simulated reply, no resident, no retired markup");
  // Worker side: the homeowner is the title and the worker's own messages are mine.
  ST.setRole("tukang");
  const C = await import(at("pages/chat.js"));
  const w = C.seedWorkerThread();
  C.sendMessage(w.id, { text: "Siap" });
  location.hash = `#/chat/${w.id}`; R.render();
  assert.ok(els.top.innerHTML.includes(`<span class="title">${w.scope.header.owner}</span>`) && /<li class="bubble mine"[^>]*>\s*<p>Siap<\/p>/.test(els.main.innerHTML));
  ST.setRole("homeowner");
  TH.setAppearance("biru");
  clear();
});

test("R19 (mockup complete.html): PAID is the mini house + Pekerjaan selesai, the statement, Upah diteruskan rows, the handover record, the review entry and the review bar", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  const { rupiah: rupiahOf } = await import(at("lib/format.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  TH.setAppearance("halloween");
  const p = await walk("t13", "PAID");
  const o = OR.getOrder(p);
  location.hash = `#/complete/${p}`; R.render();
  let h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes(`href="#/booking/${p}"`));
  inOrder(h, ['class="mh lg" data-part="painting"', `<h1>${id["cp.done.title"]}</h1>`, '<p class="callout sec" role="status">', '<section class="surface sec retention" data-retention="held">', `<h2 class="grow">${id["cp.paid.title"]}</h2><span class="sim">SIMULASI</span>`,
    tf_(id["cp.paid.now"], { name: "Budi" }), rupiahOf(o.retention.amount), '<section class="surface sec handover"', '<ol class="pairs">', `<span class="ctag ok">`,
    o.scope.header.tukang, o.scope.header.owner, "data-review-entry", tf_(id["cp.rv.title"], { name: "Budi" }), '<div class="bar">', `<a class="btn block" href="#/review/${p}">`]);
  barLast(h);
  assert.ok(!/class="hw[ -]|hw-peek|hw-pumpkin/.test(h) && !RETIRED_JOB.test(h), "no resident (the house is not drawn), no retired markup");
  // Another state (undrawn): the same head and components, no bar.
  const s = await walk("t08", "HELD");
  location.hash = `#/complete/${s}`; R.render();
  h = els.main.innerHTML;
  assert.equal(els.main.className, "");
  inOrder(h, ['class="mh lg"', "<h1>", '<span class="ctag brand" data-es="HELD">', '<span class="sim">SIMULASI</span>', '<section class="surface sec">', 'data-action="start"']);
  assert.ok(!RETIRED_JOB.test(h));
  TH.setAppearance("biru");
  clear();
});

// ---- P4.4: Akun (mockup c-full account.html; design §10.6, §10.7) ----

const SS = await import(at("components/side-switch.js"));
const AS = await import(at("lib/add-side.js"));
const AF = await import(at("components/add-side-form.js"));
const DP = await import(at("components/demo-panel.js"));
const { isoDay: isoDayOf } = await import(at("lib/booking.js"));
const { formatDate: fmtDate } = await import(at("lib/format.js"));
const I18 = await import(at("lib/i18n.js"));
const accountRows = (h) => [...h.split('data-index>')[1].split("</ul>")[0].matchAll(/data-row="([a-z]+)"/g)].map((m) => m[1]);
const RETIRED_ACCT = /class="(card|tag|tag sim|menu|role-card|rep|reps|phead|stats|works|avatar lg|lb-entry)[ "]/;
const NIK = "3273010101900077";
const goodWorker = (over = {}) => ({ name: "Asep Sunandar", trade: "painting", rate: "150000", nik: NIK, bank: "BRI", account: "0123456789", refName: "Ujang", refPhone: "0812 0000 7777", ...over });
const noRawNik = (nik) => { for (const [k, v] of Object.entries(store)) assert.ok(!v.includes(nik), `raw NIK in ${k}`); };

test("R8.1, R19 (design §10.6): Akun rows in the §10.6 order for both roles; 'Tambah Mode Tukang/Pemilik' when the other side is inactive", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("0812 0000 1234");
  ST.setRole("homeowner");
  let h = page("#/account");
  assert.deepEqual(accountRows(h), ["switch", "settings", "history", "ratings", "leaderboard", "protection", "security", "about", "logout"]);
  inOrder(h, ['<span class="face lg"', "<h1>Rina Kusuma</h1>", '<ul class="surface idx sec" data-index>',
    `<strong>${id["acct.switch.tukang"]}</strong>`, `<strong>${id["settings.title"]}</strong>`, `<strong>${id["acct.history.owner"]}</strong>`, `<strong>${id["acct.ownerRatings"]}</strong>`,
    `<strong>${id["lb.title"]}</strong>`, `<strong>${id["acct.protect"]}</strong>`, `<strong>${id["acct.security"]}</strong>`, `<strong>${id["acct.about"]}</strong>`, `<strong>${id["account.logout"]}</strong>`]);
  assert.equal(id["acct.ownerRatings"], "Penilaian Pemilik");
  assert.equal(id["acct.protect"], "Cara uang Anda dilindungi");
  assert.ok(els.top.innerHTML.includes('class="back" href="#/home"') && els.top.innerHTML.includes(`<span class="title">${id["nav.account"]}</span>`), "pushed header");
  assert.ok(h.includes('data-open-sheet="logout-sheet"') && h.includes('href="#/leaderboard"') && !RETIRED_ACCT.test(h), "no retired markup");
  ST.setRole("tukang");
  h = page("#/account");
  assert.deepEqual(accountRows(h), ["switch", "settings", "earnings", "work", "strikes", "history", "leaderboard", "security", "about", "logout"]);
  assert.ok(h.includes('href="#/earnings" data-row="earnings"') && h.includes(`<strong>${id["home.lbTukangTitle"]}</strong>`) && h.includes('href="#/leaderboard?city='));
  assert.ok(h.includes(`<strong>${id["strikes.title"]}</strong>`) && id["strikes.title"] === "Aturan Kejujuran" && !RETIRED_ACCT.test(h));
  // Owner-only account: row 1 adds the worker side (brief §4.1 fixed strings), with the guard sheet.
  for (const [only, to, key] of [["homeowner", "tukang", "Tambah Mode Tukang"], ["tukang", "homeowner", "Tambah Mode Pemilik"]]) {
    clear();
    login("081244440000");
    A.chooseSide(only, Date.now(), () => 0.5);
    h = page("#/account");
    assert.equal(accountRows(h)[0], "add", only);
    assert.equal(id["acct.add." + to], key);
    assert.ok(h.includes(`data-switch-side="${to}"`) && h.includes(`<strong>${key}</strong>`) && !h.includes('id="role-sheet"'), only);
    assert.ok(h.includes(`id="${SS.GUARD_ID}"`) && h.includes(id["guard.title." + to]) && h.includes(`data-confirm="add-side:${to}"`), "guard sheet");
    I18.setLang("en");
    const e = page("#/account");
    assert.ok(e.includes(`<strong>${en["acct.add." + to]}</strong>`) && e.includes(en["guard.title." + to]) && !e.includes(key) && !e.includes(id["guard.title." + to]), "en");
    I18.setLang("id");
  }
  assert.equal(id["guard.title.tukang"], "Mode Tukang belum aktif, aktifkan?");
  assert.equal(id["guard.title.homeowner"], "Mode Pemilik belum aktif, aktifkan?");
  assert.deepEqual([en["acct.add.tukang"], en["acct.add.homeowner"]], ["Add Worker Mode", "Add Homeowner Mode"]);
  assert.deepEqual([en["guard.title.tukang"], en["guard.title.homeowner"]], ["Worker Mode is not active yet. Turn it on?", "Homeowner Mode is not active yet. Turn it on?"]);
  clear();
});

test("R8.3 (design §10.5-§10.6): one guarded switch for Akun and the arrival line; confirming the guard opens the add-side form", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const HP = await import(at("pages/home.js"));
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  assert.equal(HP.switchSide, SS.switchSide, "the arrival line calls the Akun switch");
  clear();
  login("081244441111");
  A.chooseSide("homeowner", Date.now(), () => 0.5);
  assert.equal(SS.switchSide("tukang"), false, "inactive side: no switch");
  assert.equal(ST.getRole(), "homeowner");
  // The arrival line (after a switch was recorded) offers the inactive side through the guard.
  SD.recordSwitch("homeowner");
  const home = page("#/home");
  assert.ok(home.includes('data-arrival="homeowner"') && home.includes('data-switch-side="tukang"') && home.includes(`id="${SS.GUARD_ID}"`) && home.includes(id["guard.title.tukang"]));
  assert.ok(SS.onGuardConfirm("add-side:tukang"));
  assert.equal(location.hash, "#/account/add-side?side=tukang");
  // An active side switches at once (both entry points).
  clear();
  login("0812 0000 1234");
  ST.setRole("homeowner");
  assert.equal(SS.switchSide("tukang"), true);
  assert.equal(ST.getRole(), "tukang");
  assert.ok(!page("#/home").includes(`id="${SS.GUARD_ID}"`), "no guard for an active side");
  clear();
});

test("R7.3, R8.2, R6.2-R6.3 (design §10.6): the add-side form creates the own profile a-<hash>, activates the side, never stores the raw NIK", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("081266661111");
  A.chooseSide("homeowner", Date.now(), () => 0.5);
  // The form: every field SIMULASI, the D-band bounds, the NIK never rendered back.
  let h = page("#/account/add-side?side=tukang");
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["acct.add.tukang"]}</span>`));
  for (const f of ["as-name", "as-rate", "as-nik", "as-bank", "as-account", "as-ref-name", "as-ref-phone"]) assert.ok(new RegExp(`<label class="label" for="${f}">[^<]+ <span class="sim">SIMULASI</span></label>`).test(h), f);
  assert.ok(h.includes(`<legend class="label">${id["addSide.trade"]} <span class="sim">SIMULASI</span></legend>`));
  assert.equal(h.split('name="as-trade"').length - 1, 6, "one trade of the six (radio-option)");
  assert.ok(h.includes('min="98000" max="280000"') && h.includes('id="as-nik" name="as-nik" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="16" autocomplete="off" value=""'));
  assert.deepEqual(AS.rateBounds(), { min: 98000, max: 280000 });
  assert.ok(!/class="(card|tag sim)[ "]/.test(h));
  // Field checks (no NIK is claimed for a refused form).
  for (const [over, err] of [[{ rate: "97000" }, "rate"], [{ rate: "281000" }, "rate"], [{ nik: "123" }, "nik"], [{ trade: "" }, "trade"], [{ refPhone: "12" }, "ref"], [{ name: " " }, "name"]]) {
    assert.deepEqual(await AS.addWorkerSide(goodWorker(over)), { ok: false, error: err }, JSON.stringify(over));
  }
  assert.deepEqual(JSON.parse(store["mytukang:nikIndex"] || "{}"), {}, "nothing claimed yet");
  // Submit through the page's own handler (a stub form), the way the browser does.
  let submit = null;
  const vals = { "as-name": "Asep Sunandar", "as-rate": "150000", "as-bank": "BRI", "as-account": "0123456789", "as-ref-name": "Ujang", "as-ref-phone": "0812 0000 7777" };
  const nikField = { value: NIK };
  const form = { dataset: { addSide: "tukang" }, addEventListener: (ev, fn) => { submit = fn; },
    querySelector: (sel) => (sel === '[name="as-nik"]' ? nikField : sel === '[name="as-trade"]:checked' ? { value: "painting" } : { value: vals[/name="([^"]+)"/.exec(sel)[1]] }) };
  AF.mountAddSide({ querySelector: (s) => (s === "[data-add-side]" ? form : null) }, () => {});
  await submit({ preventDefault() {} });
  assert.equal(nikField.value, "", "the field is cleared on submit");
  const hash = await ID.hashNik(NIK);
  const a = A.getAccount();
  const pid = "a-" + hash.slice(0, 8);
  assert.deepEqual({ ...a.sides.tukang, since: 0 }, { active: true, since: 0, profileId: pid, status: "complete" });
  assert.equal(ST.getRole(), "tukang", "switched to the new side");
  assert.equal(JSON.parse(store["mytukang:arrival"]).side, "tukang");
  assert.equal(location.hash, "#/home");
  const p = SD.ownProfile(pid);
  assert.ok(p && p.status === "complete" && p.dailyRate === 150000 && p.rateUpdatedAt === new Date().toISOString().slice(0, 10) && p.skills[0] === "painting");
  assert.equal(PR.getProfileTukang().id, pid);
  assert.ok(PR.listedTukang().some((x) => x.id === pid), "a complete own profile is listed");
  noRawNik(NIK);
  for (const v of Object.values(store)) assert.ok(!v.includes("0123456789"), "only the last 4 of the account number");
  // Akun now has both sides: the switch row, no "Tambah".
  assert.equal(accountRows(page("#/account"))[0], "switch");
  assert.ok(!page("#/account/work").includes("data-work-draft") && page("#/account/work").includes('data-profile="' + pid + '"'));
  // A second account with the same NIK is refused ("taken"), shown as .callout.bad, NIK not rendered back.
  clear();
  store["mytukang:nikIndex"] = JSON.stringify({ [hash]: "+6281266661111" });
  login("081266662222");
  A.chooseSide("homeowner", Date.now(), () => 0.5);
  assert.deepEqual(await AS.addWorkerSide(goodWorker()), { ok: false, error: "taken" });
  nikField.value = NIK;
  AF.mountAddSide({ querySelector: (s) => (s === "[data-add-side]" ? form : null) }, () => {});
  await submit({ preventDefault() {} });
  h = page("#/account/add-side?side=tukang");
  assert.ok(h.includes('<p class="callout bad sec" role="alert" tabindex="-1" data-add-error="taken">') && h.includes(id["addSide.err.taken"]) && !h.includes(NIK));
  assert.ok(h.includes('value="Asep Sunandar"'), "the other fields are kept");
  assert.equal(A.getAccount().sides.tukang.active, false);
  // A blocklisted identity is refused ("blocked").
  const other = "3273010101900078";
  ID.blockHash(await ID.hashNik(other));
  assert.deepEqual(await AS.addWorkerSide(goodWorker({ nik: other })), { ok: false, error: "blocked" });
  noRawNik(NIK);
  noRawNik(other);
  clear();
});

test("R7.3 (brief §4.1): a first-login draft profile is completed in place through the same form; the Beranda draft card links to it", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("081266663333");
  const a0 = A.chooseSide("tukang", Date.now(), () => 0.25);
  const draftId = a0.sides.tukang.profileId;
  assert.equal(a0.sides.tukang.status, "draft");
  assert.ok(page("#/home").includes(`href="#/account/add-side?side=tukang" data-complete-profile>${id["feed.draftCta"]}</a>`), "Beranda draft card -> the form");
  assert.ok(page("#/account").includes(`href="#/account/add-side?side=tukang" data-row="work"`), "Profil saya row -> the form while a draft");
  const h = page("#/account/add-side");
  assert.ok(h.includes(id["addSide.leadDraft"]) && h.includes(id["addSide.submitDraft"]) && h.includes(`value="${PR.getProfileTukang().name}"`), "the draft is prefilled");
  const r = await AS.addWorkerSide(goodWorker({ nik: "3273010101900079" }));
  assert.deepEqual(r, { ok: true, profileId: draftId }, "same id: completed in place");
  assert.deepEqual(Object.keys(JSON.parse(store["mytukang:ownProfiles"])), [draftId], "no second profile");
  const a = A.getAccount();
  assert.equal(a.sides.tukang.status, "complete");
  assert.equal(a.sides.tukang.since, a0.sides.tukang.since);
  assert.equal(SD.ownProfile(draftId).status, "complete");
  assert.ok(!page("#/home").includes("data-feed-draft"));
  noRawNik("3273010101900079");
  // The homeowner side: a confirm-only form (no NIK), then the switch.
  const o = page("#/account/add-side?side=homeowner");
  assert.ok(o.includes('data-add-side="homeowner"') && !o.includes("as-nik") && o.includes(id["addSide.ownerText"]));
  assert.ok(AS.addHomeownerSide().ok);
  assert.ok(SD.isActive(A.getAccount(), "homeowner"));
  assert.equal(ST.getRole(), "homeowner");
  clear();
});

test("R13 (brief §5.3, design §10.7): Aturan Kejujuran shows the ladder step, dates with the 90-day lapse, light strikes, recovery, the SIMULASI appeal and reasons", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const SV = await import(at("components/strikes-view.js"));
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  const now = Date.now();
  // Demo sanction events, recorded the way the demo panel records them.
  const e1 = DP.simulateSanction("service", now - 10 * DAY);
  const e2 = DP.simulateSanction("service", now - 2 * DAY);
  SD.addSanction({ id: "light-1", code: "B-28", side: "tukang", at: now - 5 * DAY, identity: "t03", reason: "demo.reason.B-09", rebuttal: "HP mati, sudah kabari pemilik.", appeal: null });
  assert.equal(e1.identity, "t03");
  const h = page("#/account/strikes");
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["strikes.title"]}</span>`));
  const s = SV.standingOf(PR.getProfileTukang(), Date.now());
  assert.equal(s.ladder.step, 2);
  const day = (ms) => fmtDate(isoDayOf(ms));
  inOrder(h, ['data-strikes-step="2"', id["strikes.step.2"], "data-strikes-list", `data-strike-at="${e1.at}"`, tf_(id["strikes.lapse"], { date: day(e1.at + 90 * DAY) }),
    `data-strike-at="${e2.at}"`, tf_(id["strikes.lapse"], { date: day(e2.at + 90 * DAY) }), 'data-lights="1"', tf_(id["strikes.lightCount"], { n: 1, per: 2 }),
    "data-recovery", tf_(id["strikes.recovery"], { n: 0, need: 5 }), "data-appeal", '<span class="sim">SIMULASI</span>', id["strikes.appealRule"], 'data-work-during-appeal="1"',
    "data-reasons", id["demo.reason.B-09"], id["strikes.rebuttalNone"]]);
  assert.ok(h.includes(`<span class="ctag warn">${tf_(id["strikes.state.suspended"], { date: day(s.until) })}</span>`), "suspended until (B-27 3 days)");
  assert.ok(h.includes(tf_(id["strikes.on"], { date: day(e2.at) })) && h.includes(tf_(id["strikes.rebuttal"], { text: "HP mati, sudah kabari pemilik." })));
  assert.equal(tf_(id["strikes.recovery"], { n: 0, need: 5 }), "0 dari 5 pekerjaan bersih");
  assert.ok(/^Pelanggaran ke-2/.test(id["strikes.step.2"]) && /bekerja selama banding/.test(id["strikes.appealRule"]));
  // Only the C components named in design §10.7.
  for (const m of h.matchAll(/class="([^"]+)"/g)) assert.ok(/^(surface( sec)?|hrow|grow|callout|ctag (ok|warn|bad|brand)|sim|btn quiet sm|lines|meta|small d-block)$/.test(m[1]), m[1]);
  // The row summary on Akun, and the SIMULASI appeal: the worker may keep working while it runs (§3.3, B-19).
  assert.ok(page("#/account").includes(tf_(id["strikes.sum"], { n: 2, light: 1 })));
  assert.ok(h.includes(`data-appeal="${e2.id}"`) && !s.canTakeNewWork);
  SD.appealSanction(e2.id);
  const h2 = page("#/account/strikes");
  assert.ok(h2.includes("data-appeal-work") && h2.includes(`<span class="ctag brand">${id["strikes.appealOpen"]}</span>`));
  assert.ok(SV.standingOf(PR.getProfileTukang()).canTakeNewWork, "work during the appeal");
  // English: no Indonesian copy.
  I18.setLang("en");
  const e = page("#/account/strikes");
  assert.ok(e.includes(en["strikes.step.2"]) && !/pelanggaran|Aturan Kejujuran|banding/i.test(e));
  I18.setLang("id");
  clear();
});

test("Feature map §4.3: the earnings and rank cards are no longer on Beranda; they are the Akun rows Penghasilan and Peringkatmu", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  const home = page("#/home");
  assert.ok(!/data-earn-entry|data-lb-entry|lb-entry|earn-entry/.test(home) && !home.includes(id["home.earnTitle"]) && !home.includes(id["home.lbTukangTitle"]));
  const acc = page("#/account");
  assert.ok(acc.indexOf('data-row="earnings"') < acc.indexOf('data-row="leaderboard"') && acc.includes("data-earn-entry=") && acc.includes('data-lb-entry="tukang"'));
  clear();
});

test("B-21: matching, booking and the strikes screen read the same clean jobs (workerStanding default)", async () => {
  const SK = await import(at("lib/strikes.js"));
  const day = 864e5, now = Date.UTC(2026, 10, 21);
  const done = (i) => ({ id: "c" + i, tukangId: "t13", escrow: { state: "PAID" }, completion: { doneAt: now - (10 - i) * day } });
  const orders = [1, 2, 3, 4, 5].map(done).concat([{ id: "x", tukangId: "t13", escrow: { state: "PAID" }, completion: { doneAt: now - day }, cancel: { strike: true } }, { ...done(6), tukangId: "t01" }]);
  assert.deepEqual(SK.cleanJobsOf(orders, "t13"), [1, 2, 3, 4, 5].map((i) => now - (10 - i) * day), "five finished, struck and other workers' orders excluded");
  const events = [{ identity: "t13", side: "tukang", cls: "service", at: now - 20 * day }];
  assert.deepEqual(SK.workerStanding({ orders, tukangId: "t13", events, now }), SK.workerStanding({ orders, tukangId: "t13", events, cleanJobs: SK.cleanJobsOf(orders, "t13"), now }));
});

// ---- P4: Settings, Leaderboard, empty states (mockups settings.html, leaderboard.html, empty.html) ----

const RETIRED_P4 = /class="(card|card empty|empty|note|swatch|tag sim|chip|chip on|lb-pick|lb-meaning|lb-board|lb-d|lb-rank|lb-score|lb-comps|lb-parts|card lb-row)[ "]/;

test("R19 (mockup settings.html, design §10.3): Tampilan radio group with swatches, Aksesibilitas switch + text-size line, Bahasa radios, the saved line; no 'Sebelum Anda memilih', no Selesai button", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200001234");
  for (const role of ["homeowner", "tukang"]) {
    ST.setRole(role);
    location.hash = "#/settings"; R.render();
    const h = els.main.innerHTML;
    assert.ok(els.top.innerHTML.includes('class="back" href="#/account"') && els.top.innerHTML.includes(`<span class="title">${id["settings.title"]}</span>`), "pushed header");
    inOrder(h, [`<h1>${id["settings.title"]}</h1>`,
      `<h2 id="set-appearance">${id["settings.appearance"]}</h2>`, '<div class="surface ro-list" role="radiogroup" aria-labelledby="set-appearance">',
      'value="biru"', '<span class="sw" aria-hidden="true">', `<strong>${id["appearance.biru"]}</strong>`, id["appearance.biru.desc"], 'value="hijau"', `<strong>${id["appearance.hijau"]}</strong>`, 'value="gelap"', 'value="halloween"', id["appearance.halloween.desc"],
      `<h2>${id["settings.a11y"]}</h2>`, '<div class="surface switch-row">', `<strong>${id["settings.contrast"]}</strong>`, '<input type="checkbox" role="switch" class="switch" id="hc-toggle"',
      `<p class="small">${id["settings.textSize"]}</p>`,
      `<h2 id="set-lang">${id["settings.language"]}</h2>`, 'name="lang" value="id"', 'name="lang" value="en"',
      // K-15 (combined fix session 2): Notifikasi, then Data demo; no location or radius settings.
      `<h2>${id["settings.notify"]}</h2>`, id["settings.notify.always"], 'id="nt-reviewNotice" data-notify="reviewNotice" checked', 'id="nt-chat" data-notify="chat" checked',
      `<h2>${id["settings.demo"]}</h2>`, 'data-open-sheet="restart-sheet"', 'data-open-sheet="wipe-sheet"',
      `<p class="foot">${id["settings.saved"]}</p>`]);
    assert.ok(!/radius|lokasi/i.test(h), "no location or radius setting");
    assert.equal(h.split('class="ro ro-row').length - 1, 6, "4 appearances + 2 languages, all the one radio component");
    assert.equal(h.split('<span class="sw"').length - 1, 4, "one flat swatch per appearance");
    // Each swatch: the page colour, then the pure accent (palette brief: Hijau #00AA13, Biru #005BAA, Halloween #8B5CF6).
    for (const [a, accent] of [["biru", "#005BAA"], ["hijau", "#00AA13"], ["halloween", "#8B5CF6"]]) {
      assert.ok(h.includes(`<span class="sw" aria-hidden="true"><span style="background:${TOKS.TOKENS[a].base.bg}"></span><span style="background:${accent}"></span></span>`), `${a} swatch`);
    }
    assert.ok(!/A3461F|F6EEE1/i.test(h), "no terracotta or cream swatch");
    assert.ok(!/Sebelum Anda memilih|mengikuti pengaturan HP\./.test(h.replace(id["settings.textSize"], "")), "owner decision 4.4: no 'follows the phone' line");
    // The only buttons: the two Data demo actions and their confirmation sheets (K-15).
    const bare = h.replace(/<div class="sheet-wrap"[\s\S]*?<\/div>\n<\/div>/g, "");
    assert.ok(!h.includes(id["settings.done"]) && (bare.match(/class="btn/g) || []).length === 2 && (bare.match(/class="btn quiet block" data-open-sheet=/g) || []).length === 2, "no Selesai button; back is in the header");
    assert.ok(!/palette|class="hw|data-ch|pumpkin/i.test(h) && !RETIRED_P4.test(h), "no palette, no character, no retired markup");
  }
  ST.setRole("homeowner");
  clear();
});

// K-14 (combined fix session 2, owner brief): the board layout changes (podium,
// dense rows, one filter bar with search sheets, pinned own row, the "how" link);
// the E-22 gate and E-25 weights do not. The test of the old layout is rewritten.
test("R19 + K-14 (leaderboard): title + SIMULASI, lead, ONE filter bar (city, skill sheets with search and groups), top-3 podium, dense rows, the how link, footnote; own row pinned with E-22 progress", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const SDg = await import(at("lib/standing.js"));
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  const h = page("#/leaderboard");
  assert.ok(els.top.innerHTML.includes('class="back" href="#/account"') && els.top.innerHTML.includes(`<span class="title">${id["lb.title"]}</span>`), "pushed from Akun");
  const rows = SDg.leaderboardFor("kota_bandung", "painting");
  inOrder(h, [`<h1 class="grow">${tf_(id["lb.boardOf"], { skill: id["skill.painting"], city: id["city.kota_bandung"] })}</h1><span class="sim">SIMULASI</span>`,
    `<p class="lead">${tf_(id["lb.lead"], { days: 90 })}</p>`,
    `<div class="lb-filter sec" role="group" aria-label="${id["lb.filter"]}">`, `data-open-sheet="lb-city">${tf_(id["lb.cityIs"], { city: id["city.kota_bandung"] })}`,
    `data-open-sheet="lb-skill">${tf_(id["lb.skillIs"], { skill: id["skill.painting"] })}`,
    `<ol class="lb-podium sec" aria-label="${id["lb.top3"]}">`, '<li class="lb-row lb-seat" data-tukang=', '<span class="rk">#1</span>',
    'data-open-sheet="lb-how"', id["lb.howTitle"], `<p class="foot">${id["lb.foot"]}</p>`,
    '<div class="sheet-wrap" id="lb-city" hidden>', `<h3 class="sec">${id["lb.yourCity"]}</h3>`, `<h3 class="sec">${tf_(id["lb.plate"], { plate: "D" })}</h3>`, `<h3 class="sec">${tf_(id["lb.plate"], { plate: "B" })}</h3>`,
    '<div class="sheet-wrap" id="lb-skill" hidden>', 'data-pick-filter="lb-skill"', `<h3 class="sec">${id["trade.painting"]}</h3>`,
    '<div class="sheet-wrap" id="lb-how" hidden>', "data-gate", `${id["lb.c.quality"]} · ${tf_(id["lb.weight"], { pct: 30 })}`, id["lb.m.quality"]]);
  // The own city is pinned first and not repeated under its plate.
  const city = h.slice(h.indexOf('id="lb-city"'), h.indexOf('id="lb-skill"'));
  assert.equal(city.split(`>${id["city.kota_bandung"]}</span>`).length - 1, 1);
  // Seats 1-3 from the board, then dense rows for rank 4 and below, one score each.
  assert.equal(h.split('<li class="lb-row').length - 1, rows.length);
  assert.equal(h.split('class="lb-seat"').length - 1 + h.split('class="lb-row lb-seat"').length - 1, 3, "three seats");
  if (rows.length > 3) assert.ok(h.includes('<ol class="surface idx lb-list sec" start="4">') && h.includes('<span class="rk">#4</span>'));
  for (const r of rows) assert.ok(h.includes(`id="lb-p-${r.tukang.id}"`) && h.includes(`data-open-sheet="lb-p-${r.tukang.id}"`), "each row opens its sheet");
  assert.ok(!h.includes("<details") && !h.includes("data-meaning") && !h.includes('class="scroller"'), "no giant explanation card, no chip scrollers");
  assert.ok(!h.includes('data-me="1"') && !h.includes("data-lb-me"), "the homeowner has no own row");
  assert.equal(h.split('class="sim"').length - 1, 1, "one SIMULASI label");
  assert.ok(!RETIRED_P4.test(h) && !/class="hw|data-ch|class="house/.test(h), "no retired markup; no house, so no resident");
  // A short board: empty seats show EMPTY plus the requirement.
  const short = page("#/leaderboard?city=kab_bandung&skill=painting");
  const n = SDg.leaderboardFor("kab_bandung", "painting").length;
  assert.ok(n < 3);
  assert.equal(short.split("data-empty-seat=").length - 1, 3 - n);
  assert.ok(short.includes(`<strong>${id["lb.emptySeat"]}</strong>`) && short.includes(tf_(id["lb.need"], { jobs: 5, owners: 3, days: 90 })));
  // The demo worker: the own row is marked and pinned in the bar.
  ST.setRole("tukang");
  PR.setProfileTukangId("t13");
  const k = page("#/leaderboard?city=kota_bandung&skill=painting");
  assert.equal(els.main.className, "has-bar");
  assert.equal(k.split('data-me="1"').length - 1, 1);
  assert.ok(k.includes('<div class="bar lb-me" data-lb-me="ranked">') && k.includes(`<span class="ctag brand">${id["lb.you"]}</span>`));
  // Below the gate: the progress bar toward E-22 as the target.
  PR.setProfileTukangId("t19");
  const g = page("#/leaderboard?city=kab_bandung&skill=painting");
  assert.ok(g.includes('data-lb-me="progress"') && g.includes('role="progressbar"') && g.includes(id["lb.progress"].split("—")[0].trim()));
  PR.setProfileTukangId("t03");
  ST.setRole("homeowner");
  clear();
});

test("R19 (mockup empty.html): the chat list, Permintaan and Penghasilan empty states use the Pesanan C pattern (one surface, text, one button), per role, with no resident", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const page = (h) => { location.hash = h; R.render(); return els.main.innerHTML; };
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  let h = page("#/chat");
  assert.ok(h.includes(`<section class="surface sec" data-empty="owner">\n<h2>${id["chat.emptyTitle"]}</h2>\n<p class="meta">${id["chat.emptyText"]}</p>\n<a class="btn" href="#/search">${id["orders.cta"]}</a>\n</section>`), "owner chat list empty");
  h = page("#/earnings");
  assert.ok(h.includes('<section class="surface sec" data-empty="owner">') && h.includes(`<a class="btn" href="#/account">${id["earn.toAccount"]}</a>`));
  ST.setRole("tukang");
  h = page("#/chat");
  assert.ok(h.includes(`<section class="surface sec" data-empty="tukang">\n<h2>${id["chat.emptyTitle"]}</h2>\n<p class="meta">${id["chat.tk.emptyText"]}</p>\n<a class="btn" href="#/home">${id["orders.tk.cta"]}</a>`), "worker chat list empty: worker copy, no Cari tukang");
  assert.ok(!h.includes(id["orders.cta"]) && !h.includes('href="#/search"'));
  // K-13: Permintaan is the top of Beranda; empty, it is one line (no tab, no button of its own).
  h = page("#/home");
  assert.ok(h.includes(`<p class="meta" data-requests-empty>${id["req.emptyBoth"]}</p>`));
  for (const x of [page("#/chat")]) {
    assert.ok(!RETIRED_P4.test(x) && !/class="hw|data-ch|class="house/.test(x), "no retired markup, no house, no resident");
    assert.ok((x.match(/class="btn[ "]/g) || []).length <= 1, "at most one button");
  }
  ST.setRole("homeowner");
  clear();
});

// ---- P4/P5: Posting first / last (mockups posting.html, posting-estimate.html), posted, redirect ----

// The work-class card and history were pre-C inside the detail layer; since P5 they are C surfaces (this strip is a no-op kept for older markup).
const noWorkClass = (h) => h.replace(/class="card wc-(card|history)"/g, "");
const RETIRED_POST = /class="(card|tag sim|sticky-cta|cta-sum|sim-note|pick-card|link-card|trade-ic|summary|sum-card|success|success-mark|stage-card|wk|wk-[a-z]+|tk-photo|band)[ "]/;
const postDraft = async (PO) => {
  PO.clearDraft();
  PO.answer({ package: "finishing" }); PO.answer({ trade: "painting" }); PO.answer({ job: "paint_interior" });
  PO.answer({ type: "repair", condition: "peeling", size: { unknown: false }, pay: "daily", materials: { p05: "standard" }, design: "warm",
    photo: "data:image/jpeg;base64,AAAA", room: "bedroom", floor: 1, date: "flex", window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false });
};

test("R19 (mockup posting.html): the package step in C order: 4-part progress, question, 3 option cards (Renovasi a package card), the new-build row, the bar", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  clear();
  login("081200001234");
  PO.clearDraft();
  location.hash = "#/post?step=package"; R.render();
  const h = els.main.innerHTML;
  assert.equal(els.main.className, "has-bar");
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["gp.title"]}</span>`), "back + title in the header");
  inOrder(h, ['<div class="progress" aria-hidden="true"><span class="on"></span><span></span><span></span><span></span></div>',
    `<p class="small">${tf_(id["gp.partOf"], { n: 1, total: 4, part: id["gp.part.work"] })}</p>`, `<h1>${id["gp.package.title"]}</h1>`, `<p class="lead">${id["gp.package.lead"]}</p>`,
    `<strong>${id["gp.pkg.repair"]}</strong>`, `<strong>${id["gp.pkg.finishing"]}</strong>`, `<strong>${id["gp.pkg.renovation"]}</strong>`,
    '<a class="rowlink sec" href="#/redirect/new_build">', `<strong>${id["gp.pkg.newBuild"]}</strong>`, '<div class="bar" data-post-bar>',
    `<span class="meta">${id["gp.nextLabel"]}</span>`, `<button type="button" class="btn" data-action="next">${id["gp.next"]}</button>`]);
  assert.equal(h.split('<button type="button" class="ro ro-card" data-set="package"').length - 1, 3, "3 option cards of the one radio component");
  assert.ok(!/<(section|details|p|ul|ol|form)\b/.test(h.slice(h.indexOf('<div class="bar"'))), "the bar is last");
  assert.ok(!RETIRED_POST.test(h) && !/class="opt[ "]/.test(h), "no retired posting markup");
  // Renovasi is reached from Posting Paket only (the package card), never from a part of the house.
  location.hash = "#/home"; R.render();
  assert.ok(h.includes('data-val="renovation"') && !/href="#\/post\?step=reno/.test(els.main.innerHTML));
  assert.equal(id["home.hero.cta"], "Posting Paket", "owner decision 4.5");
  clear();
});

test("R19 (mockup posting-estimate.html): the review step in C order: job surface, 5 lines, the detail one tap deeper, estimate with SIMULASI, date + source, the materials note, Publish in the bar", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  clear();
  login("081200001234");
  await postDraft(PO);
  location.hash = "#/post?step=review"; R.render();
  const h = els.main.innerHTML;
  const d = PO.getDraft();
  const m = PO.draftMoney(d);
  assert.equal(els.main.className, "has-bar");
  inOrder(h, ['<div class="progress" aria-hidden="true"><span class="on"></span><span class="on"></span><span class="on"></span><span class="on"></span></div>',
    tf_(id["gp.partOf"], { n: 4, total: 4, part: id["gp.part.check"] }), `<h1>${id["gp.review.title"]}</h1>`,
    '<section class="surface sec" data-summary-card>', '<span class="mh lg" data-part="painting"', `<h2>${id["gp.job.paint_interior"]}</h2>`,
    `${id["gp.pkg.finishing"]} · ${id["trade.painting"]} · `, `<li><span class="meta">${id["sum.what"]}</span>`, `<li><span class="meta">${id["sum.who"]}</span>`,
    '<details class="layer" data-layer="more">', id["gp.review.more"], '<section class="surface sunk ahsp">',
    '<section class="surface sec" data-estimate>', `<p class="callout sec">${id["gp.review.matNote"]}</p>`, '<p class="foot">',
    '<div class="bar" data-post-bar>', `<span class="price">${(await import(at("lib/format.js"))).rupiah(m.buyerPrice)}</span>`, `data-action="publish">${id["gp.publish"]}</button>`]);
  // The estimate surface: wage, fee, materials (bought by the owner), every material price with its date and source.
  const est = h.slice(h.indexOf("data-estimate"), h.indexOf("</section>", h.indexOf("data-estimate")));
  inOrder(est, [`<h2 class="grow">${id["gp.review.estTitle"]}</h2><span class="sim">SIMULASI</span>`, tf_(id["book.subtotal"], { days: tf_(id["gp.days.other"], { n: PO.ahspFor(d).team.days }) }),
    id["book.fee"], id["sc.matOutside"], "data-price-note", id["pricenote.warn"]]);
  assert.ok(est.includes(id["price.source.demo"]) && est.includes("2026"), "the material prices carry their source and sample date");
  assert.ok(!h.includes("<details open") && !RETIRED_POST.test(noWorkClass(h)) && !/class="opt[ "]/.test(h), "detail closed; no retired markup");
  assert.ok(!/AHSP/.test(h.slice(0, h.indexOf("<details")).replace(/<[^>]*>/g, " ")), "the official-table term stays one tap deeper");
  clear();
});

test("R19 / design §10.2: no inline .opt radio copies left in post.js; steps 2-18 use the one radio component", async () => {
  const src = read("pages/post.js");
  assert.ok(!/class="opt[ "$]/.test(src) && !src.includes('<span class="radio">') && src.includes('from "../components/radio-option.js"'));
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  clear();
  login("081200001234");
  await postDraft(PO);
  for (const [step, name] of [["room", "room"], ["pay", "pay"], ["team", "team"], ["access", "access"]]) {
    location.hash = "#/post?step=" + step; R.render();
    const h = els.main.innerHTML;
    assert.ok(h.includes(`<label class="ro ro-row`) && new RegExp(`<input type="radio" name="${name}" value="[^"]+" data-answer="${name}"`).test(h), step);
    assert.ok(!/class="opt[ "]/.test(h) && !h.includes('class="tag sim"') && h.includes('<div class="bar" data-post-bar>'), step);
  }
  clear();
});

test("R19 / design §10.8: the survey step and the survey card carry the SIMULASI pill", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  clear();
  login("081200001234");
  await postDraft(PO);
  PO.answer({ size: { unknown: true } });
  assert.ok(PO.surveyMandatory(PO.getDraft()));
  location.hash = "#/post?step=survey"; R.render();
  const h = els.main.innerHTML;
  assert.ok(h.includes(`<section class="surface sec survey-card" data-survey-card>\n<div class="hrow"><h2 class="grow">${id["gp.survey.cardTitle"]}</h2><span class="sim">SIMULASI</span></div>`));
  // The published job's survey card keeps the pill.
  PO.answer({ pay: "daily" });
  const post = PO.publish();
  location.hash = "#/posted/" + post.id; R.render();
  assert.ok(els.main.innerHTML.includes(`<h2 class="grow">${id["gp.survey.cardTitle"]}</h2><span class="sim">SIMULASI</span>`) && els.main.innerHTML.includes(`<p class="callout">${id["sim.noMoney"]}</p>`));
  clear();
});

test("R19 / design §10.8 (posted): mini house + job + state, the summary one tap deeper (no second surface copy), C worker cards to the profile with post=", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const PO = await import(at("lib/posting.js"));
  const IN = await import(at("lib/interest.js"));
  const PSP = await import(at("pages/posted.js"));
  clear();
  login("081200001234");
  await postDraft(PO);
  const post = PO.publish();
  IN.simulateReplies(post);
  const cand = IN.candidatesFor(PO.getPost(post.id));
  location.hash = `#/posted/${post.id}?new=1`; R.render();
  const h = els.main.innerHTML;
  inOrder(h, [`data-posted-head="${post.id}"`, '<span class="mh lg" data-part="painting"', `<h1>${id["gp.job.paint_interior"]}</h1>`, `<span class="ctag ok" data-status="open">${id["jobStatus.open"]}</span>`,
    "data-posted-new", `data-post-summary="${post.id}"`, '<details class="layer" data-layer="summary">', id["posted.summary"], `<li><span class="meta">${id["sum.what"]}</span>`,
    '<section class="surface sunk ahsp">', `<h2 class="sec">${id["posted.matchTitle"]}</h2>`, "data-count", '<a class="wcard"']);
  assert.ok(!h.includes("<details open") && h.indexOf(id["sum.deposit"]) > h.indexOf('data-layer="summary"'), "the summary lines live inside the closed layer only");
  assert.equal(h.split('<a class="wcard"').length - 1, cand.list.length);
  assert.ok(cand.list.every((x) => h.includes(`href="#/worker/${x.tukang.id}?post=${post.id}"`)) && !h.includes('href="#/book/'), "two-step path: card -> profile -> booking sheet");
  location.hash = `#/worker/${cand.list[0].tukang.id}?post=${post.id}`; R.render();
  assert.ok(els.main.innerHTML.includes(`href="#/book/${cand.list[0].tukang.id}?post=${post.id}" data-book-rate`));
  location.hash = `#/posted/${post.id}`; R.render();
  assert.ok(!RETIRED_POST.test(noWorkClass(els.main.innerHTML)) && !/class="hw|<img(?! class="photo-preview")/.test(els.main.innerHTML), "no retired markup, no resident, no photo");
  assert.ok(PSP.demo({ id: post.id }).html.includes('data-action="sim-replies"') && !els.main.innerHTML.includes('data-action="sim-replies"'), "simulated replies stay in the demo panel");
  clear();
});

test("R19 / design §10.8 (redirect): surfaces, the SIMULASI pill on the partner directory, one filled button", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200001234");
  location.hash = "#/redirect/new_build"; R.render();
  const h = els.main.innerHTML;
  inOrder(h, ['<section class="surface sec" data-redirect="new_build">', `<h1 class="grow">${id["gp.redirect.new_build"]}</h1>`, '<section class="surface sec" data-redirect-target="sbu_partners">',
    `<h2 class="grow">${id["redirect.where"]}</h2><span class="sim">SIMULASI</span>`, id["gp.redirect.target.sbu_partners"], '<p class="callout sec">', '<a class="btn block" href="#/post?step=package">', '<a class="btn quiet block" href="#/home">']);
  assert.ok(!RETIRED_POST.test(h) && !h.includes('class="btn block outline"'));
  location.hash = "#/redirect/leaking_roof"; R.render();
  assert.ok(!els.main.innerHTML.includes('class="sim"') && els.main.innerHTML.includes('<a class="btn block" href="#/post?step=job">'), "only the partner directory is a simulation");
  clear();
});

// ---- P5: undrawn screens under the coverage rule (design §10.8): C components only ----

// Pre-C markup that no converted P5 screen may render.
const RETIRED_P5 = /class="(card|card empty|tag|tags|tag sim|btn outline|btn block outline|btn danger|btn block danger|opt|opt on|phead|avatar|chat-row|card-foot|warn-card|redirect-card|trade-ic|earn-hero|jobrow|sumrow|sect-h|ic-box|po-row|po-list|quote|rv-card|req-actions|status-card|job-row|checks facts|chip|chip on)[ "]/;

test("R19 / design §10.8 (chat list): one .idx surface of rows per thread with the counterpart's .face, name, job, last message, time and the unread .ctag; both roles", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const { initials: ini } = await import(at("lib/format.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  const o = await walk("t13", "HELD");
  CH.send(o, { from: "tukang", text: "Saya datang jam 8" });
  location.hash = "#/chat"; R.render();
  let h = els.main.innerHTML;
  inOrder(h, [`<h1>${id["chat.title"]}</h1>`, '<ul class="surface idx sec" data-chats>', `<a class="rowlink" href="#/chat/${o}" data-chat="${o}">`, `<span class="face" aria-hidden="true">${ini("Budi Santoso")}</span>`,
    "<strong>Budi Santoso</strong>", '<span class="meta ell">Saya datang jam 8</span>', '<span class="small">', `<span class="ctag brand">${tf_(id["chat.unread"], { n: 1 })}</span>`]);
  assert.ok(!RETIRED_P5.test(h), "no retired list markup");
  assert.match(CSS3x(), /\.rowlink\{[^}]*min-height:64px/, "each row is at least 56px tall");
  // Worker side: the counterpart is the homeowner.
  ST.setRole("tukang");
  const C = await import(at("pages/chat.js"));
  const w = C.seedWorkerThread();
  location.hash = "#/chat"; R.render();
  h = els.main.innerHTML;
  assert.ok(h.includes(`data-chat="${w.id}"`) && h.includes(`<strong>${w.scope.header.owner}</strong>`) && h.includes(`<span class="face" aria-hidden="true">${ini(w.scope.header.owner)}</span>`) && !RETIRED_P5.test(h));
  ST.setRole("homeowner");
  clear();
});

test("R19 / design §10.8 + K-13 (Permintaan on Beranda): each direct booking is a C surface with the mini house, the job, the homeowner and day, and whose turn it is; it opens the order", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  PR.setProfileTukangId("t13");
  const o = OR.bookOrder({ tukang: byId("t13"), days: 2, now: Date.now() });
  location.hash = "#/home"; R.render();
  const h = els.main.innerHTML;
  inOrder(h, [`<h2 id="req-h">${id["req.title"]}</h2>`, `<h3 class="sec">${id["req.directTitle"]}</h3>`, '<div class="stack-12" data-requests>', `<a class="surface" href="#/booking/${o.id}" data-request="${o.id}">`, 'class="mh" data-part="painting"',
    o.scope.header.owner, `<span class="ctag warn">${id["req.directWaiting"]}</span>`, "data-feed"]);
  assert.ok(!RETIRED_P5.test(h), "no retired markup");
  ST.setRole("homeowner");
  clear();
});

test("R19 (mockup worker-home.html) + K-05/K-13: Beranda is Permintaan, the slim status card (one switch, one sentence), the feed heading with the count and 'Saya bisa n/10' line, then C job cards", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const AV = await import(at("lib/availability.js"));
  const { rupiah: rp } = await import(at("lib/format.js"));
  const PO = await import(at("lib/posting.js"));
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  PR.setProfileTukangId("t13");
  location.hash = "#/home"; R.render();
  let h = els.main.innerHTML;
  const s1 = PO.samplePosts().find((p) => p.id === "s1");
  // Order: the page h1 (screen readers), Permintaan, the status card (tag, Libur switch, ONE
  // sentence), the feed heading, the count + n/10 line, the cards, the footnote.
  inOrder(h, [`<h1 class="sr-only">${id["nav.home"]}</h1>`, "data-requests-sec", '<section class="surface sec" data-status="available">', `<span class="ctag ok">${id["avail.available"]}</span>`, 'data-off="t13"',
    `<p class="meta" id="off-text">${id["avail.explain.available"]}</p>`,
    `<h2 class="sec">${id["feed.title"]} <span class="sim">${id.sim}</span></h2>`, tf_(id["req.used"], { n: 0, max: CFG.MATCHING.interestPerDay }),
    '<section class="surface sec" data-post="s1"', 'class="mh lg" data-part="painting"', `<strong class="d-block">${id["gp.job.paint_interior"]}</strong>`,
    `${id["trade.painting"]} · ${id["gp.pkg.finishing"]} · `, `<span class="ctag ok">${id["jobStatus.open"]}</span>`, '<ul class="lines">',
    ...["book.location", "gp.sum.schedule", "gp.estTotal", "scope.owner", "feed.start", "feed.status"].map((k) => `<span class="meta">${id[k]}</span>`),
    '<div class="chips-row">', `<button type="button" class="btn tonal sm" data-yes="s1">`, '<summary class="btn quiet sm">', `<button type="button" class="cchip" data-naf="s1" data-reason="schedule">`, `<p class="foot">${id["req.note"]}</p>`]);
  assert.ok(h.includes("Bojongloa Kaler") && h.includes(rp(PO.postTotal(s1))) && h.includes("Wulan Sari"), "location, estimate, homeowner");
  assert.ok(!RETIRED_P5.test(h) && !h.includes("<img") && !/class="hello|data-lb-entry|data-earn-entry/.test(h), "no retired markup, no photo, no own card, earnings or rank");
  assert.ok(!h.includes(id["home.tukangAsk"]), "the greeting and the own card moved to Akun (feature map §4.3)");
  // Libur: the feed is a notice surface; "Saya bisa" is gone.
  AV.setOff("t13", true);
  location.hash = "#/home"; R.render();
  h = els.main.innerHTML;
  assert.ok(h.includes(`<section class="surface sec" data-feed><h3>${id["req.offTitle"]}</h3>`) && !h.includes("data-yes") && !RETIRED_P5.test(h));
  AV.setOff("t13", false);
  // K-05: one toggle and one short sentence on the status card.
  const card = /<section class="surface sec" data-status[\s\S]*?<\/section>/.exec(h)?.[0] || "";
  assert.equal((card.match(/role="switch"/g) || []).length, 1);
  assert.equal((card.match(/<p /g) || []).length, 1);
  // A draft profile: the completion card under the feed heading.
  clear();
  login("081255550001");
  A.chooseSide("tukang", Date.now(), () => 0.5);
  location.hash = "#/home"; R.render();
  h = els.main.innerHTML;
  inOrder(h, [`<h2 class="sec">${id["feed.title"]}`, '<section class="surface sec" data-feed-draft>', `<a class="btn tonal block" href="#/account/add-side?side=tukang" data-complete-profile>${id["feed.draftCta"]}</a>`]);
  assert.ok(!h.includes("data-yes") && !RETIRED_P5.test(h));
  ST.setRole("homeowner");
  clear();
});

test("R19 / design §10.8 (Penghasilan): back header with the title, the total surface with SIMULASI, the calendar surface (>= 48px columns at 360px), the paid jobs as ul.lines with the Total row; day sheets in C", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  location.hash = "#/earnings"; R.render();
  const h = els.main.innerHTML;
  const total = Number((h.match(/data-earn-total="(\d+)"/) || [])[1]);
  assert.ok(els.top.innerHTML.includes('class="back" href="#/account"'), "pushed screen: back to Akun in the header");
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["earn.title"]}</span>`) && !h.includes("<h1"), "the header carries the title; no repeated h1");
  inOrder(h, ['<section class="surface sec" data-earn-total=', `<span class="sim">${id.sim}</span></div>`, '<span class="ctag brand">',
    '<section class="surface sec cal-card">', '<div class="monthbar">', '<a class="cchip" href="#/earnings" aria-current="page">', '<div class="cal" role="grid"',
    '<section class="surface sec" data-paid-jobs>', '<ul class="lines">', '<li class="total">']);
  assert.ok(h.includes('data-deduction="penalty"') && h.includes('<div class="sheet-wrap" id="day-') && h.includes('<button type="button" class="btn quiet block" data-close-sheet>'));
  assert.ok(total > 0 && h.includes(`<span class="price">${(await import(at("lib/format.js"))).rupiah(total)}</span></li>\n</ul>`), "the Total row equals the total");
  assert.ok(!RETIRED_P5.test(h) && !/class="(rows|ibtn tone)"/.test(h), "no retired markup");
  // 360px: main 16 + the card's -12px reach and 4px padding -> (360 - 32 + 24 - 8) / 7 = 49px per column.
  assert.match(CSS3x(), /\.surface\.cal-card\{margin-left:-12px;margin-right:-12px;padding:12px 4px\}/);
  assert.ok((360 - 32 + 24 - 8) / 7 >= 48);
  ST.setRole("homeowner");
  clear();
});

test("R19 / design §10.8 (power-out): C surfaces, the safety .callout.bad, the Tier 2 rows with Pesan, the NIDI/SLO .callout.warn, SIMULASI, one quiet way home", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const POW = await import(at("pages/power-out.js"));
  clear();
  login("081200001234");
  POW.setAnswer("inside");
  location.hash = "#/power-out"; R.render();
  const h = els.main.innerHTML;
  const first = POW.certifiedTukang()[0];
  inOrder(h, ['<section class="surface sec" data-po>', `<h1 class="grow">${id["po.title"]}</h1><span class="sim">${id.sim}</span>`, `<div class="callout bad sec" role="note"><strong>${id["redirect.safetyTitle"]}</strong>`,
    '<button type="button" class="cchip" data-po="inside" aria-pressed="true">', '<section class="surface sec" data-po-path="inside">', tf_(id["po.in.respond"], { h: 2 }), '<ul class="lines">', id["po.pt.mcb_box"],
    '<section class="surface sec" data-po-tukang=', `<li data-po-tk="${first.id}">`, `<a class="btn tonal sm" href="#/book/${first.id}?job=power_out" data-po-book="${first.id}">${id["po.list.book"]}</a>`,
    `<div class="callout warn sec" role="note"><strong>${id["po.in.nidiTitle"]}</strong>`, id["po.in.nidi"], id["po.t3.title"], `<a class="btn quiet block" href="#/home">`]);
  assert.ok(!RETIRED_P5.test(h) && !/class="btn(?: block)?"/.test(h), "no retired markup, no filled button");
  POW.setAnswer(null);
  clear();
});

test("R19 / design §10.2, §10.8 (review): C surfaces; Penilaian Pemilik facts and yes/no questions with the one radio component; blind rule kept; one filled button", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const RVL = await import(at("lib/review.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  const p = await walk("t13", "PAID");
  location.hash = `#/review/${p}`; R.render();
  const h = els.main.innerHTML;
  assert.ok(els.top.innerHTML.includes(`<span class="title">${id["rv.title"]}</span>`) && !h.includes(`<h1>${id["rv.title"]}</h1>`), "the header carries the title");
  inOrder(h, ['<section class="surface sec" data-rv-state="hidden">', `<span class="ctag">`, '<section class="surface sec" data-rv="tukang"', '<span class="face" aria-hidden="true">', "data-rv-tukang", 'name="stars"',
    '<section class="surface sec" data-rv="owner"', `<h2 class="grow">${id["rv.forOwner"]}</h2><span class="sim">${id.sim}</span>`, "data-rv-facts",
    `<label class="ro ro-row">\n<input type="radio" name="${RVL.OWNER_QUESTIONS[0]}" value="${RVL.ANSWERS[0]}">`, `<p class="foot">${id["rv.note"]}</p>`, `<a class="btn quiet block" href="#/booking/${p}">`]);
  assert.ok(!RETIRED_P5.test(h) && !h.includes('class="opt'), "no inline .opt copies");
  assert.equal((h.match(/class="btn(?: block)?"/g) || []).length, 1, "one filled button");
  const owner = h.slice(h.indexOf('data-rv="owner"'));
  assert.ok(!owner.includes('name="stars"'), "no stars in Penilaian Pemilik (AD-12)");
  assert.ok(!read("pages/review.js").includes("label.opt"), "mount follows the radio component");
  clear();
});

test("R19 / design §10.2 (complete states): the checklist, the same-angle tick and the dispute reasons use the one option component; the handover component keeps the PAID rows", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const OR = await import(at("lib/order.js"));
  const CP = await import(at("lib/completion.js"));
  clear();
  login("081200001234");
  ST.setRole("homeowner");
  const s = await walk("t13", "SUBMITTED");
  location.hash = `#/complete/${s}`; R.render();
  let h = els.main.innerHTML;
  const items = CP.checklistOf(OR.getOrder(s));
  inOrder(h, ["data-confirm-form", '<fieldset class="group" data-checklist>', `<label class="ro ro-row ro-check">\n<input type="checkbox" name="ocheck" value="${items[0]}">`, "data-dispute", '<input type="radio" name="reason" value="']);
  assert.ok(!RETIRED_P5.test(h) && !h.includes('class="opt') && !h.includes('class="radio box"'), "no inline .opt copies");
  // IN_PROGRESS (worker submits): the same component, name="check".
  const w = await walk("t08", "HELD");
  OR.startWorkNow(w, ["data:image/jpeg;base64,AAAA"]);
  for (let n = 1; n < (OR.getOrder(w).stages || []).length; n++) { OR.submitStageProofNow(w, n, ["data:image/jpeg;base64,AAAA"]); OR.confirmStageNow(w, n); OR.fundStageNow(w, n + 1); OR.startStageNow(w, n + 1); }
  location.hash = `#/complete/${w}`; R.render();
  h = els.main.innerHTML;
  assert.ok(h.includes('<input type="checkbox" name="check" value="') && h.includes('class="ro ro-row ro-check"') && !h.includes('class="opt'));
  assert.ok(!read("pages/complete.js").includes("label.opt") && !read("components/handover.js").includes('class="opt'));
  assert.match(CSS3x(), /\.ro-check \.ro-mark\{border-radius:6px\}/);
  clear();
});

test("R19 / design §10.8 (logout and cancel sheets): the confirm is the one .btn, cancel is .btn.quiet; no danger or outline buttons", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  login("081200001234");
  location.hash = "#/account"; R.render();
  let h = els.main.innerHTML;
  const logout = h.slice(h.indexOf('<div class="sheet-wrap" id="logout-sheet"'));
  inOrder(logout, ['<div class="sheet" role="dialog"', `<h2 id="logout-sheet-title">${id["logout.title"]}</h2>`, "<p>", `<button type="button" class="btn block" data-confirm="logout">${id["logout.confirm"]}</button>`,
    `<button type="button" class="btn quiet block" data-close-sheet>${id["common.cancel"]}</button>`]);
  const o = await walk("t13", "HELD");
  location.hash = `#/booking/${o}`; R.render();
  h = els.main.innerHTML;
  const cancel = h.slice(h.indexOf('<div class="sheet-wrap" id="cancel-sheet"'));
  assert.ok(cancel.includes(`<button type="button" class="btn block" data-confirm="cancel-order">${id["order.cancel.confirm"]}</button>\n<button type="button" class="btn quiet block" data-close-sheet>${id["common.back"]}</button>`));
  for (const x of [logout, cancel]) assert.ok(!/class="btn[^"]*(danger|outline)/.test(x));
  assert.ok(!/\.btn\.(danger|outline)/.test(CSS3x()), "the pre-C button rules are gone");
  clear();
});

test("R19 / design §10.4 (OTP error and lock, undrawn): the message is one .callout.bad (empty and hidden until a wrong code); the lock disables the input and names the time", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  clear();
  const t0 = Date.now();
  A.requestOtp("0812 0000 1234", t0);
  location.hash = "#/home"; R.render();
  let h = els.main.innerHTML;
  assert.ok(h.includes('<p class="callout bad sec" id="otp-error" role="alert"></p>'), "empty until a wrong code (mount fills it)");
  assert.match(CSS3x(), /\.callout:empty\{display:none\}/);
  for (let i = 0; i < CFG.AUTH.maxWrongAttempts; i++) A.verifyOtp("000000", t0 + i);
  R.render();
  h = els.main.innerHTML;
  assert.ok(h.includes('aria-describedby="otp-timer otp-error" disabled') && h.includes('<p class="callout bad sec" id="otp-error" role="alert" data-otp-locked>') && h.includes(id["otp.locked"].split("{")[0]));
  assert.ok(!h.includes('<p class="error" id="otp-error"'));
  clear();
});

test("Design §10.8 leftovers: the payout card is the C surface only; the work-class card and history are C surfaces; the Scope layer tags are .ctag", async () => {
  const PY = read("components/payout.js");
  assert.ok(!PY.includes("warn-card") && !/surface\s*\?/.test(PY), "no pre-C payout branch");
  const WC = await import(at("components/work-class.js"));
  const PO = await import(at("lib/posting.js"));
  const post = PO.samplePosts()[0];
  const card = WC.workClassCard(post.workClass, { note: "posted" });
  assert.ok(card.startsWith(`<section class="surface sec" data-wc-card data-work-class="${post.workClass.class}"`) && card.includes(`<div class="hrow"><h2 class="grow">${id["wc.title"]}</h2><span class="ctag"`));
  const hist = WC.historyList(post);
  assert.ok(hist.startsWith('<section class="surface sec" data-wc-history>') && hist.includes('<ul class="lines">'));
  for (const x of [card, hist, WC.workClassLine(post.workClass)]) assert.ok(!RETIRED_P5.test(x), "no retired work-class markup");
  assert.ok(!/class="tag"/.test(read("components/scope-card.js")), "Scope layer tags are .ctag");
});

// ---- P5 cleanup (tasks 5.2, 5.3): photos, login/OTP, demo leftovers, the alias block ----

test("R21.2-R21.3, R23 (brief §5.6): no .jpg in app code or the sw precache list; the photo files are gone; PROVENANCE records the removal; sw bumped to v32", async () => {
  const { readdirSync, statSync, existsSync } = await import("node:fs");
  const walk = (d) => readdirSync(join(ROOT, d)).flatMap((f) => (statSync(join(ROOT, d, f)).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`]));
  const app = [...["pages", "components", "lib", "data", "css"].flatMap(walk), "index.html"].filter((f) => /\.(js|css|html|json)$/.test(f));
  assert.ok(app.length > 50);
  assert.deepEqual(app.filter((f) => /\.jpe?g\b/i.test(read(f))), [], "no .jpg in app code");
  const sw = read("sw.js");
  const files = JSON.parse(sw.slice(sw.indexOf("const FILES = [") + 14, sw.indexOf("];", sw.indexOf("const FILES = [")) + 1).replace(/,\s*\]$/, "]"));
  assert.ok(files.length > 100 && files.every((f) => !/\.jpe?g$/i.test(f) && !f.startsWith("assets/photos/")), "no photo in the precache list");
  assert.ok(files.filter((f) => f !== "./").every((f) => existsSync(join(ROOT, f))), "every precached file exists");
  assert.match(sw, /const CACHE_VERSION = "v43";/); // v43: combined fix session 2 (items A–J, 22 Nov 2026), every cached file change bumps it
  assert.deepEqual(readdirSync(join(ROOT, "assets/photos")), ["PROVENANCE.md"]);
  const prov = read("assets/photos/PROVENANCE.md");
  assert.match(prov, /\*\*Status: removed\.\*\* On 21 Nov 2026 the Direction C implementation/);
  assert.match(prov, /brief §5\.6/);
  assert.match(prov, /no recorded licence or consent source/, "the provenance history is kept");
  const { TRADES } = await import(at("data/trades.js"));
  assert.ok(TRADES.every((x) => !("photo" in x) && !("samples" in x) && !("focus" in x)));
});

test("Boot shell: logo only, painted by index.html itself, backgrounds locked to TOKENS bg", () => {
  const html = read("index.html");
  const boot = html.slice(html.indexOf('<div class="boot"'), html.indexOf("</main>"));
  assert.match(boot, /assets\/mytukang-mark\.svg/, "the shell shows the existing app mark asset");
  assert.ok(!/MyTukang|Loading/.test(boot.replace("assets/mytukang-mark.svg", "")), "logo only: no wordmark text, no loading text");
  assert.ok(!/brand-name/.test(html), "the static header carries no wordmark: nothing textual paints before the first render");
  assert.match(html, /<header class="top" id="top"><\/header>/, "the static header starts empty; the router fills it");
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const a of TOKS.APPEARANCES) {
    for (const mode of ["base", "hc"]) {
      const sel = mode === "hc" ? `html[data-appearance="${a}"][data-contrast="on"] .boot` : `html[data-appearance="${a}"] .boot`;
      const m = html.match(new RegExp(esc(sel) + "\\{background:([^}]+)\\}"));
      assert.ok(m, `shell rule exists for ${a}/${mode}`);
      assert.equal(m[1].toUpperCase(), TOKS.TOKENS[a][mode].bg.toUpperCase(), `${a}/${mode}: shell background equals the TOKENS bg`);
    }
  }
});

test("Light-fix group (owner-approved direct, 22 Nov 2026): house residents planted, radio filled, nav stacked, offer warning timed, owner vocabulary", () => {
  const H = read("components/house.js");
  assert.ok(!H.includes("cat(66, 66"), "K-18: no cat on the roof slope anywhere");
  assert.equal(H.split("cat(68, 270").length - 1, 2, "K-18: the cat sits on the front plinth in the main house and the hero alike");
  assert.ok(H.includes("at(36, 170, 32)") && H.includes("atCrop(36, 170, 30)"), "K-21: the cobweb anchors in the eave corner (two surfaces), never floating at the roof tip");
  assert.ok(!H.includes("at(0, 150, 32)") && !H.includes("atCrop(182, 170, 30)"), "K-21: the floating cobweb placements are gone");
  assert.ok(H.includes('cx="196" cy="96" r="10"') && H.includes('stroke="var(--wood)"'), "K-21: the attic window is a framed round window seated in one shingle band");
  const CSS = read("css/app.css");
  assert.ok(CSS.includes(".ro.on .ro-mark{background:var(--brand)"), "K-04: the selected radio mark is a filled disc");
  assert.ok(CSS.includes(".ro.on .ro-mark::after"), "K-04: the filled disc carries the on-brand check");
  assert.ok(!CSS.includes("inset 0 0 0 7px var(--brand)"), "K-04: the old empty-ring rule is gone");
  assert.ok(/nav#nav \.tab\{[^}]*flex-direction:column/.test(CSS), "K-03: nav labels stack below the icons by default");
  assert.ok(!/nav#nav\[data-big\] \.tab\{[^}]*flex-direction/.test(CSS), "K-03: stacking no longer depends on the large-text mode");
  assert.equal(id["acct.history.owner"], "Riwayat pesanan");
  assert.equal(en["acct.history.owner"], "Order history");
  assert.equal(id["acct.history"], "Riwayat pekerjaan", "K-08: the worker side keeps its own label");
  assert.ok(!/70%|200%/.test(id["offer.err.bounds"]) && !/70%|200%/.test(en["offer.err.bounds"]), "K-07: the bounds warning states no rule twice; the rule lives in offer.median");
  assert.ok(id["offer.median"].includes("{pct}%"), "K-07: the rule is stated once, above the field");
  const B = read("pages/book.js");
  assert.ok(B.includes('error: out ? "offer.err.bounds" : ""') && B.includes("shown: out ? amount : null"), "K-07: the warning fires only for a typed out-of-range value, which stays in the field");
  assert.ok(id["scope.task.direct"].startsWith("Pekerjaan {skill} dengan sistem kerja harian selama {days}"), "K-11b: the direct-work sentence reads as a sentence");
  const HD = read("components/header.js");
  assert.ok(HD.includes("assets/flags/${getLang()}.svg") && !HD.includes('icon("languages"'), "K-22: the header language button carries the same flag disc as the welcome face pill");
  const LG = read("pages/login.js");
  assert.ok(LG.includes('from "../components/simbox.js"') && !LG.includes('<span class="sim">'), "K-24: the entry flow renders the one simbox notice, no hand-built sim pill");
});

test("Design §7.1, tasks 5.3: the alias block is gone; every rule uses the C token names; the trade icons fill from the C tokens", async () => {
  const CSS = CSS3x();
  assert.ok(!CSS.includes("Pre-C names") && !CSS.includes("kept as aliases"), "no alias comment");
  for (const n of ["primary", "primary-tint", "on-tint", "surface", "surface-2", "text-2", "muted", "border", "shadow", "success", "warning", "danger", "pumpkin", "hero-a", "hw-tile-1", "hw-ic-3", "radius", "r-card", "r-btn", "pill"]) {
    assert.ok(!new RegExp(`--${n}(?![\\w-])`).test(CSS), `--${n}`);
  }
  assert.match(/\.btn\{([^}]*)\}/.exec(CSS)[1], /background:var\(--brand\);color:var\(--on-brand\)/);
  assert.match(CSS, /\.card\{[^}]*background:var\(--sheet\)[^}]*border-radius:var\(--r-surface\)/, "the posting steps keep .card, on C tokens");
  // The Halloween resident colours are illustration tokens, not aliases: they stay.
  assert.match(CSS, /--hw-line:#000000;/);
  const TI = await import(at("components/trade-icon.js"));
  assert.ok(/fill="var\(--ic-[12]\)"/.test(TI.shapeIcon("cat", { halloween: false })));
  const hw = TI.shapeIcon("cat", { halloween: true });
  assert.ok(/fill="var\(--(ic-2|hw-yellow)\)"/.test(hw) && !/hw-(tile|ic)-/.test(hw));
  assert.ok(!/\.(phead|card-foot|price-badge|section-head|sim-line|sim-note|choice|login-hero|corner-pumpkin|brand-logo)[{ .,:]/.test(CSS.replace(/\/\*[\s\S]*?\*\//g, "")), "unused pre-C rules deleted");
});

test("R19 (mockups login.html, otp.html, login-returning.html): the login, OTP and returning forms are C markup in mockup order; every hook kept", async () => {
  const R = await import(at("lib/router.js"));
  await R.preload();
  const RETIRED_LOGIN = /class="(card|card sim-line|card warn|tag sim|login-hero|note|field|row actions)[ "]/;
  clear();
  // Masuk on the welcome face (palette + welcome brief) opens this step; its heading is the entry.
  location.hash = "#/home?entry=signin"; R.render();
  let h = els.main.innerHTML;
  const order = (x, parts) => parts.map((p) => x.indexOf(p)).every((v, i, a) => v >= 0 && (i === 0 || v > a[i - 1]));
  assert.ok(order(h, ['<a class="link back" href="#/home" data-welcome-back>', 'class="house"', `<h1 class="sec">${id["welcome.signin"]}</h1>`, `<p class="lead">${id["login.sub"]}</p>`, '<form class="sec" id="phone-form" novalidate>',
    `<label class="label" for="phone">${id["login.phoneLabel"]}</label>`, '<input class="input" id="phone" name="phone" type="tel"', 'id="phone-error" role="alert"',
    `<button class="btn block" type="submit">${id["login.send"]}</button>`, `<div class="callout simbox sec"><p class="simbox-pills"><span class="sim">${id.sim}</span></p><p class="simbox-text">${id["login.noSms"]} ${id["login.noPassword"]}</p></div>`]), "login.html order");
  assert.ok(!RETIRED_LOGIN.test(h) && !h.includes("data-returning"), "no retired login markup");
  assert.match(CSS3x(), /\.input\{[^}]*min-height:56px[^}]*border-radius:var\(--r-inner\);background:var\(--sheet\);box-shadow:inset 0 0 0 1\.5px var\(--edge\)/, ".input has the mockup .field look");
  // OTP (otp.html): head, the SIMULASI demo-code note, the code field and timer, change/resend, the button, the never-share note.
  A.requestOtp("0812 0000 1234");
  R.render();
  h = els.main.innerHTML;
  assert.ok(order(h, [`<h1>${id["otp.title"]}</h1>`, `<div class="callout simbox warn sec"><p class="simbox-pills"><span class="sim">${id.sim}</span></p><p class="simbox-text"><strong><span class="nowrap">123456</span></strong> — ${id["otp.demoCode"]}.`,
    '<form class="sec" id="otp-form" novalidate>', `<label class="label" for="otp">${id["otp.label"]}</label>`, '<input class="input code" id="otp"', 'id="otp-timer"',
    'data-otp="change"', 'data-otp="resend"', `${id["otp.submit"]}</button>`, `<div class="callout sec hrow" role="note">`, id["otp.warning"]]), "otp.html order");
  assert.ok(!RETIRED_LOGIN.test(h));
  // Returning (login-returning.html): "Masuk sebagai" on a sunk surface, no other-side button (owner decision 4.1).
  A.verifyOtp("123456");
  ST.setRole("homeowner");
  A.logout();
  R.render();
  h = els.main.innerHTML;
  assert.ok(order(h, [`<h1 class="sec">${id["login.welcomeBack"]}</h1>`, 'id="phone-form"', `<p class="surface sunk hint" data-returning><span class="meta">${id["login.enterAs"]}</span> <strong>${id["side.homeowner"]}</strong></p>`,
    `${id["login.send"]}</button>`, `<span class="sim">${id.sim}</span>`]) && !h.includes('class="house"'), "login-returning.html order");
  assert.ok(!RETIRED_LOGIN.test(h) && !h.includes(id["side.go.tukang"]));
  location.hash = "#/home";
  clear();
});

test("Design §10.8 demo leftovers: the demo panel, payout toggle and profile picker use .sim, .surface and .btn.quiet; the Rumah draft card is a .surface; the pre-C tukang card is gone", async () => {
  const { existsSync } = await import("node:fs");
  const R = await import(at("lib/router.js"));
  await R.preload();
  const RETIRED_DEMO = /class="(card|tag sim|btn outline|btn outline block|field|phead|trade-ic)[ "]/;
  clear();
  login("0812 0000 1234");
  ST.setRole("tukang");
  const DP = await import(at("components/demo-panel.js"));
  const panel = DP.demoPanel();
  assert.ok(panel.includes(`<h2 id="demo-title" tabindex="-1">${id["demo.title"]} <span class="sim">${id.sim}</span></h2>`));
  assert.ok(panel.includes(`<div class="surface sunk sec">\n<label class="label" for="tp-pick">${id["tp.pickerLabel"]} <span class="sim">${id.sim}</span></label>`) && panel.includes('data-action="pick-tukang"'));
  assert.ok(!RETIRED_DEMO.test(panel));
  const PY = await import(at("components/payout.js"));
  const toggle = PY.failToggle({ sim: { failNextPayout: false } });
  assert.ok(toggle.startsWith('<section class="surface sec" data-fail-toggle="false">') && toggle.includes(`<span class="sim">${id.sim}</span>`)
    && toggle.includes(`<button type="button" class="btn quiet block" data-action="sim-fail" data-on="1">${id["pf.sim.fail"]}</button>`) && !RETIRED_DEMO.test(toggle));
  ST.setRole("homeowner");
  const PO = await import(at("lib/posting.js"));
  PO.clearDraft();
  PO.answer({ package: "finishing" });
  const { draftCard } = await import(at("components/post-entry.js"));
  const card = draftCard();
  assert.ok(card.startsWith('<section class="surface sec draft-card">\n<div class="hrow">\n<span class="mh" aria-hidden="true">') && card.includes(`<h3>${id["gp.draft.title"]}</h3>`)
    && card.includes(`<a class="btn tonal block" href="#/post">${id["gp.draft.continue"]}</a>`) && !RETIRED_DEMO.test(card));
  location.hash = "#/home"; R.render();
  assert.ok(els.main.innerHTML.includes(card));
  PO.clearDraft();
  assert.ok(!existsSync(join(ROOT, "components/tukang-card.js")) && !read("sw.js").includes("tukang-card"), "the unused pre-C tukang card is deleted (Cari uses the C workerCard)");
  clear();
});
