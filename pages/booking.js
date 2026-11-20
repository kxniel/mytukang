// Order screen (spec booking-chat): the frozen deal, the Scope of Work, the
// dual-approval gate (tukang SIMULASI + homeowner with 3 questions), the
// deposit button (disabled until BOTH approve), then work steps and change
// orders after the deposit, and cancellation. Older bookings (no escrow state
// machine) keep the earlier success screen.
import { byId } from "../data/tukang.js";
import { getBooking, startWork, handover } from "../lib/booking.js";
import {
  isOrder, canPayDeposit, bothApproved, cancelPreview, remainingOf, approveTukangNow, approveOwnerNow, requestHelpNow,
  cancelOrderNow, proposeChangeNow, approveChangeNow, fundChangeNow, rejectChangeNow,
} from "../lib/order.js";
import { retentionLine } from "../components/handover.js";
import { capOf, committed } from "../lib/change-order.js";
import { quizFor } from "../lib/scope.js";
import { ORDER } from "../lib/config.js";
import { avatar } from "../components/tukang-card.js";
import { backLink } from "./worker.js";
import { scopeCard } from "../components/scope-card.js";
import { sheet, mountSheets } from "../components/sheet.js";
import { icon } from "../components/icons.js";
import { pumpkin, peekGhost } from "../components/halloween.js";
import { esc, rupiah, formatDay, formatTime, firstName, stampOf } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "booked.title";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const row = (k, v, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${k}</dt><dd>${v}</dd></div>`;

export const stateTag = (state) => `<span class="tag es-${esc(state.toLowerCase())}">${icon("shield-check", { size: 16 })}${t("es." + state)}</span>`;

// Feedback of the last action on this screen (an i18n key), cleared on leave.
let flash = { id: null, key: "" };
let quiz = { id: null, answers: {}, tried: false };

const legacy = (b, x) => {
  const when = `${formatDay(b.date)}, ${formatTime(b.start)}`;
  return `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("booked.title")}</h1>
<p class="lead">${esc(tf("booked.text", { name: firstName(x.name), when }))}</p>
</section>
<section class="card">
<div class="phead">${avatar(x.name)}<div class="body"><h3>${esc(x.name)}</h3><p class="meta">${esc(tr("skill", b.skill))} · ${esc(when)}</p></div>
<span class="tag ok">${icon("circle-check", { size: 16 })}${t("status." + b.status)}</span></div>
<dl class="rows">${row(t("book.total"), `<strong class="price nowrap">${rupiah(b.total)}</strong>`)}</dl>
</section>
<section class="card escrow">
<h2>${t("escrow.title")} ${sim()}</h2>
<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("escrow.held", { amount: rupiah(b.escrow.held) }))}</strong></p>
<p class="meta">${t("booked.next")}</p>
<p class="sim-note">${t("escrow.notReal")}</p>
</section>
<section class="card work-state">
<h2>${t("work.title")} ${sim()}</h2>
<p><strong>${t("work.state." + b.status)}</strong></p>
<p class="meta">${t("work.note")}</p>
${b.status === "active" ? `<button type="button" class="btn tonal block" data-action="start-work">${icon("hammer", { size: 20 })}${t("work.start")}</button>` : ""}
${b.status === "in_progress" ? `<button type="button" class="btn tonal block" data-action="handover">${icon("circle-check", { size: 20 })}${t("work.handover")}</button>` : ""}
</section>
<a class="btn block" href="#/orders">${t("booked.cta")}</a>
<a class="btn block outline" href="#/home">${t("booked.home")}</a>`;
};

// ---- Gate -------------------------------------------------------------------

const approvedLine = (party, a) => `<p class="with-ic ok-text">${icon("circle-check", { size: 20 })}<strong>${esc(tf("gate.approved." + party, { when: stampOf(a.at) }))}</strong></p>`;

const quizForm = (o) => {
  const qs = quizFor(o.scope);
  const mine = quiz.id === o.id ? quiz : { answers: {}, tried: false };
  const label = (q, v) => (q.id === "price" ? rupiah(Number(v)) : t(`gate.q.${q.id}.${v}`));
  return `<form data-quiz novalidate>
<p class="meta">${t("gate.quizLead")}</p>
${qs.map((q, i) => {
    const wrong = mine.tried && mine.answers[q.id] !== q.correct;
    return `<fieldset class="group quiz-q" data-q="${q.id}">
<legend><h3>${esc(tf("gate.qn", { n: i + 1, q: q.id === "included" ? tf("gate.q.included", { item: t("scope.no." + q.item) }) : t("gate.q." + q.id) }))}</h3></legend>
${q.options.map((v) => `<label class="opt${mine.answers[q.id] === v ? " on" : ""}"><input type="radio" name="${q.id}" value="${esc(v)}"${mine.answers[q.id] === v ? " checked" : ""}><span class="body"><strong>${esc(label(q, v))}</strong></span></label>`).join("")}
${wrong ? `<p class="error" role="alert">${t("gate.why." + q.id)}</p>` : ""}
</fieldset>`;
  }).join("")}
<button type="submit" class="btn tonal block">${icon("circle-check", { size: 20 })}${t("gate.ownerApprove")}</button>
</form>`;
};

const gateCard = (o, x) => {
  const a = o.approvals;
  const draft = o.escrow.state === "DRAFT";
  return `<section class="card gate" data-gate>
<h2>${icon("shield-check", { size: 24 })}${t("gate.title")}</h2>
<p class="meta">${t("gate.lead")}</p>
<h3>${esc(tf("gate.tukang", { name: firstName(x.name) }))}</h3>
${a.tukang ? approvedLine("tukang", a.tukang) : `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("gate.due", { when: stampOf(o.due.tukang), h: ORDER.approveHours.tukang }))}</p>
${draft ? `<button type="button" class="btn tonal block" data-action="approve-tukang">${icon("hammer", { size: 20 })}${t("gate.simTukang")} ${sim()}</button>` : ""}`}
<h3>${t("gate.owner")}</h3>
${a.owner ? approvedLine("owner", a.owner) : `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("gate.due", { when: stampOf(o.due.owner), h: ORDER.approveHours.owner }))}</p>
${draft ? quizForm(o) : ""}`}
${o.help ? `<p class="sim-note" role="status">${t("gate.helpSent")}</p>` : `<button type="button" class="btn outline block" data-action="help">${icon("users", { size: 20 })}${t("gate.help")}</button>`}
${flash.id === o.id && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : ""}
</section>`;
};

const depositCard = (o) => {
  const ok = canPayDeposit(o);
  return `<section class="card escrow">
<h2>${t("order.depositTitle")} ${sim()}</h2>
<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("order.depositAmount", { amount: rupiah(o.escrow.deposit) }))}</strong></p>
<p class="meta">${esc(o.escrow.full ? t("scope.price.full") : t("scope.price.rule"))}</p>
${ok ? `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("order.payBefore", { when: stampOf(o.due.deposit), h: ORDER.depositHours }))}</p>` : `<p class="meta with-ic" role="note">${icon("lock", { size: 16 })}${t("order.depositLocked")}</p>`}
<button type="button" class="btn block" data-action="to-escrow"${ok ? "" : " disabled"} aria-disabled="${!ok}">${icon(ok ? "wallet" : "lock", { size: 20 })}${esc(tf("order.payDeposit", { amount: rupiah(o.escrow.deposit) }))}</button>
<p class="sim-note">${t("escrow.notReal")}</p>
</section>`;
};

const heldCard = (o) => `<section class="card escrow">
<h2>${t("escrow.title")} ${sim()}</h2>
<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("escrow.held", { amount: rupiah(o.escrow.held) }))}</strong></p>
<dl class="rows">
${row(t("escrow.remaining"), `<span class="nowrap">${rupiah(remainingOf(o))}</span>`)}
</dl>
<a class="btn tonal block" href="#/escrow/${esc(o.id)}">${icon("wallet", { size: 20 })}${t("order.toEscrow")}</a>
</section>`;

// Work steps live on the completion screen (spec completion-review). After the
// deposit and in a dispute the chat stays the main action; while working,
// submitted or paid the completion / review link is.
const WORK_LINK = { HELD: ["hammer", "work.toStart"], IN_PROGRESS: ["camera", "work.toSubmit"], SUBMITTED: ["clipboard-list", "work.toCheck"], DISPUTED: ["info", "work.toDispute"] };
export const workIsMain = (s) => ["IN_PROGRESS", "SUBMITTED", "RELEASED", "PAID"].includes(s);

const workCard = (o) => {
  const s = o.escrow.state;
  const reviewOpen = o.reviews?.state === "hidden";
  const [ic, key] = s === "PAID" || s === "RELEASED" ? ["star", reviewOpen ? "work.toReview" : "work.toReviews"] : WORK_LINK[s];
  const href = (s === "PAID" || s === "RELEASED") && o.reviews ? `#/review/${esc(o.id)}` : `#/complete/${esc(o.id)}`;
  return `<section class="card work-state">
<h2>${t("work.title")} ${sim()}</h2>
<p><strong>${t("work.es." + s)}</strong></p>
${s === "SUBMITTED" && o.completion ? `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("cp.autoAt", { when: stampOf(o.completion.autoReleaseAt) }))}</p>` : ""}
${o.retention ? retentionLine(o) : ""}
<p class="meta">${t("work.note")}</p>
<a class="btn ${workIsMain(s) ? "" : "tonal "}block" href="${href}">${icon(ic, { size: 20 })}${t(key)}</a>
${s === "PAID" && o.reviews ? `<a class="btn outline block" href="#/complete/${esc(o.id)}">${icon("shield-check", { size: 20 })}${t("work.toHandover")}</a>` : ""}
</section>`;
};

const coItem = (o, c) => {
  const actions = [];
  if (c.status === "noted") actions.push(`<button type="button" class="btn tonal" data-co="approve" data-id="${c.id}">${t("co.oneTap")}</button>`);
  if (c.status === "proposed" && c.by === "tukang") actions.push(`<button type="button" class="btn tonal" data-co="approve" data-id="${c.id}">${t("co.approve")}</button>`);
  if (c.status === "approved") actions.push(`<button type="button" class="btn tonal" data-co="fund" data-id="${c.id}">${esc(tf("co.fund", { amount: rupiah(c.price) }))} ${sim()}</button>`);
  if (["noted", "proposed"].includes(c.status) && c.by === "tukang") actions.push(`<button type="button" class="btn outline" data-co="reject" data-id="${c.id}">${t("co.reject")}</button>`);
  return `<li class="co" data-co-id="${c.id}" data-co-status="${c.status}">
<div class="ln"><strong>${esc(c.description)}</strong><span class="nowrap price">${rupiah(c.price)}</span></div>
<p class="meta">${esc(tf("co.meta", { min: c.minutes, by: t("offer.by." + c.by) }))}${c.deMinimis ? ` · ${t("co.deMinimis")}` : ""}</p>
<p><span class="tag">${t("co.status." + c.status)}</span></p>
${actions.length ? `<div class="actions">${actions.join("")}</div>` : ""}
</li>`;
};

const changeCard = (o) => {
  const open = ["HELD", "IN_PROGRESS"].includes(o.escrow.state);
  if (!open && !o.changeOrders.length) return "";
  return `<section class="card change-orders">
<h2>${icon("pencil", { size: 24 })}${t("co.title")}</h2>
<p class="meta">${esc(tf("co.capLine", { used: rupiah(committed(o)), cap: rupiah(capOf(o.deal)) }))}</p>
${o.changeOrders.length ? `<ul class="co-list">${o.changeOrders.map((c) => coItem(o, c)).join("")}</ul>` : `<p class="meta">${t("co.none")}</p>`}
${open ? `<details class="co-new">
<summary><strong>${t("co.newTitle")}</strong> ${sim()}</summary>
<form data-co-form novalidate>
<p class="meta">${esc(tf("co.newLead", { rp: rupiah(ORDER.changeOrders.deMinimisRupiah), min: ORDER.changeOrders.deMinimisMinutes }))}</p>
<label class="label" for="co-desc">${t("co.desc")}</label>
<input class="input" id="co-desc" name="desc" type="text" maxlength="200" required>
<label class="label" for="co-price">${t("co.price")}</label>
<input class="input" id="co-price" name="price" type="number" inputmode="numeric" min="1000" step="1000" required>
<label class="label" for="co-min">${t("co.minutes")}</label>
<input class="input" id="co-min" name="minutes" type="number" inputmode="numeric" min="0" step="5" required>
<button type="submit" class="btn tonal block">${t("co.submit")}</button>
</form>
</details>` : ""}
${flash.id === o.id + ":co" && flash.key ? `<p class="error" role="alert">${t(flash.key)}</p>` : ""}
</section>`;
};

const endedCard = (o) => {
  const c = o.cancel;
  const s = o.escrow.state;
  if (!["CANCELLED", "REFUNDED", "EXPIRED"].includes(s)) return "";
  const why = c?.reason ? t("order.ended." + c.reason) : s === "EXPIRED" ? t("order.ended.expired") : t("order.ended.owner");
  return `<section class="card warn-card" role="status">${icon("info")}<div class="body">
<strong>${t("order.ended.title")}</strong><p class="meta">${esc(why)}</p>
${c && c.forfeit > 0 ? `<p class="meta">${esc(tf("order.ended.split", { refund: rupiah(c.refund), team: rupiah(c.team), platform: rupiah(c.platform) }))}</p>` : `<p class="meta">${t("order.ended.free")}</p>`}
<p class="meta">${t("order.ended.lockFree")}</p>
</div></section>`;
};

const cancelSheet = (o) => {
  const p = cancelPreview(o, Date.now());
  if (!p) return "";
  const text = p.paid
    ? esc(tf(p.forfeit ? "order.cancel.split" : "order.cancel.fullRefund", { refund: rupiah(p.refund), team: rupiah(p.team), platform: rupiah(p.platform), forfeit: rupiah(p.forfeit) }))
    : esc(t("order.cancel.free"));
  return `<button type="button" class="btn outline block" data-open-sheet="cancel-sheet">${t("order.cancel.open")}</button>
${sheet({ id: "cancel-sheet", title: t("order.cancel.title"), text, confirmLabel: t("order.cancel.confirm"), cancelLabel: t("common.back"), action: "cancel-order", danger: true })}`;
};

const orderView = (o, x, fresh) => {
  const s = o.escrow.state;
  const pre = s === "DRAFT" || s === "MENUNGGU_DEPOSIT";
  const head = fresh ? `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("order.newTitle")}</h1>
<p class="lead">${esc(tf("order.newText", { name: firstName(x.name) }))}</p>
</section>` : `${backLink("#/orders", "posted.backToOrders")}
<h1>${t("order.title")}</h1>`;
  return `${head}
<section class="card">
<div class="phead">${avatar(x.name)}<div class="body"><h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("skill", o.skill))} · ${esc(formatDay(o.date))}, ${esc(formatTime(o.start))}</p></div></div>
<p class="tags">${stateTag(s)}${o.lock ? `<span class="tag">${icon("calendar", { size: 16 })}${t("order.locked")}</span>` : ""}</p>
<dl class="rows">
${row(`<strong>${t("scope.price.total")}</strong>`, `<strong class="price nowrap">${rupiah(o.total)}</strong>`, "total")}
${row(t("scope.price.deposit"), `<span class="nowrap">${rupiah(o.escrow.deposit)}</span>`)}
</dl>
</section>
${endedCard(o)}
${pre ? gateCard(o, x) : ""}
${scopeCard(o.scope, { open: s === "DRAFT" })}
${pre ? depositCard(o) : ""}
${["HELD", "IN_PROGRESS", "SUBMITTED", "RELEASED", "PAID"].includes(s) ? heldCard(o) : ""}
${["HELD", "IN_PROGRESS", "SUBMITTED", "DISPUTED", "RELEASED", "PAID"].includes(s) ? workCard(o) : ""}
${changeCard(o)}
<a class="btn block${pre || workIsMain(s) ? " tonal" : ""}" href="#/chat/${esc(o.id)}">${icon("message-circle", { size: 20 })}${t("order.toChat")}</a>
${cancelSheet(o)}`;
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
    if (a === "start-work") startWork(id);
    if (a === "handover") handover(id);
    if (a === "approve-tukang") say(id, approveTukangNow(id));
    if (a === "help") requestHelpNow(id);
    if (a === "to-escrow") {
      location.hash = "#/escrow/" + id;
      return;
    }
    rerender();
  }));
  const form = root.querySelector("[data-quiz]");
  if (form) {
    form.addEventListener("change", (e) => {
      if (e.target.name) quiz = { id, answers: { ...(quiz.id === id ? quiz.answers : {}), [e.target.name]: e.target.value }, tried: false };
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const answers = Object.fromEntries(["price", "included", "extra"].map((k) => [k, form.querySelector(`input[name="${k}"]:checked`)?.value]));
      const r = approveOwnerNow(id, answers);
      quiz = { id, answers, tried: !r.ok };
      say(id, r);
      rerender();
    });
  }
  const co = root.querySelector("[data-co-form]");
  if (co) co.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = proposeChangeNow(id, {
      by: "tukang", description: co.querySelector("#co-desc").value, price: Math.round(Number(co.querySelector("#co-price").value)), minutes: Number(co.querySelector("#co-min").value),
    });
    say(id + ":co", r, "co.err.");
    rerender();
  });
  root.querySelectorAll("[data-co]").forEach((btn) => btn.addEventListener("click", () => {
    const c = btn.dataset.id;
    const r = btn.dataset.co === "approve" ? approveChangeNow(id, c, "owner") : btn.dataset.co === "fund" ? fundChangeNow(id, c) : rejectChangeNow(id, c, "owner");
    say(id + ":co", r, "co.err.");
    rerender();
  }));
  mountSheets(root, (action) => {
    if (action === "cancel-order") cancelOrderNow(id);
    rerender();
  });
};

export { bothApproved };
