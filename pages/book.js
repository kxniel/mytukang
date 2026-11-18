// Booking confirmation (hero screen): one clear question with every detail,
// then "Ya, pesan" (sticky primary). Payment and escrow are SIMULATIONS.
import { byId } from "../data/tukang.js";
import { BOOKING, FEES } from "../lib/config.js";
import { avatar, ratingLine } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { makeBooking, saveBooking } from "../lib/booking.js";
import { statsFor } from "../lib/profile.js";
import { esc, rupiah, formatDay, formatTime, firstName } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "book.title";
export const hasCta = true;

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const row = (label, value, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${label}</dt><dd>${value}</dd></div>`;

// Draft shown on screen; the same function builds the record that is saved.
export const draft = (x, now = Date.now()) => makeBooking(x, { now });

export const render = (route = {}, now = Date.now()) => {
  const x = byId(route.id);
  if (!x) return `${backLink("#/home")}<div class="card empty">${icon("search", { size: 32 })}
<h2>${t("worker.notFoundTitle")}</h2><p class="meta">${t("worker.notFoundText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a></div>`;
  const b = draft(x, now);
  const skill = tr("skill", b.skill);
  const day = formatDay(b.date);
  const time = formatTime(b.start);
  const days = b.days === 1 ? t("hp.day") : tf("hp.days", { n: b.days });
  return `${backLink("#/worker/" + esc(x.id), "book.back")}
<h1>${t("book.title")}</h1>
<p class="lead">${esc(tf("book.question", { name: firstName(x.name), skill, rate: rupiah(b.rate), day, time }))}</p>

<section class="card">
<div class="phead">
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("role", x.role))} · ${esc(skill)}</p>
${ratingLine(statsFor(x))}
</div>
</div>
<dl class="rows">
${row(t("book.date"), `<strong>${esc(day)}</strong>`)}
${row(t("book.start"), `<strong class="nowrap">${esc(time)}</strong>`)}
${row(t("book.length"), esc(days))}
${row(t("book.location"), esc(t("book.locationText")))}
</dl>
<p class="meta with-ic">${icon("calendar", { size: 16 })}${t("book.dateNote")}</p>
</section>

<section class="card">
<h2>${t("book.priceTitle")}</h2>
<dl class="rows">
${row(t("tp.rate"), `<span class="nowrap">${rupiah(b.rate)}${t("card.perDay")}</span>`)}
${row(esc(tf("book.subtotal", { days })), `<span class="nowrap">${rupiah(b.total)}</span>`)}
${row(t("book.fee"), `<span class="meta">${FEES.platformFeePercent == null ? t("book.feeUndecided") : esc(FEES.platformFeePercent + "%")}</span>`)}
${row(`<strong>${t("book.total")}</strong>`, `<strong class="price nowrap">${rupiah(b.total)}</strong>`, "total")}
</dl>
</section>

<section class="card escrow">
<h2>${t("escrow.title")} ${sim()}</h2>
<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("escrow.held", { amount: rupiah(b.escrow.held) }))}</strong></p>
<p class="meta">${t("home.protectText")}</p>
<p class="sim-note">${t("escrow.notReal")}</p>
</section>

<section class="card">
<h2>${t("book.rulesTitle")}</h2>
<ul class="checks">
<li>${icon("check", { size: 20 })}<span>${t("book.ruleScope")}</span></li>
<li>${icon("check", { size: 20 })}<span>${esc(tf("book.ruleCancel", { h: BOOKING.fullRefundHours }))}</span></li>
<li>${icon("message-circle", { size: 20 })}<span>${t("book.ruleChat")}</span></li>
</ul>
</section>

<div class="sticky-cta">
<div class="cta-sum"><span class="meta">${t("book.total")}</span><strong>${rupiah(b.total)}</strong></div>
<button type="button" class="btn" data-action="confirm-booking">${t("book.confirm")}</button>
</div>`;
};

export const mount = (root, _rerender, route = {}) => {
  const btn = root.querySelector('[data-action="confirm-booking"]');
  const x = byId(route.id);
  if (!btn || !x) return;
  btn.addEventListener("click", () => {
    btn.disabled = true;
    const b = saveBooking(draft(x));
    location.hash = "#/booking/" + b.id;
  });
};
