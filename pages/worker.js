// Worker profile, customer view (hero screen). Primary action, sticky:
// "Pesan tukang ini". Shows work area by city only, never a home address.
import { byId } from "../data/tukang.js";
import { avatar, ratingLine, priceBadge, verifiedTag, availTag } from "../components/tukang-card.js";
import { domicileRank } from "../lib/standing.js";
import { rankBadge } from "../components/rank.js";
import { icon } from "../components/icons.js";
import { plateLabel } from "../components/match-card.js";
import { isVerified, statsFor, rateStale } from "../lib/profile.js";
import { mainTrade } from "../lib/search.js";
import { getPost, canBook, canContinue } from "../lib/posting.js";
import { stateOf } from "../lib/availability.js";
import { esc, rupiah, formatDate, formatTime, stampOf } from "../lib/format.js";
import { getBookings } from "../lib/booking.js";
import { ladderOf, isBarred, strikesFor } from "../lib/strikes.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "worker.title";
export const hasCta = true;

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

export const backLink = (href, key = "common.back") =>
  `<a class="link back" href="${href}">${icon("arrow-left", { size: 20 })}${t(key)}</a>`;

const notFound = () => `${backLink("#/home")}
<div class="card empty">
${icon("search", { size: 32 })}
<h2>${t("worker.notFoundTitle")}</h2>
<p class="meta">${t("worker.notFoundText")}</p>
<a class="btn" href="#/search">${t("orders.cta")}</a>
</div>`;

const row = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;

// B-27: a neutral line while the strike ladder bars new jobs (no strike detail shown).
const barredLine = (x, now = Date.now()) => {
  const l = ladderOf(strikesFor(getBookings(), x.id), now);
  return isBarred(l, now) ? `<p class="meta with-ic" data-barred>${icon("info", { size: 16 })}${esc(tf("worker.barred", { when: stampOf(l.barUntil) }))}</p>` : "";
};

export const render = (route = {}) => {
  const x = byId(route.id);
  if (!x) return notFound();
  const s = statsFor(x);
  const rank = domicileRank(x);
  const trade = mainTrade(x);
  const works = x.portfolio || [];
  const refs = (x.references || []).filter((r) => r.confirmed).length;
  // Opened from the matches of a published job: Back returns to them.
  const post = route.query?.post && getPost(route.query.post);
  return `${post ? backLink("#/posted/" + esc(post.id), "worker.backToMatches") : backLink("#/home")}
<section class="card hero">
<div class="phead">
${avatar(x.name, "lg")}
<div class="body">
<h1>${esc(x.name)}</h1>
<p class="meta">${esc(tr("role", x.role))}${trade ? ` · ${esc(t("trade." + trade.id))}` : ""}</p>
<p class="meta">${icon("map-pin", { size: 16 })} ${esc(plateLabel(x) || tr("city", x.city))}</p>
</div>
</div>
<p class="tags">${availTag(stateOf(x).state)}${isVerified(x) ? verifiedTag() : ""}${rankBadge(rank)}</p>
${barredLine(x)}
<dl class="stats">
<div><dt>${t("tp.rating")}</dt><dd>${ratingLine(s)}</dd></div>
<div><dt>${t("worker.reviews")}</dt><dd>${esc(s.reviewCount)}</dd></div>
</dl>
</section>

<section class="card">
<h2>${t("worker.priceTitle")}</h2>
<div class="price-line">${priceBadge(x.dailyRate)}<span class="meta" data-rate-source>${esc(tf("rate.source", { date: formatDate(x.rateUpdatedAt) }))}</span>${rateStale(x) ? ` <span class="tag warn" data-rate-stale>${t("money.unverifiedShort")}</span>` : ""}</div>
<dl class="rows">
${row(t("tp.hours"), `<span class="nowrap">${esc(formatTime(x.hours.start))}–${esc(formatTime(x.hours.end))}</span>`)}
${row(t("tp.overtime"), `<span class="nowrap">${rupiah(x.overtimeRate)}${t("card.perHour")}</span>`)}
${row(t("worker.holidayRate"), `<span class="meta">${t("worker.holidayRateText")}</span>`)}
</dl>
</section>

<section class="card">
<h2>${t("tp.workTitle")}</h2>
<p class="meta">${esc(tf("tp.skills", { n: x.skills.length }))}</p>
<ul class="chips">${x.skills.map((k) => `<li>${esc(tr("skill", k))}</li>`).join("")}</ul>
<dl class="rows">
${row(t("tp.area"), (x.areas || [x.city]).map((c) => esc(tr("city", c))).join(", "))}
</dl>
<p class="meta with-ic">${icon("lock", { size: 16 })}${t("worker.addressHidden")}</p>
</section>

<section class="card">
<h2>${t("worker.samplesTitle")}</h2>
${works.length ? `<ul class="works">${works.map((p) => `<li>
<h3>${esc(tr("portfolio.title", p.id))}</h3>
<p class="meta">${esc(formatDate(p.date))} · ${esc(tr("portfolio.note", p.id))}</p>
<p class="meta with-ic">${icon("image", { size: 16 })}${esc(tf("tp.photos", { n: p.photos || 0 }))}</p>
</li>`).join("")}</ul>` : `<p class="meta">${t("tp.portfolioEmpty")}</p>`}
<p class="meta with-ic">${icon("users", { size: 16 })}${esc(tf("worker.refs", { n: refs }))} ${sim()}</p>
</section>

<section class="card">
<h2>${t("tp.verifyTitle")} ${sim()}</h2>
<p><strong>${t("verify." + x.verification.path)}</strong></p>
<p class="meta">${t("verify." + x.verification.path + "Text")}</p>
</section>

<section class="card protect">
<span class="protect-ic">${icon("shield-check")}</span>
<div class="body">
<h3>${t("home.protectTitle")} ${sim()}</h3>
<p class="meta">${t("home.protectText")}</p>
</div>
</section>
<p class="note">${t("home.note")}</p>

<div class="sticky-cta">
${post && !canContinue(post)
  ? `<p class="meta with-ic">${icon("lock", { size: 16 })}${t(canBook(post) ? "worker.mismatchFirst" : "worker.surveyFirst")}</p>
<a class="btn" href="#/posted/${esc(post.id)}">${t(canBook(post) ? "worker.toJob" : "worker.toSurvey")}</a>`
  : `<div class="cta-sum"><span class="meta">${t("worker.from")}</span><strong>${rupiah(x.dailyRate)}${t("card.perDay")}</strong></div>
<a class="btn" href="#/book/${esc(x.id)}${post ? "?post=" + esc(post.id) : ""}">${t("worker.book")}</a>`}
</div>`;
};
