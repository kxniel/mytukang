// Booking confirmation, Direction C scope screen (mockup c-full scope.html):
// the Lingkup, the money, the approval rows, then "Ya, pesan" in the sticky
// bar (the one decision). Payment and escrow are SIMULATIONS.
// Booking creates an order (spec booking-chat A1): the deal, the Scope of Work
// and the rules are frozen; the deposit waits until both parties approve.
// From a job (?post=) or Cari (?date=) the booking takes that date and the job
// days, and is refused when the tukang is not free on one of them (calendar
// lock, spec find-tukang A6). Holiday and emergency rates show before booking (E1-E3).
// Money (Keputusan Final v1.1 A-05..A-07, §2.1): the real platform fee and
// the total the homeowner pays are shown here and frozen by the booking.
// "Tawar harga" (§3.4, G-04) happens HERE, before the tukang is chosen: the
// team wage offered stays within the traffic light against the median (never
// below 70%); the tukang accepts by approving the Scope; nothing re-plans later.
import { byId } from "../data/tukang.js";
import { ORDER, MATCHING } from "../lib/config.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { createOrder, bookOrder, orderContext, ownerIdNow, offerBounds, teamSplit } from "../lib/order.js";
import { scopeWork, moneySurface, agreeTag, line } from "../components/scope-card.js";
import { miniHouse } from "../components/mini-house.js";
import { mainTrade } from "../lib/search.js";
import { quizFor } from "../lib/scope.js";
import { bypassWarning } from "../components/chat-message.js";
import { getPost, canContinue, canBook } from "../lib/posting.js";
import { jobById } from "../data/catalog.js";
import { matchCtx } from "../lib/interest.js";
import { jobFor, jobDays, statusOn } from "../lib/matching/index.js";
import { holidayNotice } from "./search.js";
import { esc, rupiah, formatDay, firstName, stampOf } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "book.title";
// Header title (mockup scope.html "Pesan Budi"); the offer screen is "Tawar harga".
export const title = (route = {}) => {
  const x = byId(route.id);
  if (!x) return t("book.title");
  return route.query?.step === "offer" ? t("offer.title") : tf("worker.bookName", { name: firstName(x.name) });
};
// The sticky .bar (design §10.1); the offer screen has none: its one button is in the form.
export const hasBar = (route = {}) => route.query?.step !== "offer" && Boolean(byId(route.id));

// The same booking target (job / date) with or without the offer step.
const queryOf = (route = {}, extra = {}) => {
  const q = { ...route.query, ...extra };
  delete q.step;
  if (extra.step) q.step = extra.step;
  const s = Object.entries(q).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&");
  return s ? "?" + s : "";
};
export const offerHref = (route) => `#/book/${encodeURIComponent(route.id || "")}${queryOf(route, { step: "offer" })}`;
export const bookHref = (route) => `#/book/${encodeURIComponent(route.id || "")}${queryOf(route)}`;

// What the booking is for: the job (date, days, skill) or the Cari date.
const target = (x, route = {}, now = Date.now()) => {
  const post = route.query?.post ? getPost(route.query.post) : null;
  const job = post ? jobFor(post, { today: matchCtx(now).today }) : null;
  const skill = post ? (jobById(post.job)?.skills || []).find((k) => x.skills.includes(k)) : undefined;
  // "Listrik mati" (EL-01, §3.8): a Tier 2 electrical job, booked from #/power-out.
  const certified = route.query?.job === "power_out" && x.skills.includes("electrical");
  if (certified) return { post: null, date: route.query?.date, days: 1, skill: "electrical", trade: "electrical", job: "power_out" };
  return { post, date: job ? job.date : route.query?.date, days: job ? job.days : undefined, skill };
};

// The homeowner's "Tawar harga" on this screen (a team wage), per tukang + job.
let offer = { key: "", amount: null, error: "", shown: null };
const keyOf = (x, route) => `${x.id}|${route.query?.post || ""}|${route.query?.date || ""}`;
const offerOf = (x, route) => (offer.key === keyOf(x, route) ? offer.amount : null);

// Draft order shown on screen; the same function builds the record that is saved.
export const draft = (x, now = Date.now(), route = {}) => {
  const g = target(x, route, now);
  const ownerId = ownerIdNow(now);
  return createOrder({ tukang: x, now, post: g.post, date: g.date, days: g.days, skill: g.skill, ownerId, offer: offerOf(x, route), ctx: orderContext(ownerId, { tukangId: x.id, now }), trade: g.trade || null, job: g.job || null });
};

// Days of the booking on which the tukang is not free (Libur, homecoming, Bekerja, booked).
export const busyDays = (b, x, now = Date.now()) => {
  const ctx = matchCtx(now);
  return jobDays(b.date, b.days).filter((d) => statusOn(x, d, ctx) !== "available");
};

// "Tukang Rp… · Kenek Rp…" under the wage field (K-10): the typed number is the
// TEAM wage; each person's part follows the deal's split (lib/order.js teamSplit).
const splitText = (deal, amount) => {
  const parts = teamSplit(deal, amount);
  if (!parts) return "";
  const n = { tukang: deal.persons.filter((p) => p.role === "tukang").length, kenek: deal.persons.filter((p) => p.role === "kenek").length };
  const seen = { tukang: 0, kenek: 0 };
  return esc(`${t("offer.split")}: ${parts.map((p) => `${t("offer.role." + p.role)}${n[p.role] > 1 ? " " + ++seen[p.role] : ""} ${rupiah(p.wage)}`).join(" · ")}`);
};

// The price-offer screen (spec flow-simplification R1.2): one decision, the
// team wage offered, within the rate light (G-04, D-01..D-06).
const offerView = (x, route, now) => {
  const d = draft(x, now, route).deal;
  const bounds = offerBounds(d);
  if (!bounds) return `${backLink(esc(bookHref(route)), "common.back")}<p class="callout sec" role="note">${t("offer.err.bounds")}</p>`;
  const mine = offer.key === keyOf(x, route) ? offer : { amount: null, error: "", shown: null };
  return `${backLink(esc(bookHref(route)), "common.back")}
<p class="meta">${esc(tf("offer.leadShort", { name: firstName(x.name), min: rupiah(bounds.min), max: rupiah(bounds.max) }))}</p>
<form class="surface sec" data-offer-form novalidate>
<label class="label" for="offer-amount">${t("offer.amountWage")}</label>
<input class="input" id="offer-amount" name="amount" type="number" inputmode="numeric" min="${bounds.min}" max="${bounds.max}" step="1000" value="${mine.shown != null ? mine.shown : (mine.amount || d.teamWage)}" aria-describedby="offer-split" required>
<p class="meta" id="offer-split" aria-live="polite" data-offer-split>${splitText(d, mine.shown != null ? mine.shown : (mine.amount || d.teamWage))}</p>
<p class="small">${t(d.persons.some((p) => p.role === "kenek") ? "offer.splitNote" : "offer.splitNoteOne")}</p>
<p class="meta">${esc(tf("offer.median", { median: rupiah(bounds.median), pct: ORDER.offer.minPct }))}</p>
${mine.error ? `<p class="error" role="alert">${t(mine.error)}</p>` : ""}
<button type="submit" class="btn block">${t("offer.apply")}</button>
</form>`;
};

// Direction C scope screen (mockup c-full scope.html), before the order exists:
// head, "Yang dikerjakan", "Uang", the approval rows, the no-DP warning, the
// free-cancel line, then the sticky bar with "Ya, pesan" (bookOrder unchanged).
export const render = (route = {}, now = Date.now()) => {
  const x = byId(route.id);
  if (x && route.query?.step === "offer") return offerView(x, route, now);
  if (!x) return `${backLink("#/home")}<section class="surface sec" data-not-found>
<h2>${t("worker.notFoundTitle")}</h2><p class="meta">${t("worker.notFoundText")}</p>
<a class="btn block" href="#/search">${t("orders.cta")}</a></section>`;
  const b = draft(x, now, route);
  const g = target(x, route, now);
  const blocked = g.post && !canContinue(g.post);
  const busy = busyDays(b, x, now);
  const name = firstName(x.name);
  const back = g.post ? backLink("#/posted/" + esc(g.post.id), "worker.backToMatches") : g.job === "power_out" ? backLink("#/power-out", "po.back") : backLink("#/worker/" + esc(x.id), "book.back");
  // Tier 2 booking (EL-05, D-13): the NIDI/SLO warning and the emergency rate, shown before booking.
  const tier2 = g.job === "power_out" ? `<section class="callout warn sec" role="note" data-tier2><strong>${t("po.book.title")}</strong>
<p>${esc(tf("po.book.emergency", { pct: MATCHING.emergencyPct, amount: rupiah(Math.round((b.rate * MATCHING.emergencyPct) / 100)) }))}</p>
<p>${t("po.in.nidi")}</p></section>` : "";
  const d = b.deal;
  const bounds = offerBounds(d);
  // "Tawar harga" is its own screen (one decision there); here only the link
  // and, when an offer is applied, the line that says so.
  const offerLink = bounds ? `${d.offer ? `<p class="meta" data-offer-on="${d.offer}">${esc(tf("offer.applied", { amount: rupiah(d.offer) }))}</p>` : ""}<a class="link" href="${esc(offerHref(route))}" data-offer-link>${icon("wallet", { size: 20 })}${t("offer.title")}</a>` : "";
  const stop = d.blocked === "barred" ? tf("book.blocked.barred", { name, when: stampOf(d.barredUntil) }) : d.blocked ? t("book.blocked." + d.blocked) : null;
  const n = quizFor(b.scope).length;
  return `${back}
<div class="hrow">${miniHouse(g.trade || d.trade || mainTrade(x)?.id, true)}<div class="grow"><h1>${t("sc.title")}</h1><p class="meta">${esc(tf("sc.lead", { name }))}</p></div></div>
${holidayNotice(jobDays(b.date, b.days), b.rate)}
${tier2}
${scopeWork(b.scope, {
    rows: line(`<span class="meta">${t("book.location")}</span>`, esc(t("book.locationText"))),
    note: `<p class="meta">${t(g.post ? "book.dateFromJob" : g.date ? "book.dateChosen" : "book.dateNote")}</p>`,
  })}
${moneySurface(b, name, { after: offerLink })}
<section class="surface sunk sec" data-agree>
<ul class="lines">
${line(esc(x.name), agreeTag(false))}
${line(t("sc.you"), agreeTag(false, esc(tf("sc.notYetQuiz", { n }))))}
</ul>
<p class="meta">${esc(tf("sc.agreeLead", { n }))}</p>
</section>
<div class="callout bad sec" data-no-dp><p>${t("bypass.noDp")}</p>${bypassWarning({ plain: true })}</div>
<p class="foot">${t("sc.cancelFree")}</p>
<div class="bar">
${blocked || busy.length || stop
  ? `<span class="sum"><span class="meta" role="alert">${esc(stop || (blocked ? t(canBook(g.post) ? "worker.mismatchFirst" : "posted.notPriced") : tf("book.notFree", { name, day: formatDay(busy[0]) })))}</span></span>
<a class="btn" href="${g.post ? "#/posted/" + esc(g.post.id) : "#/search"}">${t(g.post ? "worker.toJob" : "book.otherTukang")}</a>`
  : `<span class="sum"><span class="meta">${t("sc.total")}</span><span class="price">${rupiah(d.buyerPrice)}</span></span>
<button type="button" class="btn" data-action="confirm-booking">${t("book.confirm")}</button>`}
</div>`;
};

export const mount = (root, _rerender, route = {}) => {
  const btn = root.querySelector('[data-action="confirm-booking"]');
  const x = byId(route.id);
  const form = root.querySelector("[data-offer-form]");
  // The per-person line follows every keystroke.
  const amountField = form?.querySelector("#offer-amount");
  if (amountField && x) {
    const deal = draft(x, Date.now(), route).deal;
    amountField.addEventListener("input", () => {
      const out = form.querySelector("[data-offer-split]");
      if (out) out.innerHTML = splitText(deal, amountField.value);
    });
  }
  if (form && x) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = form.querySelector("#offer-amount").value.trim();
    const amount = Math.round(Number(raw));
    const bounds = offerBounds(draft(x, Date.now(), { ...route, query: { ...route.query } }).deal);
    const typed = raw !== "" && Number.isInteger(amount);
    const out = bounds && typed && (amount < bounds.min || amount > bounds.max);
    const ok = bounds && typed && !out;
    // K-07: an empty field is not an error state; the warning appears only
    // for a typed value that is actually out of range, and that value stays
    // in the field next to the warning. Only a valid offer is ever stored.
    offer = { key: keyOf(x, route), amount: ok ? amount : offerOf(x, route), shown: out ? amount : null, error: out ? "offer.err.bounds" : "" };
    if (ok) location.hash = bookHref(route);
    else _rerender();
  });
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
    const o = bookOrder({ tukang: x, postId: g.post?.id, date: g.date, days: g.days, skill: g.skill, offer: offerOf(x, route), trade: g.trade || null, job: g.job || null });
    if (!o) {
      _rerender();
      return;
    }
    offer = { key: "", amount: null, error: "", shown: null };
    location.hash = "#/booking/" + o.id + "?new=1";
  });
};
