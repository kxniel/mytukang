// Order screen (spec booking-chat): the frozen deal, the Scope of Work, the
// dual-approval gate (tukang SIMULASI + homeowner with 3 questions), the
// deposit button (disabled until BOTH approve), then work steps and change
// orders after the deposit, and cancellation (homeowner, or the tukang: full
// refund + 1 strike, B-10). Bookings stored by an older build are read-only.
import { byId } from "../data/tukang.js";
import { getBooking } from "../lib/booking.js";
import {
  isOrder, canPayDeposit, bothApproved, cancelPreview, approveTukangNow, approveOwnerNow, requestHelpNow,
  cancelOrderNow, proposeChangeNow, approveChangeNow, fundChangeNow, rejectChangeNow, scopeNotPossibleNow,
  submitMaterialsNow, decideMaterialsNow, updatePayoutNow, getOrders,
} from "../lib/order.js";
import { stepAt, strikesFor } from "../lib/strikes.js";
import { waitingOf } from "../lib/materials.js";
import { payoutFailedStages } from "../lib/escrow/index.js";
import { payoutCard } from "../components/payout.js";
import { materialsDecision, materialsCard } from "../components/materials.js";
import { readPhoto } from "../lib/photo.js";
import { getRole } from "../lib/store.js";
import { retentionLine, stampText } from "../components/handover.js";
import { moneyRows } from "./escrow.js";
import { hasStages, currentStage, isFunded } from "../lib/escrow/index.js";
import { capOf, committed } from "../lib/change-order.js";
import { quizFor } from "../lib/scope.js";
import { ORDER } from "../lib/config.js";
import { avatar } from "../components/tukang-card.js";
import { backLink } from "./worker.js";
import { scopeCard } from "../components/scope-card.js";
import { layer } from "../components/summary-card.js";
import { bypassWarning } from "../components/chat-message.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { icon } from "../components/icons.js";
import { pumpkin, peekGhost } from "../components/halloween.js";
import { esc, rupiah, formatDay, formatTime, firstName, stampOf } from "../lib/format.js";
import { orderDemo } from "./escrow.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "booked.title";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const row = (k, v, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${k}</dt><dd>${v}</dd></div>`;

export const stateTag = (state) => `<span class="tag es-${esc(state.toLowerCase())}">${icon("shield-check", { size: 16 })}${t("es." + state)}</span>`;

// Feedback of the last action on this screen (an i18n key), cleared on leave.
let flash = { id: null, key: "" };
let quiz = { id: null, answers: {}, tried: false };

// A booking stored by an earlier build (before the Keputusan Final v1.1 money model).
const legacy = (b, x) => `${backLink("#/orders", "posted.backToOrders")}
<h1>${t("booked.title")}</h1>
<section class="card">
<div class="phead">${avatar(x.name)}<div class="body"><h3>${esc(x.name)}</h3><p class="meta">${esc(tr("skill", b.skill))} · ${esc(`${formatDay(b.date)}, ${formatTime(b.start)}`)}</p></div></div>
<p class="meta with-ic" role="note">${icon("info", { size: 16 })}${t("booked.legacy")}</p>
</section>
<a class="btn block" href="#/orders">${t("booked.cta")}</a>`;

// ---- Gate -------------------------------------------------------------------

const approvedLine = (party, a) => `<p class="with-ic ok-text">${icon("circle-check", { size: 20 })}<strong>${esc(tf("gate.approved." + party, { when: stampOf(a.at) }))}</strong></p>`;

// One question per view (spec flow-simplification R1.4): the first question
// without an answer; after the third answer, the approve button.
export const quizStep = (o, mine = quiz.id === o.id ? quiz : { answers: {}, tried: false }) => {
  const qs = quizFor(o.scope);
  const i = qs.findIndex((q) => !mine.answers[q.id]);
  return { qs, i, done: i < 0 };
};

const quizForm = (o) => {
  const mine = quiz.id === o.id ? quiz : { answers: {}, tried: false };
  const { qs, i, done } = quizStep(o, mine);
  const label = (q, v) => (q.id === "price" ? rupiah(Number(v)) : t(`gate.q.${q.id}.${v}`));
  if (done) return `<form data-quiz data-quiz-done novalidate>
<p class="meta">${esc(tf("gate.quizDone", { n: qs.length }))}</p>
<button type="submit" class="btn block">${icon("circle-check", { size: 20 })}${t("gate.ownerApprove")}</button>
<button type="button" class="link" data-action="quiz-reset">${t("gate.quizReset")}</button>
</form>`;
  const q = qs[i];
  const why = mine.tried && mine.wrong === q.id;
  return `<form data-quiz data-quiz-at="${i + 1}" novalidate>
<p class="meta">${esc(tf("gate.quizOf", { n: i + 1, of: qs.length }))}</p>
<fieldset class="group quiz-q" data-q="${q.id}">
<legend><h3>${esc(q.id === "included" ? tf("gate.q.included", { item: t("scope.no." + q.item) }) : t("gate.q." + q.id))}</h3></legend>
${q.options.map((v) => `<label class="opt"><input type="radio" name="${q.id}" value="${esc(v)}"><span class="body"><strong>${esc(label(q, v))}</strong></span></label>`).join("")}
${why ? `<p class="error" role="alert">${t("gate.why." + q.id)}</p>` : ""}
</fieldset>
</form>`;
};

// The homeowner's approval (the decision of a DRAFT order before the owner approves).
const ownerCard = (o) => `<section class="card gate" data-gate data-step="owner">
<h2>${icon("shield-check", { size: 24 })}${t("gate.ownerTitle")}</h2>
<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("gate.due", { when: stampOf(o.due.owner), h: ORDER.approveHours.owner }))}</p>
${quizForm(o)}
${o.help ? `<p class="sim-note" role="status">${t("gate.helpSent")}</p>` : `<button type="button" class="link" data-action="help">${icon("users", { size: 20 })}${t("gate.help")}</button>`}
${flash.id === o.id && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : ""}
</section>`;

// The tukang's approval, SIMULASI in the demo (the decision once the owner approved).
const tukangCard = (o, x) => `<section class="card gate" data-gate data-step="tukang">
<h2>${icon("shield-check", { size: 24 })}${esc(tf("gate.tukangTitle", { name: firstName(x.name) }))}</h2>
${o.approvals.owner ? approvedLine("owner", o.approvals.owner) : ""}
<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("gate.due", { when: stampOf(o.due.tukang), h: ORDER.approveHours.tukang }))}</p>
<p class="meta">${t("gate.tukangWaiting")}</p>
${flash.id === o.id && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : ""}
</section>`;

const depositCard = (o) => {
  const ok = canPayDeposit(o);
  return `<section class="card escrow${ok ? "" : " next-step"}">
<h2>${t("order.depositTitle")} ${sim()}</h2>
${ok ? `<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("order.depositAmount", { amount: rupiah(o.escrow.deposit) }))}</strong></p>` : ""}
${ok ? `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("order.payBefore", { when: stampOf(o.due.deposit), h: ORDER.depositHours }))}</p>` : `<p class="meta with-ic" role="note">${icon("lock", { size: 16 })}${t("order.depositLocked")}</p>`}
<button type="button" class="btn block" data-action="to-escrow"${ok ? "" : " disabled"} aria-disabled="${!ok}">${icon(ok ? "wallet" : "lock", { size: 20 })}${esc(tf("order.payDeposit", { amount: rupiah(o.escrow.deposit) }))}</button>
</section>`;
};

const heldCard = (o) => `<section class="card escrow">
<h2>${t("escrow.title")} ${sim()}</h2>
${moneyRows(o)}
<a class="btn tonal block" href="#/escrow/${esc(o.id)}">${icon("wallet", { size: 20 })}${t("order.toEscrow")}</a>
</section>`;

// Work steps live on the completion screen (spec completion-review). After the
// deposit and in a dispute the chat stays the main action; while working,
// submitted or paid the completion / review link is.
const WORK_LINK = { HELD: ["hammer", "work.toStart"], IN_PROGRESS: ["camera", "work.toSubmit"], SUBMITTED: ["clipboard-list", "work.toCheck"], NEGOSIASI: ["message-circle", "work.toCheck"], DISPUTED: ["info", "work.toDispute"] };
// RESOLVED_*: the mediator decided the last stage (spec p12-residuals R7); the job has ended.
const DONE = ["RELEASED", "PAID", "RETENSI_DITAHAN", "RESOLVED_RELEASE", "RESOLVED_SPLIT", "RESOLVED_REFUND"];
export const workIsMain = (s) => ["IN_PROGRESS", "SUBMITTED", "NEGOSIASI", ...DONE].includes(s);

// The open stage (spec leaderboard-escrow B2-B5): which one, and whether it is funded.
const stageLine = (o) => {
  if (!hasStages(o) || !["HELD", "IN_PROGRESS"].includes(o.escrow.state)) return "";
  const c = currentStage(o);
  if (!c || (o.stages.length < 2 && isFunded(o, c.no))) return "";
  const key = !isFunded(o, c.no) ? "st.lineUnfunded" : c.proof ? "st.lineProof" : c.startedAt ? "st.lineWorking" : "st.lineFunded";
  return `<p class="meta with-ic" data-stage-line="${c.no}">${icon("layers", { size: 16 })}${esc(tf(key, { n: c.no, of: o.stages.length, amount: rupiah(c.amount) }))}</p>`;
};

const workCard = (o) => {
  const s = o.escrow.state;
  const reviewOpen = o.reviews?.state === "hidden";
  const [ic, key] = DONE.includes(s) ? ["star", reviewOpen ? "work.toReview" : "work.toReviews"] : WORK_LINK[s];
  const href = DONE.includes(s) && o.reviews ? `#/review/${esc(o.id)}` : `#/complete/${esc(o.id)}`;
  return `<section class="card work-state">
<h2>${t("work.title")} ${sim()}</h2>
<p><strong>${t("work.es." + s)}</strong></p>
${stageLine(o)}
${s === "SUBMITTED" && o.completion ? `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("cp.autoAt", { when: stampOf(o.completion.autoReleaseAt) }))}</p>` : ""}
${o.retention ? retentionLine(o) : ""}
<p class="meta">${t("work.note")}</p>
<a class="btn ${workIsMain(s) ? "" : "tonal "}block" href="${href}">${icon(ic, { size: 20 })}${t(key)}</a>
${["PAID", "RETENSI_DITAHAN"].includes(s) && o.reviews ? `<a class="btn outline block" href="#/complete/${esc(o.id)}">${icon("shield-check", { size: 20 })}${t("work.toHandover")}</a>` : ""}
</section>`;
};

let coDraft = { id: null, photos: [] };

const coItem = (o, c) => {
  const actions = [];
  if (c.status === "noted") actions.push(`<button type="button" class="btn tonal" data-co="approve" data-id="${c.id}">${t("co.oneTap")}</button>`);
  if (c.status === "proposed" && c.by === "tukang") actions.push(`<button type="button" class="btn tonal" data-co="approve" data-id="${c.id}">${t("co.approve")}</button>`);
  if (c.status === "approved") actions.push(`<button type="button" class="btn tonal" data-co="fund" data-id="${c.id}">${esc(tf("co.fund", { amount: rupiah(c.price + c.fee) }))} ${sim()}</button>`);
  if (["noted", "proposed"].includes(c.status) && c.by === "tukang") actions.push(`<button type="button" class="btn outline" data-co="reject" data-id="${c.id}">${t("co.reject")}</button>`);
  const basis = c.basis?.code ? tf("co.basisAhsp", { code: c.basis.code, vol: c.basis.volume }) : c.basis?.days ? tf("co.basisDays", { days: c.basis.days }) : t("co.basisNone");
  return `<li class="co" data-co-id="${c.id}" data-co-status="${c.status}" data-co-kind="${c.kind}">
<div class="ln"><strong>${esc(c.description)}</strong><span class="nowrap price">${rupiah(c.price)}</span></div>
<p class="meta">${esc(basis)}${c.unverified ? ` · ${t("ahsp.unverified")}` : ""}</p>
<p class="meta">${esc(tf("co.feeLine", { fee: rupiah(c.fee), topup: rupiah(c.price + c.fee) }))}</p>
<p class="meta">${esc(tf("co.meta", { min: c.minutes, by: t("offer.by." + c.by) }))}${c.deMinimis ? ` · ${t("co.deMinimis")}` : ""}</p>
<p><span class="tag">${t("co.status." + c.status)}</span>${c.kind === "safety" ? ` <span class="tag">${icon("triangle-alert", { size: 16 })}${t("co.kind.safety")}</span>` : ""}</p>
${c.photos?.length ? `<div class="thumbs">${c.photos.map((p, i) => `<img class="thumb" src="${esc(p.src)}" alt="${esc(tf("co.photoAlt", { n: i + 1 }))}" width="56" height="56">`).join("")}</div>
<p class="meta" data-co-stamp>${esc(stampText(c.photos[0]))}</p>` : ""}
${actions.length ? `<div class="actions">${actions.join("")}</div>` : ""}
</li>`;
};

// The AHSP items of the job (Scope part 1), or extra team days for a direct booking.
const basisOptions = (o) => {
  const codes = (o.scope?.tasks || []).filter((x) => x.k === "ahsp").map((x) => x.v.code);
  return [...codes.map((c) => `<option value="ahsp:${esc(c)}">${esc(tf("co.optAhsp", { code: c }))}</option>`), `<option value="days">${t("co.optDays")}</option>`].join("");
};

const changeCard = (o) => {
  const open = ["HELD", "IN_PROGRESS"].includes(o.escrow.state);
  if (!open && !o.changeOrders.length) return "";
  const rejected = o.escrow.state === "IN_PROGRESS" ? o.changeOrders.find((c) => c.status === "rejected") : null;
  const paused = o.pause && !o.pause.endedAt && Date.now() < o.pause.until;
  const photos = coDraft.id === o.id ? coDraft.photos : [];
  return `<section class="card change-orders">
<h2>${icon("pencil", { size: 24 })}${t("co.title")}</h2>
<p class="meta">${esc(tf("co.capLine", { used: rupiah(committed(o)), cap: rupiah(capOf(o.deal)) }))}</p>
${paused ? `<p class="meta with-ic" role="status" data-paused>${icon("triangle-alert", { size: 16 })}${esc(tf("co.paused", { when: stampOf(o.pause.until) }))}</p>` : ""}
${o.changeOrders.length ? `<ul class="co-list">${o.changeOrders.map((c) => coItem(o, c)).join("")}</ul>` : `<p class="meta">${t("co.none")}</p>`}
${open ? `<details class="co-new">
<summary><strong>${t("co.newTitle")}</strong> ${sim()}</summary>
<form data-co-form novalidate>
<p class="meta">${esc(tf("co.newLeadSystem", { rp: rupiah(ORDER.changeOrders.deMinimisRupiah), min: ORDER.changeOrders.deMinimisMinutes }))}</p>
<fieldset class="group"><legend><h3>${t("co.kind")}</h3></legend>
<label class="opt on"><input type="radio" name="kind" value="normal" checked><span class="body"><strong>${t("co.kind.normal")}</strong></span></label>
<label class="opt"><input type="radio" name="kind" value="safety"><span class="body"><strong>${t("co.kind.safety")}</strong><span class="meta">${esc(tf("co.kind.safetyText", { h: ORDER.changeOrders.safetyPauseHours }))}</span></span></label>
</fieldset>
<label class="label" for="co-desc">${t("co.desc")}</label>
<input class="input" id="co-desc" name="desc" type="text" maxlength="200" required>
<label class="label" for="co-basis">${t("co.basis")}</label>
<select class="input" id="co-basis" name="basis">${basisOptions(o)}</select>
<label class="label" for="co-qty">${t("co.qty")}</label>
<input class="input" id="co-qty" name="qty" type="number" inputmode="decimal" min="0.1" step="0.1" required>
<label class="label" for="co-min">${t("co.minutes")}</label>
<input class="input" id="co-min" name="minutes" type="number" inputmode="numeric" min="0" step="5" required>
${photos.length ? `<div class="thumbs">${photos.map((src, i) => `<img class="thumb" src="${esc(src)}" alt="${esc(tf("co.photoAlt", { n: i + 1 }))}" width="56" height="56">`).join("")}</div>` : ""}
<label class="btn outline block photo-pick">${icon("camera", { size: 20 })}${t("co.photo")}<input class="photo-input" type="file" accept="image/*" capture="environment" data-co-photo></label>
<button type="submit" class="btn tonal block">${t("co.submit")}</button>
</form>
</details>` : ""}
${rejected ? `<button type="button" class="btn outline block" data-action="scope-stop" data-co-id="${esc(rejected.id)}">${t("co.scopeStop")}</button>
<p class="meta">${t("co.scopeStopNote")}</p>` : ""}
${flash.id === o.id + ":co" && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : ""}
</section>`;
};

const endedCard = (o) => {
  const c = o.cancel;
  const s = o.escrow.state;
  if (!["CANCELLED", "REFUNDED", "EXPIRED", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"].includes(s)) return "";
  const why = c?.reason ? t("order.ended." + c.reason) : s === "EXPIRED" ? t("order.ended.expired") : t("order.ended.owner");
  return `<section class="card warn-card" role="status">${icon("info")}<div class="body">
<strong>${t("order.ended.title")}</strong><p class="meta">${esc(why)}</p>
${c && c.forfeit > 0 ? `<p class="meta">${esc(tf("order.ended.split", { refund: rupiah(c.refund), team: rupiah(c.team), platform: rupiah(c.platform) }))}</p>` : c?.refund > 0 ? `<p class="meta">${esc(tf("order.ended.refund", { refund: rupiah(c.refund) }))}</p>` : `<p class="meta">${t("order.ended.free")}</p>`}
${c?.strike ? `<p class="meta with-ic">${icon("triangle-alert", { size: 16 })}${t("order.ended.strike")}</p>
<p class="meta" data-ladder-step="${ladderStep(c.strike)}">${t("order.ended.ladder." + ladderStep(c.strike))}</p>` : ""}
<p class="meta">${t("order.ended.lockFree")}</p>
</div></section>`;
};

// Which step of the B-27 ladder this strike was (1..3), from the stored orders.
const ladderStep = (strike) => Math.max(1, stepAt(strikesFor(getOrders(), strike.tukangId), strike.at));

const cancelBy = () => (getRole() === "tukang" ? "tukang" : "owner");
const cancelSheet = (o) => {
  const by = cancelBy();
  const p = cancelPreview(o, Date.now(), by);
  if (!p) return "";
  const text = by === "tukang" ? esc(tf("order.cancel.tukang", { refund: rupiah(p.refund) }))
    : p.paid
      ? esc(tf(p.forfeit ? "order.cancel.split" : "order.cancel.fullRefund", { refund: rupiah(p.refund), team: rupiah(p.team), platform: rupiah(p.platform), forfeit: rupiah(p.forfeit) }))
      : esc(t("order.cancel.free"));
  return `<button type="button" class="btn outline block" data-open-sheet="cancel-sheet">${t("order.cancel.open")}</button>
${sheet({ id: "cancel-sheet", title: t("order.cancel.title"), text, confirmLabel: t("order.cancel.confirm"), cancelLabel: t("common.back"), action: "cancel-order", danger: true })}`;
};

// The one decision of the order screen (spec flow-simplification R1.3).
const ENDED = ["CANCELLED", "REFUNDED", "EXPIRED", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"];
export const ownerTurn = (c) => c.status === "noted" || c.status === "approved" || (c.status === "proposed" && c.by === "tukang");
export const decisionOf = (o) => {
  const s = o.escrow.state;
  if (ENDED.includes(s)) return "ended";
  if (s === "DRAFT") return o.approvals.owner ? "tukang" : "owner";
  if (s === "MENUNGGU_DEPOSIT") return "deposit";
  if (payoutFailedStages(o).length) return "payout";
  if (["HELD", "IN_PROGRESS"].includes(s) && (o.changeOrders || []).some(ownerTurn)) return "change";
  if (["HELD", "IN_PROGRESS"].includes(s) && waitingOf(o).length) return "materials";
  return "work";
};

// A change order that waits for the homeowner, as the decision card.
const changeDecision = (o) => {
  const c = o.changeOrders.find(ownerTurn);
  return `<section class="card change-orders" data-decision-co="${c.id}">
<h2>${icon("pencil", { size: 24 })}${t("co.waitTitle")}</h2>
<ul class="co-list">${coItem(o, c)}</ul>
${flash.id === o.id + ":co" && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : ""}
</section>`;
};

// Everything that is not this screen's decision, one tap deeper.
const moreLayer = (o, decision) => {
  const s = o.escrow.state;
  const paid = ["HELD", "IN_PROGRESS", "SUBMITTED", "NEGOSIASI", "DISPUTED", ...DONE].includes(s);
  const matFlash = flash.id === o.id + ":mat" ? flash.key : "";
  const body = [paid ? heldCard(o) : "", decision === "change" ? "" : changeCard(o), materialsCard(o, decision === "materials" ? "" : matFlash), decision === "ended" ? "" : cancelSheet(o)].filter(Boolean).join("\n");
  return body ? layer(t("order.more"), body, { key: "order-more", open: Boolean((flash.id === o.id + ":co" && flash.key && decision !== "change") || (matFlash && decision !== "materials")) }) : "";
};

const orderView = (o, x, fresh) => {
  const s = o.escrow.state;
  const pre = s === "DRAFT" || s === "MENUNGGU_DEPOSIT";
  const decision = decisionOf(o);
  const head = fresh ? `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("order.newTitle")}</h1>
<p class="lead">${esc(tf("order.newText", { name: firstName(x.name) }))}</p>
</section>` : `${backLink("#/orders", "posted.backToOrders")}
<h1>${t("order.title")}</h1>`;
  const card = {
    ended: () => endedCard(o),
    owner: () => ownerCard(o) + depositCard(o),
    tukang: () => tukangCard(o, x) + depositCard(o),
    deposit: () => depositCard(o),
    change: () => changeDecision(o),
    materials: () => materialsDecision(o, flash.id === o.id + ":mat" ? flash.key : ""),
    payout: () => payoutCard(o, x, { primary: true, flash: flash.id === o.id + ":pf" ? flash.key : "" }),
    work: () => workCard(o),
  }[decision]();
  // Layered: state, the Scope summary, the ONE card of this state's decision,
  // then the chat link and "Pilihan lain" (money, change orders, cancel).
  return `${head}
<p class="tags">${stateTag(s)}${o.lock ? `<span class="tag">${icon("calendar", { size: 16 })}${t("order.locked")}</span>` : ""}</p>
${scopeCard(o.scope)}
${card}
${pre ? bypassWarning() : ""}
<a class="btn block${pre || ["change", "materials", "payout"].includes(decision) || workIsMain(s) || decision === "ended" ? " tonal" : ""}" href="#/chat/${esc(o.id)}">${icon("message-circle", { size: 20 })}${t("order.toChat")}</a>
${moreLayer(o, decision)}`;
};

export const render = (route = {}) => {
  const b = getBooking(route.id);
  const x = b && byId(b.tukangId);
  if (!b || !x) return `<div class="card empty">${icon("clipboard-list", { size: 32 })}
<h2>${t("booked.missingTitle")}</h2><p class="meta">${t("booked.missingText")}</p>
<a class="btn" href="#/orders">${t("booked.cta")}</a></div>`;
  if (flash.id && !flash.id.startsWith(b.id)) flash = { id: null, key: "" };
  return isOrder(b) ? orderView(b, x, route.query?.new === "1") : legacy(b, x);
};

const say = (id, r, prefix = "gate.err.") => {
  flash = r.ok ? { id: null, key: "" } : { id, key: prefix + r.error };
};

export const mount = (root, rerender, route = {}) => {
  const id = route.id;
  root.querySelectorAll("[data-action]").forEach((btn) => btn.addEventListener("click", () => {
    const a = btn.dataset.action;
    if (a === "scope-stop") say(id + ":co", scopeNotPossibleNow(id, btn.dataset.coId), "co.err.");
    if (a === "payout-update") say(id + ":pf", updatePayoutNow(id, Number(btn.dataset.n)), "pf.err.");
    if (a === "help") requestHelpNow(id);
    if (a === "quiz-reset") quiz = { id, answers: {}, tried: false, wrong: null };
    if (a === "to-escrow") {
      location.hash = "#/escrow/" + id;
      return;
    }
    rerender();
  }));
  const form = root.querySelector("[data-quiz]");
  if (form) {
    // A tap on an option answers this question and shows the next one.
    form.addEventListener("change", (e) => {
      if (!e.target.name) return;
      quiz = { id, answers: { ...(quiz.id === id ? quiz.answers : {}), [e.target.name]: e.target.value }, tried: false, wrong: null };
      rerender(true);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const o = getBooking(id);
      const answers = quiz.id === id ? quiz.answers : {};
      const r = approveOwnerNow(id, answers);
      // A wrong answer: that question comes back with its one-line reason.
      const wrong = r.ok ? null : (quizFor(o.scope).find((q) => answers[q.id] !== q.correct) || {}).id || null;
      const keep = wrong ? Object.fromEntries(Object.entries(answers).filter(([k]) => k !== wrong)) : answers;
      quiz = { id, answers: keep, tried: !r.ok, wrong };
      flash = r.ok || r.error === "quiz" ? { id: null, key: "" } : { id, key: "gate.err." + r.error };
      rerender();
    });
  }
  const co = root.querySelector("[data-co-form]");
  if (co) {
    co.querySelectorAll("label.opt input").forEach((inp) => inp.addEventListener("change", () => co.querySelectorAll('input[name="kind"]').forEach((r) => r.closest("label").classList.toggle("on", r.checked))));
    const pic = co.querySelector("[data-co-photo]");
    if (pic) pic.addEventListener("change", () => {
      const f = pic.files && pic.files[0];
      if (!f) return;
      readPhoto(f).then((src) => {
        coDraft = { id, photos: [...(coDraft.id === id ? coDraft.photos : []), src].slice(0, 4) };
        rerender();
      }).catch(() => {
        flash = { id: id + ":co", key: "co.err.photo" };
        rerender();
      });
    });
    co.addEventListener("submit", (e) => {
      e.preventDefault();
      const sel = co.querySelector("#co-basis").value;
      const qty = Number(co.querySelector("#co-qty").value);
      const basis = sel === "days" ? { days: qty } : { code: sel.replace(/^ahsp:/, ""), volume: qty };
      const r = proposeChangeNow(id, {
        by: "tukang", kind: co.querySelector('input[name="kind"]:checked')?.value || "normal", description: co.querySelector("#co-desc").value,
        basis: qty > 0 ? basis : null, minutes: Number(co.querySelector("#co-min").value), photos: coDraft.id === id ? coDraft.photos : [],
      });
      if (r.ok) coDraft = { id: null, photos: [] };
      say(id + ":co", r, "co.err.");
      rerender();
    });
  }
  root.querySelectorAll("[data-co]").forEach((btn) => btn.addEventListener("click", () => {
    const c = btn.dataset.id;
    const r = btn.dataset.co === "approve" ? approveChangeNow(id, c, "owner") : btn.dataset.co === "fund" ? fundChangeNow(id, c) : rejectChangeNow(id, c, "owner");
    say(id + ":co", r, "co.err.");
    rerender();
  }));
  const mat = root.querySelector("[data-mat-form]");
  if (mat) {
    mat.querySelectorAll("label.opt input").forEach((inp) => inp.addEventListener("change", () => mat.querySelectorAll('input[name="kind"]').forEach((r) => r.closest("label").classList.toggle("on", r.checked))));
    mat.addEventListener("submit", (e) => {
      e.preventDefault();
      const r = submitMaterialsNow(id, {
        kind: mat.querySelector('input[name="kind"]:checked')?.value || "list",
        items: mat.querySelector("#mat-items").value.split("\n"),
        amount: Number(mat.querySelector("#mat-amount").value),
      });
      say(id + ":mat", r, "mat.err.");
      rerender();
    });
  }
  root.querySelectorAll("[data-mat]").forEach((btn) => btn.addEventListener("click", () => {
    say(id + ":mat", decideMaterialsNow(id, btn.dataset.id, btn.dataset.mat === "approve"), "mat.err.");
    rerender();
  }));
  mountSheets(root, (action) => {
    if (action === "cancel-order") cancelOrderNow(id, Date.now(), cancelBy());
    rerender();
  });
};

export { bothApproved };

// Demo panel controls of this order (spec R18): see pages/escrow.js orderDemo.
export const demo = (route) => (route.id ? orderDemo(route.id) : null);
