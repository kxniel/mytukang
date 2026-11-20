// Booking confirmation (hero screen): one clear question with every detail,
// then "Ya, pesan" (sticky primary). Payment and escrow are SIMULATIONS.
// Booking creates an order (spec booking-chat A1): the deal, the Scope of Work
// and the rules are frozen; the deposit waits until both parties approve.
// From a job (?post=) or Cari (?date=) the booking takes that date and the job
// days, and is refused when the tukang is not free on one of them (calendar
// lock, spec find-tukang A6). Holiday and emergency rates show before booking (E1-E3).
import { byId } from "../data/tukang.js";
import { FEES, ORDER } from "../lib/config.js";
import { avatar, ratingLine } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { createOrder, bookOrder } from "../lib/order.js";
import { scopeCard } from "../components/scope-card.js";
import { getPost, canContinue } from "../lib/posting.js";
import { jobById } from "../data/catalog.js";
import { matchCtx } from "../lib/interest.js";
import { jobFor, jobDays, statusOn } from "../lib/matching/index.js";
import { holidayNotice } from "./search.js";
import { statsFor } from "../lib/profile.js";
import { esc, rupiah, formatDay, formatTime, firstName } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "book.title";
export const hasCta = true;

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const row = (label, value, cls = "") => `<div${cls ? ` class="${cls}"` : ""}><dt>${label}</dt><dd>${value}</dd></div>`;

// What the booking is for: the job (date, days, skill) or the Cari date.
const target = (x, route = {}, now = Date.now()) => {
  const post = route.query?.post ? getPost(route.query.post) : null;
  const job = post ? jobFor(post, { today: matchCtx(now).today }) : null;
  const skill = post ? (jobById(post.job)?.skills || []).find((k) => x.skills.includes(k)) : undefined;
  return { post, date: job ? job.date : route.query?.date, days: job ? job.days : undefined, skill };
};

// Draft order shown on screen; the same function builds the record that is saved.
export const draft = (x, now = Date.now(), route = {}) => {
  const g = target(x, route, now);
  return createOrder({ tukang: x, now, post: g.post, date: g.date, days: g.days, skill: g.skill });
};

// Days of the booking on which the tukang is not free (Libur, mudik, Bekerja, booked).
export const busyDays = (b, x, now = Date.now()) => {
  const ctx = matchCtx(now);
  return jobDays(b.date, b.days).filter((d) => statusOn(x, d, ctx) !== "available");
};

export const render = (route = {}, now = Date.now()) => {
  const x = byId(route.id);
  if (!x) return `${backLink("#/home")}<div class="card empty">${icon("search", { size: 32 })}
<h2>${t("worker.notFoundTitle")}</h2><p class="meta">${t("worker.notFoundText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a></div>`;
  const b = draft(x, now, route);
  const g = target(x, route, now);
  const blocked = g.post && !canContinue(g.post);
  const busy = busyDays(b, x, now);
  const skill = tr("skill", b.skill);
  const day = formatDay(b.date);
  const time = formatTime(b.start);
  const days = b.days === 1 ? t("hp.day") : tf("hp.days", { n: b.days });
  const back = g.post ? backLink("#/posted/" + esc(g.post.id), "worker.backToMatches") : backLink("#/worker/" + esc(x.id), "book.back");
  return `${back}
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
<p class="meta with-ic">${icon("calendar", { size: 16 })}${t(g.post ? "book.dateFromJob" : g.date ? "book.dateChosen" : "book.dateNote")}</p>
</section>

${holidayNotice(jobDays(b.date, b.days), b.rate)}

<section class="card">
<h2>${t("book.priceTitle")}</h2>
<dl class="rows">
${b.deal.source === "rate" ? `${row(t("tp.rate"), `<span class="nowrap">${rupiah(b.rate)}${t("card.perDay")}</span>`)}
${row(esc(tf("book.subtotal", { days })), `<span class="nowrap">${rupiah(b.total)}</span>`)}` : row(t("scope.price.source"), esc(t("scope.source." + b.deal.source)))}
${row(t("book.fee"), `<span class="meta">${FEES.platformFeePercent == null ? t("book.feeUndecided") : esc(FEES.platformFeePercent + "%")}</span>`)}
${row(`<strong>${t("book.total")}</strong>`, `<strong class="price nowrap">${rupiah(b.total)}</strong>`, "total")}
</dl>
<p class="meta with-ic">${icon("lock", { size: 16 })}${t("book.priceLocked")}</p>
</section>

<section class="card escrow">
<h2>${t("escrow.title")} ${sim()}</h2>
<p class="escrow-state">${icon("lock", { size: 20 })}<strong>${esc(tf("order.depositAmount", { amount: rupiah(b.escrow.deposit) }))}</strong></p>
<p class="meta">${esc(b.escrow.full ? t("scope.price.full") : t("scope.price.rule"))}</p>
<p class="meta">${t("home.protectText")}</p>
<p class="sim-note">${t("escrow.notReal")}</p>
</section>

${scopeCard(b.scope)}

<section class="card">
<h2>${t("book.rulesTitle")}</h2>
<ul class="checks">
<li>${icon("check", { size: 20 })}<span>${t("book.ruleScope")}</span></li>
<li>${icon("shield-check", { size: 20 })}<span>${esc(tf("book.ruleGate", { tukang: ORDER.approveHours.tukang, owner: ORDER.approveHours.owner, pay: ORDER.depositHours }))}</span></li>
<li>${icon("check", { size: 20 })}<span>${esc(tf("book.ruleCancel2", { h: ORDER.cancel.freeHours }))}</span></li>
<li>${icon("message-circle", { size: 20 })}<span>${t("book.ruleChat")}</span></li>
</ul>
</section>

<div class="sticky-cta">
${blocked || busy.length
  ? `<p class="meta with-ic" role="alert">${icon("lock", { size: 16 })}${esc(blocked ? t("worker.mismatchFirst") : tf("book.notFree", { name: firstName(x.name), day: formatDay(busy[0]) }))}</p>
<a class="btn" href="${g.post ? "#/posted/" + esc(g.post.id) : "#/search"}">${t(g.post ? "worker.toJob" : "book.otherTukang")}</a>`
  : `<div class="cta-sum"><span class="meta">${t("book.total")}</span><strong>${rupiah(b.total)}</strong></div>
<button type="button" class="btn" data-action="confirm-booking">${t("book.confirm")}</button>`}
</div>`;
};

export const mount = (root, _rerender, route = {}) => {
  const btn = root.querySelector('[data-action="confirm-booking"]');
  const x = byId(route.id);
  if (!btn || !x) return;
  btn.addEventListener("click", () => {
    btn.disabled = true;
    const b = draft(x, Date.now(), route);
    // Checked again at the moment of booking: never a double booking.
    if (busyDays(b, x).length) {
      _rerender();
      return;
    }
    const g = target(x, route);
    const o = bookOrder({ tukang: x, postId: g.post?.id, date: g.date, days: g.days, skill: g.skill });
    location.hash = "#/booking/" + o.id + "?new=1";
  });
};
