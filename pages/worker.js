// Worker profile, customer view, Direction C (mockup c-full worker-profile.html).
// The blocks come from components/tukang-profile.js profileView (the same
// component as the tukang's own view in Akun). Primary action, in the sticky
// bar: "Pesan {name}", which opens the booking sheet: book at this rate, or
// "Tawar harga" (the offer screen of pages/book.js, brief §4.3). Shows the work
// area by kecamatan only, never a home address.
import { byId } from "../data/tukang.js";
import { profileView } from "../components/tukang-profile.js";
import { mountSheets } from "../components/sheet.js";
import { icon } from "../components/icons.js";
import { getPost, canBook, canContinue } from "../lib/posting.js";
import { esc, rupiah, firstName, stampOf } from "../lib/format.js";
import { getBookings } from "../lib/booking.js";
import { ladderOf, isBarred, strikesFor } from "../lib/strikes.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "worker.title";
export const hasBar = true;

export const backLink = (href, key = "common.back") =>
  `<a class="link back" href="${href}">${icon("arrow-left", { size: 20 })}${t(key)}</a>`;

const notFound = () => `${backLink("#/home")}
<section class="surface sec" data-not-found>
<h2>${t("worker.notFoundTitle")}</h2>
<p class="meta">${t("worker.notFoundText")}</p>
<a class="btn block" href="#/search">${t("orders.cta")}</a>
</section>`;

// B-27: a neutral line while the strike ladder bars new jobs (no strike detail shown).
const barredLine = (x, now = Date.now()) => {
  const l = ladderOf(strikesFor(getBookings(), x.id), now);
  return isBarred(l, now) ? `<p class="callout sec" data-barred>${esc(tf("worker.barred", { when: stampOf(l.barUntil) }))}</p>` : "";
};

// The booking target the page received (job, published post, Cari date), with or without the offer step.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const bookTarget = (x, query = {}, step = "") => {
  const q = [
    ISO.test(query.date || "") && "date=" + query.date,
    query.post && "post=" + encodeURIComponent(query.post),
    query.job && "job=" + encodeURIComponent(query.job),
    step && "step=" + step,
  ].filter(Boolean).join("&");
  return `#/book/${encodeURIComponent(x.id)}${q ? "?" + q : ""}`;
};

// The booking sheet (components/sheet.js markup): two rows, then close.
const bookSheet = (x, query) => `<div class="sheet-wrap" id="book-sheet" hidden>
<div class="sheet-scrim" data-close-sheet></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="book-sheet-title">
<h2 id="book-sheet-title">${esc(tf("worker.bookName", { name: firstName(x.name) }))}</h2>
<ul class="lines">
<li><a class="link grow" href="${esc(bookTarget(x, query))}" data-book-rate>${t("worker.sheet.book")}</a>${icon("chevron-right", { size: 20 })}</li>
<li><a class="link grow" href="${esc(bookTarget(x, query, "offer"))}" data-book-offer>${t("offer.title")}</a>${icon("chevron-right", { size: 20 })}</li>
</ul>
<button type="button" class="btn quiet block" data-close-sheet>${t("common.cancel")}</button>
</div>
</div>`;

export const render = (route = {}) => {
  const x = byId(route.id);
  if (!x) return notFound();
  const query = route.query || {};
  // Opened from the matches of a published job: Back returns to them.
  const post = query.post && getPost(query.post);
  const blocked = post && !canContinue(post);
  return `${post ? backLink("#/posted/" + esc(post.id), "worker.backToMatches") : backLink("#/home")}
${profileView(x, { standing: barredLine(x), date: ISO.test(query.date || "") ? query.date : "" })}
<div class="bar">
${blocked
  ? `<span class="sum"><span class="meta">${t(canBook(post) ? "worker.mismatchFirst" : "worker.surveyFirst")}</span></span>
<a class="btn" href="#/posted/${esc(post.id)}">${t(canBook(post) ? "worker.toJob" : "worker.toSurvey")}</a>`
  : `<span class="sum"><span class="price">${rupiah(x.dailyRate)}</span><span class="meta">${t("worker.fromPerDay")}</span></span>
<button type="button" class="btn" data-open-sheet="book-sheet" aria-haspopup="dialog">${esc(tf("worker.bookName", { name: firstName(x.name) }))}</button>`}
</div>
${blocked ? "" : bookSheet(x, { ...query, post: post ? post.id : "" })}`;
};

export const mount = (root) => mountSheets(root, () => {});
