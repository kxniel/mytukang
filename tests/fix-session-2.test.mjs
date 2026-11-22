// Combined fix session 2 (22 Nov 2026, items A–J): the new pure functions and the
// rules they keep. Screens are covered in direction-c, gates, design-audit and smoke.
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
import assert from "node:assert/strict";

const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));
const A0 = await import(at("lib/auth.js"));
const AC = await import(at("lib/account.js"));
const A = { ...A0, ...AC };
const ST = await import(at("lib/store.js"));
const SD = await import(at("lib/sides.js"));
const OR = await import(at("lib/order.js"));
const LB = await import(at("lib/leaderboard.js"));
const NT = await import(at("lib/notify.js"));
const SUM = await import(at("components/summary-card.js"));
const I = await import(at("lib/i18n.js"));
const { byId } = await import(at("data/tukang.js"));
await I.ensureLang("id");
I.setLang("id");
const clear = () => { for (const k of Object.keys(store)) delete store[k]; };
const login = (phone) => { A.requestOtp(phone); return A.verifyOtp("123456"); };
// Small deterministic generator (no dependency).
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

test("A (K-01): the own number is masked as +62 812-••••-1234 and never shown whole", () => {
  assert.equal(A.maskedPhone("+6281200001234"), "+62 812-••••-1234");
  for (let i = 0; i < 200; i++) {
    const n = "8" + String(int(1, 9)) + Array.from({ length: int(7, 10) }, () => int(0, 9)).join("");
    const m = A.maskedPhone("+62" + n);
    assert.equal(m, `+62 ${n.slice(0, 3)}-••••-${n.slice(-4)}`);
    assert.equal(m.replace(/\D/g, "").length, 2 + 3 + 4, "only the country code, the first three and the last four digits are shown");
  }
});

test("A (K-01): change number = new number + demo OTP; one phone one account; the account id stays", () => {
  clear();
  login("081200001234");
  assert.equal(A.requestPhoneChange("081200001234").error, "same");
  assert.equal(A.requestPhoneChange("12").error, "phone");
  store["mytukang:accounts"] = JSON.stringify({ ...JSON.parse(store["mytukang:accounts"]), "+6281277776666": { phone: "+6281277776666", sides: {} } });
  assert.equal(A.requestPhoneChange("081277776666").error, "taken", "one phone number = one account (§3.16)");
  assert.ok(A.requestPhoneChange("0812 5555 4444").ok);
  assert.equal(A.verifyPhoneChange("12").error, "format");
  const w = A.verifyPhoneChange("000000");
  assert.equal(w.error, "wrong");
  assert.ok(w.attemptsLeft > 0);
  // The lock of the login OTP applies too.
  for (let i = 0; i < 10; i++) A.verifyPhoneChange("000000");
  assert.equal(A.verifyPhoneChange("123456").error, "locked");
  A.cancelPhoneChange();
  const later = Date.now() + 6 * 60000;
  assert.ok(A.requestPhoneChange("0812 5555 4444", later).ok);
  assert.ok(A.verifyPhoneChange("123456", later).ok);
  assert.equal(A.getSession(later).phone, "+6281255554444");
  assert.equal(A.accountIdNow(later), "+6281200001234", "orders, pair cap and sanctions still see one person");
  assert.equal(OR.ownerIdNow(later), "+6281200001234");
  clear();
});

test("A (K-17): NIK status of the worker side; delete account keeps sanctions and blocklists the NIK hash", () => {
  assert.equal(SD.nikStatus(null), "none");
  assert.equal(SD.nikStatus({ sides: { tukang: { active: false } } }), "none");
  assert.equal(SD.nikStatus({ sides: { tukang: { active: true, status: "draft" } } }), "pending");
  assert.equal(SD.nikStatus({ sides: { tukang: { active: true, status: "complete", nikHash: "ab" } } }), "verified");
  assert.equal(SD.nikStatus({ sides: { tukang: { active: true, status: "complete" } } }, { verification: { status: "verified" } }), "verified");
  clear();
  login("081200001234");
  const accounts = JSON.parse(store["mytukang:accounts"]);
  accounts["+6281200001234"].sides.tukang.nikHash = "hash-1";
  store["mytukang:accounts"] = JSON.stringify(accounts);
  store["mytukang:sanctions"] = JSON.stringify([{ id: "x", identity: "+6281200001234" }]);
  store["mytukang:homeowner:bookings"] = "[]";
  store["mytukang:lang"] = JSON.stringify("id");
  assert.ok(A.deleteAccount());
  assert.equal(A.getSession(), null);
  assert.ok(!JSON.parse(store["mytukang:accounts"])["+6281200001234"]);
  assert.deepEqual(JSON.parse(store["mytukang:nikBlocklist"]), ["hash-1"]);
  assert.equal(JSON.parse(store["mytukang:sanctions"]).length, 1, "strikes stay with the identity");
  assert.ok(!("mytukang:homeowner:bookings" in store) && "mytukang:lang" in store);
  clear();
});

test("H (K-15): restart demo data keeps the session; delete data on this phone removes everything", () => {
  clear();
  login("081200001234");
  store["mytukang:homeowner:bookings"] = "[1]";
  store["mytukang:sanctions"] = "[1]";
  store["mytukang:appearance"] = JSON.stringify("biru");
  assert.ok(A.restartDemo());
  assert.ok(A.getSession() && A.getAccount().sides.tukang.active, "the demo number starts again with both sides");
  assert.ok(!("mytukang:homeowner:bookings" in store) && !("mytukang:sanctions" in store) && "mytukang:appearance" in store);
  A.deleteDeviceData();
  assert.deepEqual(Object.keys(store).filter((k) => k.startsWith("mytukang:")), []);
  clear();
});

test("H (K-15): notification settings: orders and money always on; reviews and the Chat count switchable", () => {
  clear();
  assert.deepEqual(NT.getNotifyPrefs(), { reviewNotice: true, chat: true });
  assert.equal(NT.categoryOf("nt.reviewIn"), "reviewNotice");
  assert.equal(NT.categoryOf("nt.payoutFailed"), "orders");
  assert.ok(!NT.setNotifyPref("orders", false), "orders cannot be turned off");
  NT.notify("owner", "nt.reviewIn", "o1");
  NT.notify("owner", "nt.submitted", "o1");
  assert.equal(NT.unreadFor("owner").length, 2);
  NT.setNotifyPref("reviewNotice", false);
  assert.deepEqual(NT.unreadFor("owner").map((n) => n.key), ["nt.submitted"]);
  NT.setNotifyPref("chat", false);
  assert.equal(NT.notifyOn("chat"), false);
  assert.equal(NT.notifyOn("orders"), true);
  clear();
});

test("D (K-10): the per-person split of a typed team wage sums to it and keeps the deal's ratio (property)", () => {
  const deal = { days: 2, persons: [{ id: "tk1", role: "tukang", wage: 300000 }, { id: "kn1", role: "kenek", wage: 210000 }] };
  assert.equal(OR.teamSplit(deal, ""), null);
  assert.equal(OR.teamSplit(deal, "-5"), null);
  for (let i = 0; i < 300; i++) {
    const w = int(1000, 9000000);
    const parts = OR.teamSplit(deal, String(w));
    assert.equal(parts.reduce((s, p) => s + p.wage, 0), w, "the typed number is the TEAM wage");
    const ratio = parts[1].wage / parts[0].wage;
    assert.ok(Math.abs(ratio - 0.7) < 0.01 || w < 10000, `helper share kept (${ratio})`);
  }
  // A one-tukang direct booking: the whole wage is the tukang's.
  const one = OR.createOrder({ tukang: byId("t13"), now: Date.UTC(2026, 10, 22, 3), days: 2 }).deal;
  assert.deepEqual(OR.teamSplit(one, 400000).map((p) => [p.role, p.wage]), [["tukang", 400000]]);
});

test("G (K-14): the E-22 progress share is 0..1, 1 exactly at the gate, and never moves the gate", () => {
  assert.equal(LB.gateShare(null), 0);
  for (let i = 0; i < 300; i++) {
    const g = { jobs: int(0, 9), owners: int(0, 6), needJobs: 5, needOwners: 3 };
    const s = LB.gateShare(g);
    assert.ok(s >= 0 && s <= 1);
    assert.equal(s === 1, g.jobs >= 5 && g.owners >= 3);
  }
  assert.equal(LB.gateShare({ jobs: 4, owners: 2, needJobs: 5, needOwners: 3 }), (4 / 5 + 2 / 3) / 2);
});

test("E (K-11): with the Scope layer on screen every term is explained in ONE glossary at the end of it", () => {
  const html = '<h1>x</h1><section><p>deposit dan strike</p></section><details class="layer" data-layer="scope"><summary>s</summary><div class="layer-body"><p>AHSP retensi</p></div>\n</details><ol class="thread"><li>Scope ini</li></ol>';
  const out = SUM.explainLayers(html);
  const gl = out.indexOf("data-gloss");
  assert.ok(gl > out.indexOf("AHSP retensi") && gl < out.indexOf("</details>"), "inside the scope layer, after its body");
  assert.ok(out.indexOf('data-plain') > gl && out.lastIndexOf('data-plain') < out.indexOf("</details>"), "no box outside it");
  for (const k of ["deposit", "strike", "ahsp", "retention", "scope"]) assert.equal(out.split(`data-plain="${k}"`).length - 1, 1, k);
  assert.ok(!out.slice(out.indexOf("</details>")).includes("data-plain"), "nothing stacks through the chat");
  assert.ok(id["plain.title"] && en["plain.title"]);
});

test("Every new string exists in id and en (full bilingual UI)", () => {
  const keys = Object.keys(id).filter((k) => /^(sec\.|int\.|gate\.wait|settings\.notify|settings\.demo|lb\.(search|pick|plate|yourCity|need|emptySeat|howTitle|cityIs|skillIs|filter|prog|yourBoard|rowAria|top3|outOf|noMatch|otherGroup)|offer\.split|offer\.role|req\.(emptyBoth|directTitle)|plain\.title)/.test(k));
  assert.ok(keys.length > 60, String(keys.length));
  for (const k of keys) assert.ok(en[k] && en[k] !== "" && id[k] !== "", k);
  // English mode carries no Indonesian of these strings (whole-string check).
  for (const k of keys) if (!/^(lb\.plate|offer\.role\.tukang|sec\.nikStatus)$/.test(k)) assert.notEqual(en[k], id[k], k);
});
void els;
