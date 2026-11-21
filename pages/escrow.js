// Money screen (spec booking-chat D2, E1-E5), Direction C: the order detail
// of pages/booking.js (mockup c-full order-detail.html) with "Rincian uang"
// open. SIMULASI, never a real bank escrow. Its own decision: the deposit
// button (enabled only when BOTH parties approved the scope) or the next
// stage's funding. The ledger with idempotency keys and the audit log of every
// transition live in the demo panel (orderDemo below).
import { byId } from "../data/tukang.js";
import { getOrder, canPayDeposit, payDepositNow, fundStageNow, simulatePayoutFailureNow, resolveDisputeNow, approveTukangNow } from "../lib/order.js";
import { mediationDueOf } from "../lib/completion.js";
import { payoutCard, failToggle } from "../components/payout.js";
import { hasStages, isFunded, nextUnfunded, fundAmountOf } from "../lib/escrow/index.js";
import { moneyView } from "../lib/completion.js";
import { ORDER, BORONGAN } from "../lib/config.js";
import { isBorongan, overrunFor } from "../lib/borongan.js";
import { isoDay } from "../lib/booking.js";
import { detailView, missing, mount as orderMount } from "./booking.js";
import { backLink } from "./worker.js";
import { icon } from "../components/icons.js";
import { layer } from "../components/summary-card.js";
import { transportRow, line } from "../components/scope-card.js";
import { esc, rupiah, stampOf, formatDate } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

// The detail layer of the deposit (spec role-clarity C2): terms allowed, explained under the title.
export const detailScreen = true;
export const titleKey = "escrow.screenTitle";
export const hasBar = (route = {}) => Boolean(getOrder(route.id) && byId(getOrder(route.id).tukangId));

const sim = () => `<span class="sim">${t("sim")}</span>`;
const PATH = ["DRAFT", "MENUNGGU_DEPOSIT", "HELD", "IN_PROGRESS", "SUBMITTED", "RELEASED", "PAID", "RETENSI_DITAHAN"];

let error = { id: null, key: "" };
const isoOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const errorLine = (id) => (error.id === id && error.key ? `<p class="error" role="alert">${t(error.key)}</p>` : "");

// The order's money view (spec leaderboard-escrow B8): held now, released so
// far, remaining (held + not yet funded) and the warranty retention as its own line.
export const moneyRows = (o) => {
  const m = moneyView(o);
  const ret = m.retentionStatus === "planned" ? t("escrow.ret.planned")
    : esc(tf(m.retentionStatus === "held" ? "escrow.ret.until" : "escrow.ret.done", { date: formatDate(isoOf(m.retentionUntil)) }));
  return `<ul class="lines" data-money>
${line(t("scope.price.total"), `<span class="price">${rupiah(m.total)}</span>`)}
${transportRow(o.deal?.transport || 0, o.deal?.transportRule, { li: true })}
${line(t("escrow.heldNow"), `<span class="price" data-m="held">${rupiah(m.heldNow)}</span>`, "total")}
${line(t("escrow.released"), `<span class="price" data-m="released">${rupiah(m.released)}</span>`)}
${line(`${t("escrow.remainingAll")}<span class="meta d-block">${esc(tf("escrow.notFunded", { amount: rupiah(m.notFunded) }))}</span>`, `<span class="price" data-m="remaining">${rupiah(m.remaining)}</span>`)}
${line(`${esc(tf("escrow.ret.title", { pct: ORDER.retentionPct }))}<span class="meta d-block">${ret}</span>`, `<span class="price" data-m="retention">${rupiah(m.retentionAmount)}</span>`)}
${overrunRow(o)}
${m.returned ? line(t("escrow.returned"), `<span class="price">${rupiah(m.returned)}</span>`) : ""}
</ul>`;
};

// Borongan overrun penalty (G-11): the rule, then what applies. Before the
// handover: what it would be if handed over today (0 inside the grace).
export const overrunRow = (o, now = Date.now()) => {
  if (!isBorongan(o)) return "";
  const R = BORONGAN.overrun;
  const rec = o.completion?.overrun || null;
  const x = rec || overrunFor(o, isoDay(now));
  const rule = tf("ov.rule", { pct: fmtPct(R.pctPerDay), grace: R.graceDays, cap: fmtPct(R.capPct), capAmount: rupiah(x.cap) });
  const state = rec ? (rec.applied ? tf("ov.applied", { days: rec.days }) : rec.amount ? tf("ov.due", { days: rec.days }) : t("ov.onTime"))
    : x.amount ? tf("ov.ifToday", { days: x.days, end: formatDate(x.endIso) }) : tf("ov.deadline", { end: formatDate(x.endIso), grace: R.graceDays });
  return line(`${t("ov.title")}<span class="meta d-block">${esc(rule)}</span><span class="meta d-block" data-overrun-state>${esc(state)}</span>`, `<span class="price" data-overrun="${rec ? rec.applied || rec.amount : 0}">${rupiah(rec ? rec.applied || rec.amount : 0)}</span>`);
};
const fmtPct = (n) => String(n).replace(".", ",");

const stageState = (o, s) => {
  if (s.state === "RETENSI_DITAHAN") return ["ok", tf("st.paidRetention", { when: stampOf(s.paidAt || s.releasedAt), amount: rupiah(s.retentionHeld) })];
  if (["RELEASED", "PAID"].includes(s.state) && s.releasedAt) return ["ok", tf("st.released", { when: stampOf(s.releasedAt) })];
  if (s.state === "DISPUTED") return ["todo", tf("st.disputed", { amount: rupiah(s.dispute?.frozen ?? s.amount) })];
  if (s.resolution) return ["ok", tf("st.resolved." + s.resolution.outcome, { tukang: rupiah(s.resolution.toTukang), refund: rupiah(s.resolution.refund), when: stampOf(s.resolution.at) })];
  if (s.state === "NEGOSIASI") return ["", t("st.negotiating")];
  if (s.payoutFailedAt) return ["todo", t("st.payoutFailed")];
  if (s.proof) return ["", t("st.proof")];
  if (s.startedAt) return ["", t("st.working")];
  if (isFunded(o, s.no)) return ["", t("st.funded")];
  return ["todo", t("st.unfunded")];
};

const sumObj = (x = {}) => Object.values(x).reduce((a, v) => a + v, 0);
// The stage's own cost composition (Final §2.10): wages, transport, materials, fee, retention.
const stageParts = (s) => {
  const parts = [[t("st.part.wages"), sumObj(s.wages)], [t("st.part.transport"), sumObj(s.transport)], [t("st.part.materials"), s.materials], [t("st.part.fee"), s.fee]].filter(([, v]) => v > 0);
  return `<p class="meta" data-stage-parts>${esc(parts.map(([k, v]) => `${k} ${rupiah(v)}`).join(" · "))}</p>
<p class="meta">${esc(tf("st.part.retention", { amount: rupiah(sumObj(s.retention)) }))}</p>`;
};

// The mediator's decision on a disputed stage (SIMULASI: the mediation team is
// not in the demo). Deadline F-12; three outcomes, each moves only this stage's money.
const mediatorCard = (o) => (o.stages || []).filter((s) => s.state === "DISPUTED").map((s) => `<section class="demo-sec" data-mediator="${s.no}">
<h3>${t("md.title")} ${sim()}</h3>
<p class="meta">${esc(tf("md.lead", { n: s.no, of: o.stages.length, amount: rupiah(s.dispute?.frozen ?? s.amount), reason: t("cp.dp.r." + (s.dispute?.reason || "other")) }))}</p>
<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("md.due", { when: stampOf(mediationDueOf(o, s.dispute?.at ?? Date.now())), days: ORDER.mediationWorkingDays[o.deal?.cls] ?? 5 }))}</p>
<p class="meta">${t("md.criteria")}</p>
<div class="actions">
<button type="button" class="btn tonal" data-md="release" data-n="${s.no}">${t("md.release")}</button>
<button type="button" class="btn tonal" data-md="split" data-n="${s.no}">${t("md.split")}</button>
<button type="button" class="btn tonal" data-md="refund" data-n="${s.no}">${t("md.refund")}</button>
</div>
<p class="meta">${t("md.kenek")}</p>
${errorLine(o.id + ":md")}
</section>`).join("");

export const canFund = (o) => hasStages(o) && ["HELD", "IN_PROGRESS"].includes(o.escrow.state) && nextUnfunded(o) !== null;

const stagesCard = (o) => {
  if (!hasStages(o)) return "";
  return `<section class="sec" data-stages="${o.stages.length}">
<h3>${t("st.title")}</h3>
<p class="meta">${t("st.lead")}</p>
<ul class="lines">${o.stages.map((s) => {
    const [cls, text] = stageState(o, s);
    return `<li data-stage="${s.no}" data-stage-state="${cls || "open"}"><div class="grow"><strong>${esc(tf("st.name", { n: s.no, of: o.stages.length }))}</strong>
${stageParts(s)}
<p class="meta">${esc(text)}</p></div><span class="price">${rupiah(s.amount)}</span></li>`;
  }).join("")}</ul>
</section>`;
};

// The money decision after the deposit: fund the next stage (A-03).
const fundCard = (o) => {
  const n = canFund(o) ? nextUnfunded(o) : null;
  if (!n) return "";
  return `<section class="surface sec" data-fund-card>
<h2>${esc(tf("st.name", { n, of: o.stages.length }))}</h2>
${o.escrow.state === "HELD" && n === 1 ? `<p class="meta" data-topup>${esc(tf("st.topupLead", { deposit: rupiah(o.escrow.deposit), stage: rupiah(o.stages[0].amount), amount: rupiah(fundAmountOf(o, 1)) }))}</p>` : `<p class="meta">${t("st.fundNote")}</p>`}
<button type="button" class="btn block" data-action="fund" data-n="${n}">${icon("wallet", { size: 20 })}${esc(tf(n === 1 ? "st.topup" : "st.fund", { n, amount: rupiah(fundAmountOf(o, n)) }))}</button>
${errorLine(o.id)}
</section>`;
};

// The deposit, before it is paid: the one button (disabled until both approved).
const depositCard = (o) => {
  const ok = canPayDeposit(o);
  return `<section class="surface sec" data-deposit-card>
<div class="hrow"><h2 class="grow">${t("order.depositTitle")}</h2>${sim()}</div>
<p class="meta">${icon(ok ? "clock" : "lock", { size: 16 })} ${ok ? esc(tf("order.payBefore", { when: stampOf(o.due.deposit), h: ORDER.depositHours })) : t("order.depositLocked")}</p>
<button type="button" class="btn block" data-action="pay"${ok ? "" : " disabled"} aria-disabled="${!ok}">${icon(ok ? "wallet" : "lock", { size: 20 })}${esc(tf("order.payDeposit", { amount: rupiah(o.escrow.deposit) }))}</button>
${errorLine(o.id)}
</section>`;
};

// Cash outside the app (A-04): the warning, inside "Rincian uang".
const cashNote = () => `<div class="callout warn sec" role="note" data-cash><p><strong>${t("cash.warning")}</strong></p><p>${t("cash.exception")}</p></div>`;

// The full escrow state list (8 states of the happy path), the current one marked.
const states = (state) => {
  const at = PATH.indexOf(state);
  return `<ul class="lines" data-states>${PATH.map((s, i) => `<li${i === at ? ' aria-current="step"' : ""}><span>${i === at ? `<strong>${t("es." + s)}</strong>` : t("es." + s)}</span>${icon(i <= at ? "circle-check" : "circle-dot", { size: 16 })}</li>`).join("")}</ul>`;
};

// "Rincian uang" (design §5): money rows (data-m hooks), stages, the state
// list and the cash warning, closed by default (open on the money screen).
export const moneyLayer = (o, { open = false } = {}) => layer(t("escrow.screenTitle"), `${moneyRows(o)}
<p class="meta">${t("escrow.partner")}</p>
${stagesCard(o)}
<h3 class="sec">${t("escrow.statusTitle")}</h3>
${states(o.escrow.state)}
${["CANCELLED", "REFUNDED", "EXPIRED"].includes(o.escrow.state) ? "" : cashNote()}`, { key: "money", open });

// Who receives a row: each person of the team by role, the store, the platform.
const toName = (o, to) => {
  const p = (o.deal?.persons || []).find((x) => x.id === to);
  if (p) return tf("es.to." + p.role, { n: to.replace(/\D/g, "") });
  return t("es.to." + to);
};

export const render = (route = {}) => {
  const o = getOrder(route.id);
  const x = o && byId(o.tukangId);
  if (!o || !x) return missing("wallet");
  const pre = ["DRAFT", "MENUNGGU_DEPOSIT"].includes(o.escrow.state);
  // This screen's own decision: the deposit, else the next stage's funding (with a failing payout next to it).
  const fund = pre ? "" : fundCard(o);
  const decide = pre ? depositCard(o) : fund ? fund + payoutCard(o, x, { surface: true }) : "";
  return detailView(o, x, { back: backLink("#/booking/" + esc(o.id), "escrow.back"), money: true, decide, paid: route.query?.paid === "1" && o.escrow.state === "HELD" });
};

// ---- Demo panel controls of one order (spec direction-c-implementation R18) ----
// The mediator decision, the payout-failure toggle, the SIMULASI tukang
// approval, and the engineering view (ledger with idempotency keys, audit log)
// live ONLY in the demo panel. They call the same lib/order transitions as
// before, so every move still writes the escrow ledger and audit log.
export const orderDemo = (id) => {
  const o = getOrder(id);
  if (!o) return null;
  const e = o.escrow;
  const html = `<section class="demo-sec" data-demo-order="${esc(o.id)}">
<h3>${t("demo.orderTitle")}</h3>
${!o.approvals?.tukang && ["DRAFT", "MENUNGGU_DEPOSIT"].includes(e.state) ? `<button type="button" class="btn tonal block" data-demo="approve-tukang">${t("gate.simTukang")}</button>` : ""}
${mediatorCard(o)}
${payoutAhead(o) ? failToggle(o) : ""}
<h3>${t("escrow.ledgerTitle")}</h3>
${e.ledger.length ? `<ul class="es-ledger">${e.ledger.map((m) => `<li><div class="ln"><strong>${t("es.move." + m.kind)}${m.to ? ` · ${esc(toName(o, m.to))}` : ""}</strong><span class="nowrap">${rupiah(m.amount)}</span></div>
<p class="meta">${esc(stampOf(m.at))} · <span class="mono">${esc(m.key)}</span></p></li>`).join("")}</ul>` : `<p class="meta">${t("escrow.ledgerEmpty")}</p>`}
<p class="meta">${t("escrow.idempotent")}</p>
<h3>${t("escrow.logTitle")}</h3>
<ol class="es-log">${e.log.map((l) => `<li><strong>${esc(tf("escrow.logLine", { from: t("es." + l.from), to: t("es." + l.to) }))}</strong>
<p class="meta">${esc(tf("escrow.logBy", { by: t("es.by." + l.by), when: stampOf(l.at) }))}</p></li>`).join("") || `<li class="meta">${t("escrow.logEmpty")}</li>`}</ol>
</section>`;
  const mount = (root, done) => {
    const a = root.querySelector('[data-demo="approve-tukang"]');
    if (a) a.addEventListener("click", () => { approveTukangNow(id); done(); });
    root.querySelectorAll("[data-md]").forEach((b) => b.addEventListener("click", () => {
      const r = resolveDisputeNow(id, Number(b.dataset.n), b.dataset.md, 0.5);
      error = r.ok ? { id: null, key: "" } : { id: id + ":md", key: "md.err." + r.error };
      done();
    }));
    const simFail = root.querySelector('[data-action="sim-fail"]');
    if (simFail) simFail.addEventListener("click", () => { simulatePayoutFailureNow(id, simFail.dataset.on === "1"); done(); });
  };
  return { html, mount };
};
export const demo = (route) => (route.id ? orderDemo(route.id) : null);

// A payout can still happen (a stage is not paid yet) and none is failing now.
const payoutAhead = (o) => hasStages(o) && ["HELD", "IN_PROGRESS", "SUBMITTED"].includes(o.escrow.state) && o.stages.some((s) => !["PAID", "RETENSI_DITAHAN"].includes(s.state) && !s.payout?.failedAt);

export const mount = (root, rerender, route = {}) => {
  // The order detail's own controls (payout update, change orders, materials, cancel).
  orderMount(root, rerender, route);
  const fund = root.querySelector('[data-action="fund"]');
  if (fund) fund.addEventListener("click", () => {
    fund.disabled = true;
    const r = fundStageNow(route.id, Number(fund.dataset.n));
    error = r.ok ? { id: null, key: "" } : { id: route.id, key: "st.err." + r.error };
    rerender();
  });
  const btn = root.querySelector('[data-action="pay"]');
  if (!btn) return;
  btn.addEventListener("click", () => {
    btn.disabled = true;
    const r = payDepositNow(route.id);
    error = r.ok ? { id: null, key: "" } : { id: route.id, key: "gate.err." + r.error };
    if (r.ok) location.hash = `#/escrow/${route.id}?paid=1`;
    else rerender();
  });
};
