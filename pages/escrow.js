// Escrow screen (spec booking-chat D2, E1-E5): SIMULASI, never a real bank
// escrow. Shows the state, the amounts, the deposit button (enabled only when
// BOTH parties approved the scope), the ledger with idempotency keys and the
// audit log of every transition.
import { byId } from "../data/tukang.js";
import { getOrder, canPayDeposit, payDepositNow, remainingOf } from "../lib/order.js";
import { sumOf } from "../lib/escrow/index.js";
import { ORDER } from "../lib/config.js";
import { stateTag } from "./booking.js";
import { backLink } from "./worker.js";
import { icon } from "../components/icons.js";
import { pumpkin } from "../components/halloween.js";
import { esc, rupiah, stampOf, firstName } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

// The detail layer of the deposit (spec role-clarity C2): terms allowed, explained under the title.
export const detailScreen = true;
export const titleKey = "escrow.screenTitle";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const row = (k, v, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${k}</dt><dd>${v}</dd></div>`;
const PATH = ["DRAFT", "MENUNGGU_DEPOSIT", "HELD", "IN_PROGRESS", "SUBMITTED", "RELEASED", "PAID"];

let error = { id: null, key: "" };

const steps = (state) => {
  const at = PATH.indexOf(state);
  return `<ol class="es-steps">${PATH.map((s, i) => `<li class="${i < at ? "past" : i === at ? "now" : ""}"${i === at ? ' aria-current="step"' : ""}>${icon(i <= at ? "circle-check" : "circle-dot", { size: 16 })}<span>${t("es." + s)}</span></li>`).join("")}</ol>
${at < 0 ? `<p>${stateTag(state)}</p>` : ""}`;
};

export const render = (route = {}) => {
  const o = getOrder(route.id);
  const x = o && byId(o.tukangId);
  if (!o || !x) return `<div class="card empty">${icon("wallet", { size: 32 })}
<h2>${t("booked.missingTitle")}</h2><p class="meta">${t("booked.missingText")}</p>
<a class="btn" href="#/orders">${t("booked.cta")}</a></div>`;
  const e = o.escrow;
  const ok = canPayDeposit(o);
  const fresh = route.query?.paid === "1" && e.state === "HELD";
  const out = sumOf(e, "release") + sumOf(e, "refund") + sumOf(e, "forfeit_team") + sumOf(e, "forfeit_platform");
  return `${backLink("#/booking/" + esc(o.id), "escrow.back")}
<h1>${t("escrow.screenTitle")} ${sim()}</h1>
<p class="sim-note">${t("escrow.notReal")}</p>
${fresh ? `<section class="card success" role="status"><div class="success-mark">${pumpkin(64, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 32 })}</span></div>
<h2>${t("escrow.paidTitle")}</h2><p class="meta">${esc(tf("escrow.paidText", { name: firstName(x.name) }))}</p></section>` : ""}
<section class="card">
<h2>${t("escrow.statusTitle")}</h2>
${steps(e.state)}
<dl class="rows">
${row(t("scope.price.total"), `<span class="nowrap">${rupiah(o.total)}</span>`)}
${row(t("scope.price.deposit"), `<span class="nowrap">${rupiah(e.deposit)}</span>`)}
${row(`<strong>${t("escrow.heldNow")}</strong>`, `<strong class="price nowrap">${rupiah(e.held)}</strong>`, "total")}
${row(t("escrow.remaining"), `<span class="nowrap">${rupiah(remainingOf(o))}</span>`)}
${out ? row(t("escrow.out"), `<span class="nowrap">${rupiah(out)}</span>`) : ""}
</dl>
<p class="meta">${t("escrow.partner")}</p>
</section>
${["DRAFT", "MENUNGGU_DEPOSIT"].includes(e.state) ? `<section class="card escrow">
<h2>${t("order.depositTitle")}</h2>
${ok ? `<p class="meta with-ic">${icon("clock", { size: 16 })}${esc(tf("order.payBefore", { when: stampOf(o.due.deposit), h: ORDER.depositHours }))}</p>` : `<p class="meta with-ic" role="note">${icon("lock", { size: 16 })}${t("order.depositLocked")}</p>`}
<button type="button" class="btn block" data-action="pay"${ok ? "" : " disabled"} aria-disabled="${!ok}">${icon(ok ? "wallet" : "lock", { size: 20 })}${esc(tf("order.payDeposit", { amount: rupiah(e.deposit) }))}</button>
${error.id === o.id && error.key ? `<p class="error" role="alert">${t(error.key)}</p>` : ""}
</section>` : `<a class="btn block" href="#/chat/${esc(o.id)}">${icon("message-circle", { size: 20 })}${t("order.toChat")}</a>`}
<section class="card">
<h2>${t("escrow.ledgerTitle")}</h2>
${e.ledger.length ? `<ul class="es-ledger">${e.ledger.map((m) => `<li><div class="ln"><strong>${t("es.move." + m.kind)}</strong><span class="nowrap">${rupiah(m.amount)}</span></div>
<p class="meta">${esc(stampOf(m.at))} · <span class="mono">${esc(m.key)}</span></p></li>`).join("")}</ul>` : `<p class="meta">${t("escrow.ledgerEmpty")}</p>`}
<p class="meta">${t("escrow.idempotent")}</p>
</section>
<section class="card">
<h2>${t("escrow.logTitle")}</h2>
<ol class="es-log">${e.log.map((l) => `<li><strong>${esc(tf("escrow.logLine", { from: t("es." + l.from), to: t("es." + l.to) }))}</strong>
<p class="meta">${esc(tf("escrow.logBy", { by: t("es.by." + l.by), when: stampOf(l.at) }))}</p></li>`).join("") || `<li class="meta">${t("escrow.logEmpty")}</li>`}</ol>
</section>`;
};

export const mount = (root, rerender, route = {}) => {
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
