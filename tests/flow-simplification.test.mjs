// Flow simplification, P11 (spec .kiro/specs/flow-simplification/): one
// decision per booking / chat screen, the 3-line Scope summary, the surface
// glossary, role isolation on the new screens, and on-demand loading.
// Run: node --test
import { store, els, at } from "./stub-dom.mjs";
import test from "node:test";
const ESC = await import(new URL("../pages/escrow.js", import.meta.url).href);
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const R = await import(at("lib/router.js"));
// Pages and dictionaries load on demand (spec flow-simplification R6); load them all once.
await R.preload();
const ST = await import(at("lib/store.js"));
const A = await import(at("lib/auth.js"));
const I = await import(at("lib/i18n.js"));
const OR = await import(at("lib/order.js"));
const SC = await import(at("lib/scope.js"));
const CH = await import(at("lib/chat.js"));
const PO = await import(at("lib/posting.js"));
const BK = await import(at("pages/booking.js"));
const SUM = await import(at("components/summary-card.js"));
const { TUKANG } = await import(at("data/tukang.js"));
const { default: id } = await import(at("lib/i18n/id.js"));
const { default: en } = await import(at("lib/i18n/en.js"));

const page = (hash) => { location.hash = hash; R.render(); return els.main.innerHTML; };
const count = (s, sub) => s.split(sub).length - 1;
// Filled (primary) buttons that are enabled: the decision of the screen. A
// confirmation sheet is its own hidden dialog with its own one decision (Direction
// C: its confirm is .btn, components/sheet.js), so it is left out, as in Gate 13.
const noSheets = (h) => h.replace(/<div class="sheet-wrap"[\s\S]*?<\/button>\n<\/div>\n<\/div>/g, "");
const primaries = (h) => [...noSheets(h).matchAll(/<(?:button|a)\b[^>]*class="btn(?: block)?"(?![^>]*\sdisabled(?=[\s>]))[^>]*>/g)].length;
const right = (o) => Object.fromEntries(SC.quizFor(o.scope).map((q) => [q.id, q.correct]));
let tick = 0;
const newOrder = (k = 2) => OR.bookOrder({ tukang: TUKANG[k], now: Date.now() + 1000 + ++tick }).id;
const reset = () => {
  for (const k of Object.keys(store)) if (/^mytukang:(homeowner:|tukang:)/.test(k)) delete store[k];
  ST.setRole("homeowner");
  I.setLang("id");
};
A.requestOtp("0812 0000 1234");
A.verifyOtp("123456");
R.start();

test("R1.3: decisionOf follows the order state (owner > tukang > deposit > change > work; ended)", () => {
  reset();
  const oid = newOrder();
  assert.equal(BK.decisionOf(OR.getOrder(oid)), "owner");
  OR.approveOwnerNow(oid, right(OR.getOrder(oid)));
  assert.equal(BK.decisionOf(OR.getOrder(oid)), "tukang");
  OR.approveTukangNow(oid);
  assert.equal(OR.getOrder(oid).escrow.state, "MENUNGGU_DEPOSIT");
  assert.equal(BK.decisionOf(OR.getOrder(oid)), "deposit");
  OR.payDepositNow(oid);
  assert.equal(BK.decisionOf(OR.getOrder(oid)), "work");
  const o = OR.getOrder(oid);
  assert.equal(BK.decisionOf({ ...o, changeOrders: [{ id: "c1", status: "proposed", by: "tukang" }] }), "change");
  assert.equal(BK.decisionOf({ ...o, changeOrders: [{ id: "c1", status: "approved", by: "tukang" }] }), "change");
  assert.equal(BK.decisionOf({ ...o, changeOrders: [{ id: "c1", status: "funded", by: "tukang" }] }), "work");
  OR.cancelOrderNow(oid);
  assert.equal(BK.decisionOf(OR.getOrder(oid)), "ended");
  reset();
});

test("R1.1: at most one enabled primary button on every booking and chat screen (id + en, each state)", () => {
  reset();
  const draft = newOrder();
  const tukangTurn = newOrder(3);
  OR.approveOwnerNow(tukangTurn, right(OR.getOrder(tukangTurn)));
  const dep = newOrder(4);
  OR.approveOwnerNow(dep, right(OR.getOrder(dep)));
  OR.approveTukangNow(dep);
  const held = newOrder(5);
  OR.approveOwnerNow(held, right(OR.getOrder(held)));
  OR.approveTukangNow(held);
  OR.payDepositNow(held);
  const bad = [];
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const screens = ["#/book/t03", "#/book/t03?step=offer", "#/chat", ...[draft, tukangTurn, dep, held].flatMap((o) => [`#/booking/${o}`, `#/escrow/${o}`, `#/chat/${o}`])];
    for (const h of screens) {
      const n = primaries(page(h));
      if (n > 1) bad.push(`${lang} ${h}: ${n} primary buttons`);
    }
    // Where a button is the decision, it is there.
    // The tukang's approval is the tukang's decision: the homeowner waits, and the SIMULASI approval
    // lives in the demo panel only (spec direction-c-implementation R18, owner decision 4.3).
    if (primaries(page(`#/booking/${tukangTurn}`)) !== 0) bad.push(`${lang}: the owner sees a button at the tukang step`);
    if (page(`#/booking/${tukangTurn}`).includes("approve-tukang") || !ESC.orderDemo(tukangTurn).html.includes('data-demo="approve-tukang"')) bad.push(`${lang}: the SIMULASI approval is not in the demo panel only`);
    if (primaries(page(`#/escrow/${dep}`)) !== 1) bad.push(`${lang}: deposit screen has no decision button`);
    if (!page("#/book/t03").includes('data-action="confirm-booking"')) bad.push(`${lang}: booking confirmation lost "Ya, pesan"`);
  }
  assert.deepEqual(bad, []);
  reset();
});

test("R1.2: Tawar harga is its own screen with one decision; the confirmation only links to it", () => {
  reset();
  const book = page("#/book/t03?date=2026-12-01");
  assert.ok(!book.includes("data-offer-form"), "no offer form on the confirmation");
  assert.ok(book.includes('href="#/book/t03?date=2026-12-01&amp;step=offer"') && book.includes("data-offer-link"));
  const offer = page("#/book/t03?date=2026-12-01&step=offer");
  assert.ok(offer.includes("data-offer-form") && offer.includes('id="offer-amount"') && primaries(offer) === 1);
  assert.ok(els.top.innerHTML.includes('class="back" href="#/book/t03?date=2026-12-01"'), "back to the same booking (header back button)");
  assert.ok(!offer.includes("data-scope="), "only the offer on this screen");
});

test("R1.4: the homeowner's approval asks one question per view, then the approve button", () => {
  reset();
  const o = OR.getOrder(newOrder());
  const qs = SC.quizFor(o.scope);
  let step = BK.quizStep(o, { answers: {} });
  assert.equal(step.i, 0);
  const h = page(`#/booking/${o.id}`);
  assert.equal(count(h, 'class="group quiz-q"'), 1);
  assert.ok(h.includes('data-quiz-at="1"') && h.includes(id["gate.q.price"]) && !h.includes(id["gate.q.extra"]));
  const answers = {};
  qs.forEach((q, i) => {
    step = BK.quizStep(o, { answers });
    assert.equal(step.i, i, `question ${i + 1} comes next`);
    answers[q.id] = q.correct;
  });
  assert.ok(BK.quizStep(o, { answers }).done);
  reset();
});

test("R1.3 + R1.5: the order and money screens keep everything else one tap deeper", () => {
  reset();
  const oid = newOrder();
  OR.approveOwnerNow(oid, right(OR.getOrder(oid)));
  OR.approveTukangNow(oid);
  OR.payDepositNow(oid);
  const h = page(`#/booking/${oid}`);
  const more = h.indexOf('data-layer="order-more"');
  assert.ok(more > 0, "Pilihan lain layer");
  // Direction C (design §5): the money rows sit in the closed "Rincian uang" layer, before "Pilihan lain".
  const money = h.indexOf('<details class="layer" data-layer="money">');
  assert.ok(money > 0 && h.indexOf("data-money") > money && h.indexOf("data-money") < more, "Rincian uang, closed");
  assert.ok(h.indexOf("data-co-form") > more && h.indexOf('data-open-sheet="cancel-sheet"') > more);
  const m = page(`#/escrow/${oid}`);
  const layerAt = m.indexOf('<details class="layer" open data-layer="money">');
  assert.ok(layerAt > 0 && m.indexOf("data-states") > layerAt, "the money screen opens Rincian uang with the state list");
  // Rincian uang = money rows and the state list only; the ledger, keys and audit log are demo panel
  // engineering fields (spec direction-c-implementation R18.6).
  assert.ok(!m.includes("es-ledger") && !m.includes("es-log") && !m.includes('class="mono"'));
  const d = ESC.orderDemo(oid).html;
  assert.ok(d.includes("es-ledger") && d.includes("es-log") && d.includes('class="mono"'));
  assert.ok(m.indexOf(id["escrow.notReal"]) < layerAt, "SIMULASI stays visible");
  reset();
});

test("R2: the Scope summary is 3 plain lines (what, cost, finish) with the full detail one tap away (book, order, chat)", () => {
  reset();
  const oid = newOrder();
  for (const lang of ["id", "en"]) {
    I.setLang(lang);
    const D = lang === "id" ? id : en;
    for (const h of ["#/book/t03", `#/booking/${oid}`, `#/chat/${oid}`]) {
      const html = page(h);
      const scope = html.slice(html.indexOf("data-scope="));
      const lines = scope.slice(0, scope.indexOf("</dl>"));
      assert.equal(count(lines, "<dt>"), 3, `${lang} ${h}`);
      assert.ok([D["sum.what"], D["sum.total"], D["sum.finish"]].every((k) => lines.includes(`<dt>${k}</dt>`)), `${lang} ${h}`);
      assert.ok(/<details class="layer" data-layer="scope">/.test(scope) && count(scope, 'class="scope-part"') >= 12, `${lang} ${h}: 11 parts + header in the layer`);
    }
  }
  reset();
});

test("R3.1: the 7 ratified and 4 canonical glossary texts are exact; the glossary holds the 14 canonical pairs in id and en", () => {
  const ratified = {
    payout: "upah yang dibayarkan ke tukang setelah pekerjaan selesai",
    strike: "peringatan tercatat karena melanggar aturan",
    changeOrder: "perubahan pekerjaan yang dihitung ulang dan disetujui dua pihak dulu",
    firstJob: "pekerjaan pertama pemilik baru, tanpa biaya aplikasi",
    ownerAssessment: "penilaian untuk pemilik berdasarkan kejadian nyata, bukan bintang",
    emergencyFund: "dana cadangan untuk kejadian tak terduga selama pekerjaan",
    rateLight: "penanda warna kewajaran harga: hijau wajar, kuning murah, merah terlalu murah dan ditolak",
  };
  const terms = { payout: "payout", strike: "strike", changeOrder: "change order", firstJob: "Job Perdana", ownerAssessment: "Penilaian Pemilik", emergencyFund: "Dana Darurat", rateLight: "lampu tarif" };
  for (const [k, text] of Object.entries(ratified)) {
    assert.equal(id["plain." + k], `${terms[k]} = ${text}`);
    assert.ok(en["plain." + k] && !/[ÀÉ]|upah|peringatan|pekerjaan/.test(en["plain." + k]), `en plain.${k}`);
    assert.ok(SUM.SURFACE_TERMS[k].test(id["plain." + k]) && SUM.SURFACE_TERMS[k].test(en["plain." + k]), `pattern ${k} matches its own term`);
  }
  // The four canonical pairs of the project skill (follow-up to R3), exact in id.
  const canonical = {
    deposit: "deposit/DP = uang muka",
    scope: "Lingkup Pekerjaan = daftar kerja yang disepakati",
    borongan: "borongan = harga tetap untuk seluruh pekerjaan, bukan harian",
    retention: "retensi = uang yang ditahan sebentar setelah kerja selesai, sebagai jaminan",
  };
  for (const [k, text] of Object.entries(canonical)) {
    assert.equal(id["plain." + k], text);
    assert.ok(en["plain." + k] && !/uang|daftar|harga|ditahan/.test(en["plain." + k]), `en plain.${k}`);
    assert.ok(SUM.SURFACE_TERMS[k].test(id["plain." + k]) && SUM.SURFACE_TERMS[k].test(en["plain." + k]), `pattern ${k} matches its own term`);
  }
  // 14 canonical pairs (AHSP, OH, escrow + 4 canonical + 7 ratified) + coefficient and Bayesian kept as extras.
  const fourteen = ["ahsp", "oh", "escrow", ...Object.keys(canonical), ...Object.keys(ratified)];
  assert.equal(new Set(fourteen).size, 14);
  for (const k of fourteen) assert.ok(k in SUM.TERMS, k);
  assert.deepEqual(Object.keys(SUM.TERMS).filter((k) => !fourteen.includes(k)).sort(), ["bayesian", "coefficient"]);
  for (const k of Object.keys(SUM.TERMS)) assert.ok(id["plain." + k] && en["plain." + k], k);
  // R3.4: the UI uses the ratified words.
  assert.equal(id["ahsp.band.title"], "Lampu tarif");
  assert.equal(en["ahsp.band.title"], "Rate light");
  assert.ok(id["book.feeFirst"].startsWith("Job Perdana") && en["book.feeFirst"].startsWith("First Job"));
  assert.ok(id["co.title"].includes("change order"));
});

test("R3.2: a surface term is explained right after the block where it first appears; a layer term inside its layer", () => {
  I.setLang("id");
  const html = '<h1>Judul</h1><section class="card"><p>Tukang mendapat 1 strike.</p><p>lain</p></section><p>x</p><details><summary>Rincian</summary><p>AHSP 3.6</p></details>';
  const out = SUM.explainLayers(html);
  const sec = out.indexOf("</section>");
  const strike = out.indexOf('data-plain="strike"');
  assert.ok(strike > sec && strike < out.indexOf("<p>x</p>"), "after the top-level block, outside it");
  assert.equal(count(out, 'data-plain="strike"'), 1);
  const det = out.indexOf("<details>");
  assert.ok(out.indexOf('data-plain="ahsp"') > det, "detail term stays in its layer");
  // Already explained on the screen (e.g. the fixed §3.7 block): not repeated.
  const twice = SUM.explainLayers(`${SUM.plainLine("strike")}<p>strike</p>`);
  assert.equal(count(twice, 'data-plain="strike"'), 1);
  // Void and self-closing tags do not break the block search.
  const v = SUM.explainLayers('<div><img src="a.jpg" alt=""><svg><path d="M0 0"/></svg><p>Lampu tarif hijau</p></div><p>z</p>');
  assert.ok(v.indexOf('data-plain="rateLight"') > v.indexOf("</div>") && v.indexOf('data-plain="rateLight"') < v.indexOf("<p>z</p>"));
});

test("R4: role switch back and forth: no status, order, chat or draft of the other role is readable on the new screens", () => {
  reset();
  const oid = newOrder();
  CH.send(oid, { text: "pesan rahasia pemilik" });
  PO.clearDraft();
  PO.answer({ package: "finishing" });
  const owner = { orders: page("#/orders"), order: page(`#/booking/${oid}`), chat: page(`#/chat/${oid}`), money: page(`#/escrow/${oid}`), home: page("#/home") };
  assert.ok(owner.orders.includes(`data-order="${oid}"`) && owner.order.includes(`data-scope="${oid}"`) && owner.chat.includes("pesan rahasia pemilik") && owner.money.includes('data-layer="money"'));
  for (let round = 0; round < 3; round++) {
    ST.setRole("tukang");
    const seen = [page("#/orders"), page(`#/booking/${oid}`), page(`#/chat/${oid}`), page(`#/escrow/${oid}`), page("#/chat"), page("#/home"), page(`#/book/t03?step=offer`), els.nav.innerHTML].join("\n");
    assert.ok(!seen.includes(oid), "no order id in tukang mode");
    assert.ok(!seen.includes("pesan rahasia pemilik"), "no chat text in tukang mode");
    assert.ok(!seen.includes(id["es.DRAFT"]), "no order status in tukang mode");
    assert.ok(!seen.includes('data-gate') && !seen.includes("data-quiz"), "no approval step in tukang mode");
    assert.equal(PO.getDraft(), null, "no homeowner draft in tukang mode");
    ST.setRole("homeowner");
    assert.ok(page(`#/booking/${oid}`).includes(`data-scope="${oid}"`) && page(`#/chat/${oid}`).includes("pesan rahasia pemilik"), "homeowner items kept");
    assert.ok(PO.getDraft(), "homeowner draft kept");
  }
  reset();
});

test("R6: pages and dictionaries load on demand; every on-demand module is precached by the service worker", () => {
  const router = readFileSync(new URL("../lib/router.js", import.meta.url), "utf8");
  assert.ok(!/^import [^\n]*\.\.\/pages\//m.test(router), "no static page import in the router");
  assert.ok(!/^import [^\n]*\.\/(order|chat|posting|booking)\.js/m.test(router), "order modules only with a session");
  const i18n = readFileSync(new URL("../lib/i18n.js", import.meta.url), "utf8");
  assert.ok(!/^import [^\n]*i18n\/(id|en)\.js/m.test(i18n), "no static dictionary import");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const lazy = [...router.matchAll(/import\("\.\.\/(pages\/[^"]+)"\)/g)].map((m) => m[1]);
  // 20: +pages/partners.js (Final §3.8, owner decision A4); -pages/requests.js as a route (owner decision
  // K-13: Permintaan is part of Beranda, so pages/home.js imports it; sw.js still precaches it).
  assert.equal(lazy.length, 20);
  assert.ok(sw.includes('"pages/requests.js"'));
  for (const f of [...lazy, "lib/session.js", "lib/i18n/id.js", "lib/i18n/en.js"]) assert.ok(sw.includes(`"${f}"`), f);
  assert.deepEqual(R.parseHash("#/book/t03?step=offer&date=2026-12-01"), { name: "book", id: "t03", query: { step: "offer", date: "2026-12-01" } });
  // A route renders synchronously once loaded.
  location.hash = "#/orders";
  assert.equal(R.render(), undefined);
});
