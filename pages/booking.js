// Order screen (spec booking-chat), Direction C. Before the deposit it is the
// scope screen (mockup c-full scope.html): the frozen Lingkup and money, the
// dual-approval rows (tukang SIMULASI + homeowner with 3 questions, one per
// view), and the deposit button in the sticky bar (disabled until BOTH approve).
// From the deposit on it is order detail (mockup c-full order-detail.html):
// state, the 5-step money path, ONE decision (decisionOf) or "nothing to
// decide", "Rincian uang" and "Pilihan lain" (Scope, change orders, materials,
// cancel: the homeowner, or the tukang: full refund + 1 strike, B-10).
// Bookings stored by an older build are read-only.
import { byId } from "../data/tukang.js";
import { getBooking } from "../lib/booking.js";
import {
  isOrder, canPayDeposit, bothApproved, cancelPreview, approveOwnerNow, requestHelpNow,
  cancelOrderNow, proposeChangeNow, approveChangeNow, fundChangeNow, rejectChangeNow, scopeNotPossibleNow,
  submitMaterialsNow, decideMaterialsNow, updatePayoutNow, getOrders,
} from "../lib/order.js";
import { stepAt, strikesFor } from "../lib/strikes.js";
import { waitingOf } from "../lib/materials.js";
import { payoutFailedStages, hasStages, currentStage, isFunded } from "../lib/escrow/index.js";
import { moneyView } from "../lib/completion.js";
import { payoutCard } from "../components/payout.js";
import { materialsDecision, materialsCard } from "../components/materials.js";
import { readPhoto } from "../lib/photo.js";
import { getRole } from "../lib/store.js";
import { retentionLine, stampText } from "../components/handover.js";
import { moneyLayer, canFund, orderDemo } from "./escrow.js";
import { capOf, committed } from "../lib/change-order.js";
import { quizFor } from "../lib/scope.js";
import { ORDER } from "../lib/config.js";
import { initials } from "../lib/format.js";
import { backLink } from "./worker.js";
import { scopeWork, moneySurface, agreeTag, line, shortTask } from "../components/scope-card.js";
import { layer } from "../components/summary-card.js";
import { bypassWarning } from "../components/chat-message.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { radioOption } from "../components/radio-option.js";
import { miniHouse } from "../components/mini-house.js";
import { mainTrade } from "../lib/search.js";
import { icon } from "../components/icons.js";
import { esc, rupiah, formatDay, formatTime, firstName, stampOf } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "booked.title";
const PRE = ["DRAFT", "MENUNGGU_DEPOSIT"];
const orderOf = (route = {}) => {
  const b = getBooking(route.id);
  return b && isOrder(b) && byId(b.tukangId) ? b : null;
};
// Header title: "Pesan {name}" on the scope screen, "Pesanan" on order detail (mockups).
export const title = (route = {}) => {
  const o = orderOf(route);
  if (!o) return t(titleKey);
  return PRE.includes(o.escrow.state) ? tf("worker.bookName", { name: firstName(byId(o.tukangId).name) }) : t("orders.title");
};
// Both screens end with the sticky .bar (design §10.1).
export const hasBar = (route = {}) => Boolean(orderOf(route));

const sim = () => `<span class="sim">${t("sim")}</span>`;

// The state chip of an order (mockup .tag; Pesanan, chat and the completion screen):
// brand while the job runs, ok once paid, bad in a dispute, plain when it ended.
const TAG_OF = { DISPUTED: "bad", NEGOSIASI: "warn", RELEASED: "ok", PAID: "ok", RETENSI_DITAHAN: "ok", RESOLVED_RELEASE: "ok", RESOLVED_SPLIT: "ok", RESOLVED_REFUND: "ok",
  CANCELLED: "", REFUNDED: "", EXPIRED: "", LINGKUP_TIDAK_DAPAT_DILAKSANAKAN: "" };
export const stateTag = (state) => {
  const v = TAG_OF[state] ?? "brand";
  return `<span class="ctag${v ? " " + v : ""}" data-es="${esc(state)}">${t("es." + state)}</span>`;
};

// Feedback of the last action on this screen (an i18n key), cleared on leave.
let flash = { id: null, key: "" };
let quiz = { id: null, answers: {}, tried: false };
const flashLine = (id) => (flash.id === id && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : "");

// A booking stored by an earlier build (before the Keputusan Final v1.1 money model).
const legacy = (b, x) => `${backLink("#/orders", "posted.backToOrders")}
<section class="surface sec">
<div class="hrow"><span class="face" aria-hidden="true">${esc(initials(x.name))}</span><div class="grow"><h2>${esc(x.name)}</h2><p class="meta">${esc(tr("skill", b.skill))} · ${esc(`${formatDay(b.date)}, ${formatTime(b.start)}`)}</p></div></div>
<p class="callout sec" role="note">${t("booked.legacy")}</p>
<a class="btn block" href="#/orders">${t("booked.cta")}</a>
</section>`;

// ---- Scope screen: the approval gate (before the deposit) --------------------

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
  if (done) return `<form class="sec" data-quiz data-quiz-done novalidate>
<p class="meta">${esc(tf("gate.quizDone", { n: qs.length }))}</p>
<button type="submit" class="btn block">${icon("circle-check", { size: 20 })}${t("gate.ownerApprove")}</button>
<button type="button" class="link" data-action="quiz-reset">${t("gate.quizReset")}</button>
</form>`;
  const q = qs[i];
  const why = mine.tried && mine.wrong === q.id;
  return `<form class="sec" data-quiz data-quiz-at="${i + 1}" novalidate>
<p class="label">${esc(tf("gate.quizOf", { n: i + 1, of: qs.length }))}</p>
<fieldset class="group quiz-q" data-q="${q.id}">
<legend><h3>${esc(q.id === "included" ? tf("gate.q.included", { item: t("scope.no." + q.item) }) : t("gate.q." + q.id))}</h3></legend>
${q.options.map((v) => radioOption({ group: q.id, value: esc(v), title: esc(label(q, v)) })).join("")}
${why ? `<p class="error" role="alert">${t("gate.why." + q.id)}</p>` : ""}
</fieldset>
</form>`;
};

const dueLine = (key, vars) => `<p class="meta">${icon("clock", { size: 16 })} ${esc(tf(key, vars))}</p>`;

// The approval rows (mockup .sheet.sunk) with this state's step: the
// homeowner's questions, the tukang's SIMULASI approval waiting, or the deposit due.
const agreeSurface = (o, x, decision) => {
  const n = quizFor(o.scope).length;
  const a = o.approvals;
  const step = decision === "owner" ? `${dueLine("gate.due", { when: stampOf(o.due.owner), h: ORDER.approveHours.owner })}
${quizForm(o)}
${o.help ? `<p class="meta" role="status">${t("gate.helpSent")}</p>` : `<button type="button" class="link" data-action="help">${icon("users", { size: 20 })}${t("gate.help")}</button>`}`
    : decision === "tukang" ? `${dueLine("gate.due", { when: stampOf(o.due.tukang), h: ORDER.approveHours.tukang })}
<p class="meta">${t("gate.tukangWaiting")}</p>`
      : canPayDeposit(o) ? dueLine("order.payBefore", { when: stampOf(o.due.deposit), h: ORDER.depositHours }) : "";
  return `<section class="surface sunk sec" data-agree${["owner", "tukang"].includes(decision) ? ` data-gate data-step="${decision}"` : ""}>
<ul class="lines">
${line(esc(x.name), agreeTag(Boolean(a.tukang)))}
${line(t("sc.you"), agreeTag(Boolean(a.owner), esc(tf("sc.notYetQuiz", { n }))))}
</ul>
${a.tukang ? `<p class="meta">${esc(tf("gate.approved.tukang", { when: stampOf(a.tukang.at) }))}</p>` : ""}
${a.owner ? `<p class="meta">${esc(tf("gate.approved.owner", { when: stampOf(a.owner.at) }))}</p>` : ""}
${a.owner && a.tukang ? "" : `<p class="meta">${esc(tf("sc.agreeLead", { n }))}</p>`}
${step}
${flashLine(o.id)}
</section>`;
};

// Mini house of the job: the deal's trade, else the tukang's main trade.
export const houseOf = (o, x, lg = true) => miniHouse(o.deal?.trade || mainTrade(x)?.id, lg);
// "Sen, 23 Nov–Sel, 24 Nov" (one day: just that day).
export const whenOf = (o) => {
  const sch = o.scope.schedule;
  return sch.days > 1 && sch.end ? `${formatDay(sch.date)}–${formatDay(sch.end)}` : formatDay(sch.date);
};
const created = (x) => `<p class="callout sec" role="status"><strong>${t("order.newTitle")}</strong> ${esc(tf("order.newText", { name: firstName(x.name) }))}</p>`;

// The bar while the both-parties gate is open (K-09, presentation only; the
// state machine in lib/order.js is unchanged): who is still to approve, and
// that the deposit button comes after both. No disabled button.
const gateWait = (o, x) => {
  const tk = getRole() === "tukang";
  const a = o.approvals;
  const mine = tk ? a.tukang : a.owner;
  const theirs = tk ? a.owner : a.tukang;
  const other = tk ? t("gate.theOwner") : firstName(x.name);
  // Both approved: only the homeowner pays; the tukang waits for the deposit.
  const key = mine && theirs ? "gate.wait.deposit" : !mine && !theirs ? "gate.wait.youAnd" : !mine ? "gate.wait.you" : "gate.wait.other";
  const n = Number(!a.tukang) + Number(!a.owner);
  return `<span class="gate-wait" role="status" data-gate-wait="${n}">${icon("clock", { size: 20 })}<span><strong>${esc(tf(key, { other }))}</strong><span class="meta d-block">${t(n ? "gate.waitThen" : "gate.waitPay")}</span></span></span>`;
};

const scopeView = (o, x, fresh) => {
  const decision = decisionOf(o);
  const ok = canPayDeposit(o);
  const name = firstName(x.name);
  return `${backLink("#/orders", "posted.backToOrders")}
<div class="hrow">${houseOf(o, x)}<div class="grow"><h1>${t("sc.title")}</h1><p class="meta">${esc(tf("sc.lead", { name }))}</p></div></div>
${fresh ? created(x) : ""}
${scopeWork(o.scope)}
${moneySurface(o, name)}
${agreeSurface(o, x, decision)}
<div class="callout bad sec" data-no-dp><p>${t("bypass.noDp")}</p>${bypassWarning({ plain: true })}</div>
<p class="foot">${t("sc.cancelFree")}</p>
${cancelSheet(o)}
<div class="bar">
<span class="sum"><span class="meta">${t("sc.total")}</span><span class="price">${rupiah(o.total)}</span></span>
${ok && getRole() !== "tukang" ? `<button type="button" class="btn block" data-action="to-escrow">${icon("wallet", { size: 20 })}${esc(tf("order.payDeposit", { amount: rupiah(o.escrow.deposit) }))}</button>` : gateWait(o, x)}
</div>`;
};

// ---- Order detail (after the deposit) -----------------------------------------

// Work steps live on the completion screen (spec completion-review). After the
// deposit and in a dispute the chat stays the main action; while working,
// submitted or paid the completion / review link is.
const WORK_LINK = { HELD: ["hammer", "work.toStart"], IN_PROGRESS: ["camera", "work.toSubmit"], SUBMITTED: ["clipboard-list", "work.toCheck"], NEGOSIASI: ["message-circle", "work.toCheck"], DISPUTED: ["info", "work.toDispute"] };
// RESOLVED_*: the mediator decided the last stage (spec p12-residuals R7); the job has ended.
export const DONE = ["RELEASED", "PAID", "RETENSI_DITAHAN", "RESOLVED_RELEASE", "RESOLVED_SPLIT", "RESOLVED_REFUND"];
export const workIsMain = (s) => ["IN_PROGRESS", "SUBMITTED", "NEGOSIASI", ...DONE].includes(s);

// The 5-step money path (mockup order-detail.html .steps): which step each escrow state is on.
const PATH_AT = { DRAFT: 0, MENUNGGU_DEPOSIT: 1, HELD: 2, IN_PROGRESS: 2, SUBMITTED: 3, NEGOSIASI: 3, DISPUTED: 3, RELEASED: 4, RETENSI_DITAHAN: 4, PAID: 5, RESOLVED_RELEASE: 5, RESOLVED_SPLIT: 5, RESOLVED_REFUND: 5 };
export const moneyPath = (o, x) => {
  const at = PATH_AT[o.escrow.state];
  if (at === undefined) return "";
  const name = firstName(x.name);
  const label = (i) => esc(tf("path." + (i + 1), { name, amount: rupiah(o.escrow.deposit) }));
  return `<ol class="steps" data-path="${at}">${[0, 1, 2, 3, 4].map((i) => `<li${i < at ? ' class="done"' : i === at ? ' class="now" aria-current="step"' : ""}><span class="dot">${i < at ? icon("check", { size: 16 }) : i + 1}</span><div><b>${label(i)}</b></div></li>`).join("")}</ol>`;
};

// The open stage (spec leaderboard-escrow B2-B5): which one, and whether it is funded.
const stageLine = (o) => {
  if (!hasStages(o) || !["HELD", "IN_PROGRESS"].includes(o.escrow.state)) return "";
  const c = currentStage(o);
  if (!c || (o.stages.length < 2 && isFunded(o, c.no))) return "";
  const key = !isFunded(o, c.no) ? "st.lineUnfunded" : c.proof ? "st.lineProof" : c.startedAt ? "st.lineWorking" : "st.lineFunded";
  return `<p class="meta" data-stage-line="${c.no}">${icon("layers", { size: 16 })} ${esc(tf(key, { n: c.no, of: o.stages.length, amount: rupiah(c.amount) }))}</p>`;
};

const workCard = (o) => {
  const s = o.escrow.state;
  const reviewOpen = o.reviews?.state === "hidden";
  const [ic, key] = DONE.includes(s) ? ["star", reviewOpen ? "work.toReview" : "work.toReviews"] : WORK_LINK[s];
  const href = DONE.includes(s) && o.reviews ? `#/review/${esc(o.id)}` : `#/complete/${esc(o.id)}`;
  return `<section class="surface sec" data-work="${esc(s)}">
<div class="hrow"><h2 class="grow">${t("work.title")}</h2>${sim()}</div>
<p><strong>${t("work.es." + s)}</strong></p>
${stageLine(o)}
${s === "SUBMITTED" && o.completion ? dueLine("cp.autoAt", { when: stampOf(o.completion.autoReleaseAt) }) : ""}
${o.retention ? retentionLine(o) : ""}
<p class="meta">${t("work.note")}</p>
<a class="btn ${workIsMain(s) ? "" : "tonal "}block" href="${href}">${icon(ic, { size: 20 })}${t(key)}</a>
${["PAID", "RETENSI_DITAHAN"].includes(s) && o.reviews ? `<a class="btn quiet block" href="#/complete/${esc(o.id)}">${icon("shield-check", { size: 20 })}${t("work.toHandover")}</a>` : ""}
</section>`;
};

let coDraft = { id: null, photos: [] };

const coItem = (o, c) => {
  const actions = [];
  if (c.status === "noted") actions.push(`<button type="button" class="btn tonal sm" data-co="approve" data-id="${c.id}">${t("co.oneTap")}</button>`);
  if (c.status === "proposed" && c.by === "tukang") actions.push(`<button type="button" class="btn tonal sm" data-co="approve" data-id="${c.id}">${t("co.approve")}</button>`);
  if (c.status === "approved") actions.push(`<button type="button" class="btn tonal sm" data-co="fund" data-id="${c.id}">${esc(tf("co.fund", { amount: rupiah(c.price + c.fee) }))} ${sim()}</button>`);
  if (["noted", "proposed"].includes(c.status) && c.by === "tukang") actions.push(`<button type="button" class="btn quiet sm" data-co="reject" data-id="${c.id}">${t("co.reject")}</button>`);
  const basis = c.basis?.code ? tf("co.basisAhsp", { code: c.basis.code, vol: c.basis.volume }) : c.basis?.days ? tf("co.basisDays", { days: c.basis.days }) : t("co.basisNone");
  return `<li class="co" data-co-id="${c.id}" data-co-status="${c.status}" data-co-kind="${c.kind}">
<div class="ln"><strong>${esc(c.description)}</strong><span class="price">${rupiah(c.price)}</span></div>
<p class="meta">${esc(basis)}${c.unverified ? ` · ${t("ahsp.unverified")}` : ""}</p>
<p class="meta">${esc(tf("co.feeLine", { fee: rupiah(c.fee), topup: rupiah(c.price + c.fee) }))}</p>
<p class="meta">${esc(tf("co.meta", { min: c.minutes, by: t("offer.by." + c.by) }))}${c.deMinimis ? ` · ${t("co.deMinimis")}` : ""}</p>
<p class="chips-row"><span class="ctag">${t("co.status." + c.status)}</span>${c.kind === "safety" ? ` <span class="ctag warn">${t("co.kind.safety")}</span>` : ""}</p>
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
  return `<section class="surface sec" data-change-orders>
<h2>${t("co.title")}</h2>
<p class="meta">${esc(tf("co.capLine", { used: rupiah(committed(o)), cap: rupiah(capOf(o.deal)) }))}</p>
${paused ? `<p class="callout warn sec" role="status" data-paused>${esc(tf("co.paused", { when: stampOf(o.pause.until) }))}</p>` : ""}
${o.changeOrders.length ? `<ul class="co-list">${o.changeOrders.map((c) => coItem(o, c)).join("")}</ul>` : `<p class="meta">${t("co.none")}</p>`}
${open ? `<details class="layer">
<summary>${icon("chevron-right", { size: 20, cls: "chev" })}<strong>${t("co.newTitle")}</strong> ${sim()}</summary>
<form class="layer-body" data-co-form novalidate>
<p class="meta">${esc(tf("co.newLeadSystem", { rp: rupiah(ORDER.changeOrders.deMinimisRupiah), min: ORDER.changeOrders.deMinimisMinutes }))}</p>
<fieldset class="group"><legend><h3>${t("co.kind")}</h3></legend>
${radioOption({ group: "kind", value: "normal", checked: true, title: t("co.kind.normal") })}
${radioOption({ group: "kind", value: "safety", title: t("co.kind.safety"), desc: esc(tf("co.kind.safetyText", { h: ORDER.changeOrders.safetyPauseHours })) })}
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
<label class="btn quiet block photo-pick">${icon("camera", { size: 20 })}${t("co.photo")}<input class="photo-input" type="file" accept="image/*" capture="environment" data-co-photo></label>
<button type="submit" class="btn tonal block">${t("co.submit")}</button>
</form>
</details>` : ""}
${rejected ? `<button type="button" class="btn quiet block" data-action="scope-stop" data-co-id="${esc(rejected.id)}">${t("co.scopeStop")}</button>
<p class="meta">${t("co.scopeStopNote")}</p>` : ""}
${flashLine(o.id + ":co")}
</section>`;
};

export const ENDED = ["CANCELLED", "REFUNDED", "EXPIRED", "LINGKUP_TIDAK_DAPAT_DILAKSANAKAN"];
const endedCard = (o) => {
  const c = o.cancel;
  const s = o.escrow.state;
  if (!ENDED.includes(s)) return "";
  const why = c?.reason ? t("order.ended." + c.reason) : s === "EXPIRED" ? t("order.ended.expired") : t("order.ended.owner");
  return `<section class="callout sec" role="status" data-ended>
<strong>${t("order.ended.title")}</strong><p>${esc(why)}</p>
${c && c.forfeit > 0 ? `<p>${esc(tf("order.ended.split", { refund: rupiah(c.refund), team: rupiah(c.team), platform: rupiah(c.platform) }))}</p>` : c?.refund > 0 ? `<p>${esc(tf("order.ended.refund", { refund: rupiah(c.refund) }))}</p>` : `<p>${t("order.ended.free")}</p>`}
${c?.strike ? `<p>${t("order.ended.strike")}</p>
<p data-ladder-step="${ladderStep(c.strike)}">${t("order.ended.ladder." + ladderStep(c.strike))}</p>` : ""}
<p>${t("order.ended.lockFree")}</p>
</section>`;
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
  return `<button type="button" class="btn quiet block" data-open-sheet="cancel-sheet">${t("order.cancel.open")}</button>
${sheet({ id: "cancel-sheet", title: t("order.cancel.title"), text, confirmLabel: t("order.cancel.confirm"), cancelLabel: t("common.back"), action: "cancel-order", danger: true })}`;
};

// The one decision of the order screen (spec flow-simplification R1.3).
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

// A change order that waits for the homeowner, as the decision surface.
const changeDecision = (o) => {
  const c = o.changeOrders.find(ownerTurn);
  return `<section class="surface sec" data-decision-co="${c.id}">
<h2>${t("co.waitTitle")}</h2>
<ul class="co-list">${coItem(o, c)}</ul>
${flashLine(o.id + ":co")}
</section>`;
};

// "Pilihan lain": everything that is not this screen's decision, one tap deeper.
const moreLayer = (o, decision, { money = false } = {}) => {
  const matFlash = flash.id === o.id + ":mat" ? flash.key : "";
  const body = [
    // The money screen shows no Scope (its header carries the order id; the order screen is one tap back).
    money ? "" : scopeWork(o.scope, { title: t("sc.title") }),
    decision === "change" ? "" : changeCard(o),
    materialsCard(o, decision === "materials" ? "" : matFlash),
    !money && canFund(o) ? `<a class="link" href="#/escrow/${esc(o.id)}">${icon("wallet", { size: 20 })}${t("order.toEscrow")}</a>` : "",
    decision === "ended" ? "" : cancelSheet(o),
  ].filter(Boolean).join("\n");
  return layer(t("order.more"), body, { key: "order-more", open: Boolean((flash.id === o.id + ":co" && flash.key && decision !== "change") || (matFlash && decision !== "materials")) });
};

// Order detail (mockup order-detail.html). Options (pages/escrow.js): back,
// money: "Rincian uang" open + the money-screen lines; decide: the money
// screen's own decision (deposit / next stage), replacing the order decision;
// paid: the deposit-recorded line.
export const detailView = (o, x, { fresh = false, back = backLink("#/orders", "posted.backToOrders"), money = false, decide = "", paid = false } = {}) => {
  const s = o.escrow.state;
  const decision = decisionOf(o);
  const card = decide || {
    ended: () => endedCard(o),
    deposit: () => "",
    owner: () => "",
    tukang: () => "",
    change: () => changeDecision(o),
    materials: () => materialsDecision(o, flash.id === o.id + ":mat" ? flash.key : ""),
    payout: () => payoutCard(o, x, { primary: true, flash: flash.id === o.id + ":pf" ? flash.key : "" }),
    work: () => workCard(o),
  }[decision]();
  const none = !decide && (decision === "ended" || (decision === "work" && !workIsMain(s)));
  const chatMain = !decide && decision === "work" && !workIsMain(s);
  const when = whenOf(o);
  return `${back}
<div class="hrow">${houseOf(o, x)}<div class="grow"><h1>${esc(shortTask(o.scope.tasks[0]))}</h1><p class="meta">${esc(`${x.name} · ${when}`)}</p></div></div>
<p class="chips-row"><span class="ctag brand" data-es="${esc(s)}">${t("es." + s)}</span>${o.lock ? `<span class="ctag">${t("order.locked")}</span>` : ""}</p>
${fresh ? created(x) : ""}
${paid ? `<p class="callout sec" role="status"><strong>${t("escrow.paidTitle")}</strong> ${esc(tf("escrow.paidText", { name: firstName(x.name) }))}</p>` : ""}
<section class="surface sec" data-held-card>
<div class="hrow"><h2 class="grow">${t("escrow.title")}</h2>${sim()}</div>
<p class="price">${rupiah(moneyView(o).heldNow)}</p>
<p class="meta">${t(money ? "escrow.notReal" : "sim.noMoney")}</p>
${moneyPath(o, x)}
</section>
${card}
${PRE.includes(s) ? `<div class="callout bad sec" data-no-dp>${bypassWarning({ plain: true })}</div>` : ""}
${moneyLayer(o, { open: money })}
${moreLayer(o, decision, { money })}
<div class="bar">
<span class="sum">${none ? `<span class="meta" data-no-decision>${t("od.none")}</span>` : `<span class="meta">${t("sc.total")}</span><span class="price">${rupiah(o.total)}</span>`}</span>
<a class="btn ${chatMain ? "" : "tonal "}block" href="#/chat/${esc(o.id)}">${icon("message-circle", { size: 20 })}${t("order.toChat")}</a>
</div>`;
};

export const missing = (ic = "clipboard-list") => `${backLink("#/orders", "posted.backToOrders")}<section class="surface sec" data-missing>${icon(ic, { size: 32 })}
<h2>${t("booked.missingTitle")}</h2><p class="meta">${t("booked.missingText")}</p>
<a class="btn block" href="#/orders">${t("booked.cta")}</a></section>`;

export const render = (route = {}) => {
  const b = getBooking(route.id);
  const x = b && byId(b.tukangId);
  if (!b || !x) return missing();
  if (flash.id && !flash.id.startsWith(b.id)) flash = { id: null, key: "" };
  if (!isOrder(b)) return legacy(b, x);
  const fresh = route.query?.new === "1";
  return PRE.includes(b.escrow.state) ? scopeView(b, x, fresh) : detailView(b, x, { fresh });
};

const say = (id, r, prefix = "gate.err.") => {
  flash = r.ok ? { id: null, key: "" } : { id, key: prefix + r.error };
};

const MINE = ["scope-stop", "payout-update", "help", "quiz-reset", "to-escrow"];
export const mount = (root, rerender, route = {}) => {
  const id = route.id;
  root.querySelectorAll("[data-action]").forEach((btn) => btn.addEventListener("click", () => {
    const a = btn.dataset.action;
    // The money screen (pages/escrow.js) mounts this too and handles its own actions.
    if (!MINE.includes(a)) return;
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
    co.querySelectorAll("label.ro input").forEach((inp) => inp.addEventListener("change", () => co.querySelectorAll('input[name="kind"]').forEach((r) => r.closest("label").classList.toggle("on", r.checked))));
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
    mat.querySelectorAll("label.ro input").forEach((inp) => inp.addEventListener("change", () => mat.querySelectorAll('input[name="kind"]').forEach((r) => r.closest("label").classList.toggle("on", r.checked))));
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
