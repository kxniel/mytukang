// Worker Beranda parts (spec .kiro/specs/find-tukang/ G1-G3, C1-C3; owner
// decision K-13: the Permintaan tab is merged into Beranda). The job feed:
// open jobs that I pass the hard filter for (skill, radius, availability on the
// job date, competence, calendar lock). Per job: "Saya bisa" (once per job,
// at most 10 per day) or "Tidak cocok" with a reason (never lowers P(accept)).
// While I am Libur (or on homecoming) I am hidden from matching: a notice instead.
import { jobById } from "../data/catalog.js";
import { PLACES } from "../data/places.js";
import { byId } from "../data/tukang.js";
import { MATCHING } from "../lib/config.js";
import { getProfileTukang } from "../lib/profile.js";
import { samplePosts, postTotal } from "../lib/posting.js";
import { stateOf } from "../lib/availability.js";
import { getInterest, matchCtx, sayYes, notAFit, interestsOf, recordOutcome } from "../lib/interest.js";
import { checkTukang, jobFor, usedOn, hasSaid, NOT_A_FIT_REASONS } from "../lib/matching/index.js";
import { icon } from "../components/icons.js";
import { miniHouse } from "../components/mini-house.js";
import { className } from "../components/work-class.js";
import { kmText } from "../components/match-card.js";
import { mainTrade } from "../lib/search.js";
import { sizeText, daysText } from "../components/post-text.js";
import { esc, rupiah, formatDay, stampOf } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";
import { getBookings } from "../lib/booking.js";
import { isOrder } from "../lib/order-version.js";
import { bookOrder } from "../lib/order.js";

// One C fact row (ul.lines > li; the same markup as components/scope-card.js line()).
const line = (k, v) => `<li><span>${k}</span><span>${v}</span></li>`;

// Message after a refused "Saya bisa" (shown once, on the next render).
let notice = null;

// Open jobs this tukang passes the filter for, with the matched date (and the
// distance the filter measured). The jobs are sample jobs of sample
// homeowners, never this account's own homeowner posts (spec role-clarity A2, A7).
export const feedFor = (me, now = Date.now()) => {
  const ctx = matchCtx(now);
  return samplePosts(now).filter((p) => p.status === "open").map((p) => ({ p, job: jobFor(p, { today: ctx.today }) }))
    .map((x) => ({ ...x, check: x.job ? checkTukang(me, x.job, ctx) : null }))
    .filter(({ check }) => check && check.pass);
};

// The job feed card (mockup c-full worker-home.html .job; Keputusan §3.5 card
// elements): mini house, title, trade · package · class, the description,
// the fact rows, then "Saya bisa" and "Tidak cocok" (with its reasons).
const row = ({ p, job: m, check }, entries) => {
  const job = jobById(p.job);
  const title = t("gp.job." + p.job);
  const total = postTotal(p);
  const place = PLACES[p.place]?.district || "";
  const km = kmText(check.km);
  const n = entries.filter((e) => e && e.postId === p.id).length;
  const desc = [sizeText(job, p.answers.size), p.answers.condition ? t("gp.cond." + p.answers.condition) : ""].filter(Boolean).join(" · ");
  return `<section class="surface sec" data-post="${esc(p.id)}" aria-label="${esc(tf("feed.aria", { job: title }))}">
<div class="hrow">${miniHouse(p.trade, true)}<span class="grow"><strong class="d-block">${esc(title)}</strong><span class="meta">${esc([t("trade." + p.trade), t("gp.pkg." + p.package), p.workClass ? className(p.workClass.class) : ""].filter(Boolean).join(" · "))}</span></span><span class="ctag ok">${t("jobStatus." + p.status)}</span></div>
${desc ? `<p class="meta">${esc(desc)}</p>` : ""}
<ul class="lines">
${line(`<span class="meta">${t("book.location")}</span>`, esc([place, km].filter(Boolean).join(" · ")))}
${line(`<span class="meta">${t("gp.sum.schedule")}</span>`, esc(`${formatDay(m.date)} · ${daysText(m.days)}`))}
${line(`<span class="meta">${t("gp.estTotal")}</span>`, total == null ? t("money.unverified") : `<span class="price">${rupiah(total)}</span>`)}
${p.owner ? line(`<span class="meta">${t("scope.owner")}</span>`, esc(p.owner)) : ""}
${line(`<span class="meta">${t("feed.start")}</span>`, esc(p.answers.window ? `${formatDay(m.date)}, ${t("gp.window." + p.answers.window)}` : formatDay(m.date)))}
${line(`<span class="meta">${t("feed.status")}</span>`, esc(n ? tf("feed.said", { n }) : t("jobStatus." + p.status)))}
</ul>
<div class="chips-row">
<button type="button" class="btn tonal sm" data-yes="${esc(p.id)}">${icon("hammer", { size: 20 })}${t("req.yes")}</button>
<details class="naf">
<summary class="btn quiet sm">${t("req.naf")}</summary>
<p class="meta">${t("req.nafAsk")}</p>
<div class="chips-row">${NOT_A_FIT_REASONS.map((r) => `<button type="button" class="cchip" data-naf="${esc(p.id)}" data-reason="${r}">${t("req.nafReason." + r)}</button>`).join("")}</div>
<p class="small">${t("req.nafNote")}</p>
</details>
</div>
</section>`;
};

// The job feed "Pekerjaan di dekatmu" (Keputusan §3.5: the Worker Mode Beranda
// is the job feed; spec direction-c-implementation R19.3). Rendered on Beranda
// under Permintaan: the heading, the count and "Saya bisa n/10" line, the cards.
export const feedSection = (now = Date.now()) => {
  const me = getProfileTukang();
  if (!me) return "";
  const s = stateOf(me);
  const head = (lines = "") => `<h2 class="sec">${t("feed.title")} <span class="sim">${t("sim")}</span></h2>${lines}`;
  if (me.status === "draft") return `${head()}
<section class="surface sec" data-feed-draft><p class="meta">${t("feed.draftText")}</p><a class="btn tonal block" href="#/account/add-side?side=tukang" data-complete-profile>${t("feed.draftCta")}</a></section>`;
  if (s.state === "off") return `${head()}
<section class="surface sec" data-feed><h3>${t("req.offTitle")}</h3><p class="meta">${t("req.offText")}</p></section>`;
  const entries = getInterest();
  // A job I already said "Saya bisa" to is on the Permintaan list above, with its status.
  const list = feedFor(me, now).filter((x) => !hasSaid(entries, me.id, x.p.id));
  const used = usedOn(entries, me.id, matchCtx(now).today);
  const msg = notice ? `<p class="callout bad sec" role="alert" data-req-msg>${esc(tf("req.refused." + notice, { max: MATCHING.interestPerDay }))}</p>` : "";
  notice = null;
  if (!list.length) return `${head()}
<section class="surface sec" data-feed><h3>${t("req.emptyTitle")}</h3><p class="meta">${t("req.emptyText")}</p></section>`;
  return `<section data-feed>${head(`
<p class="meta" role="status"><span>${esc(tf("req.count", { n: list.length }))}</span> · <span data-req-used>${esc(tf("req.used", { n: used, max: MATCHING.interestPerDay }))}</span></p>`)}
${msg}
${list.map((x) => row(x, entries)).join("")}
<p class="foot">${t("req.note")}</p></section>`;
};

export const mountFeed = (root, rerender) => {
  const me = getProfileTukang();
  if (!me) return;
  root.querySelectorAll("[data-yes]").forEach((b) => b.addEventListener("click", () => {
    const r = sayYes(b.dataset.yes, me.id);
    if (!r.ok) notice = r.reason;
    rerender();
  }));
  root.querySelectorAll("[data-naf]").forEach((b) => b.addEventListener("click", () => {
    notAFit(b.dataset.naf, me.id, b.dataset.reason);
    rerender();
  }));
};

// Permintaan at the TOP of worker Beranda (owner decision K-13, 22 Nov 2026:
// the Requests tab is merged into Beranda; Keputusan §3.5 data and logic
// unchanged). Two lists: incoming direct bookings (one C surface each, as on
// Pesanan; it opens the order) and the sent "Saya bisa" with their status
// (K-12): Sent with its time, then one end state on the card itself.
const directCards = (me) => {
  const list = getBookings().filter((b) => isOrder(b) && me && b.tukangId === me.id && !["CANCELLED", "REFUNDED", "EXPIRED"].includes(b.escrow?.state));
  return list.map((o) => {
    const x = byId(o.tukangId);
    return `<a class="surface" href="#/booking/${esc(o.id)}" data-request="${esc(o.id)}">
<span class="hrow">${miniHouse(o.deal?.trade || mainTrade(x)?.id)}<span class="grow"><strong class="d-block">${esc(o.deal?.job ? t("gp.job." + o.deal.job) : o.postId && o.deal?.trade ? t("trade." + o.deal.trade) : t("req.directItem"))}</strong><span class="meta">${esc([o.scope?.header?.owner, o.scope?.schedule?.date ? formatDay(o.scope.schedule.date) : ""].filter(Boolean).join(" · "))}</span></span>${icon("chevron-right", { size: 20 })}</span>
<span class="chips-row">${o.approvals?.tukang ? `<span class="ctag ok">${t("req.directApproved")}</span>` : `<span class="ctag warn">${t("req.directWaiting")}</span>`}</span>
</a>`;
  });
};

const STATE_TAG = { sent: "brand", selected: "ok", not_selected: "", filled: "", closed: "" };
const interestCard = ({ entry, post, job, state, orderId }) => {
  const title = post ? t("gp.job." + post.job) : t("req.directItem");
  const where = post ? [post.owner, PLACES[post.place]?.district, job ? formatDay(job.date) : ""].filter(Boolean).join(" · ") : "";
  const tag = state === "sent" ? `${t("req.sent")} · ${stampOf(entry.at)}` : t("int.state." + state);
  return `<section class="surface" data-interest="${esc(entry.postId)}" data-istate="${state}">
<div class="hrow">${miniHouse(post?.trade)}<span class="grow"><strong class="d-block">${esc(title)}</strong>${where ? `<span class="meta">${esc(where)}</span>` : ""}</span></div>
<p class="chips-row"><span class="ctag${STATE_TAG[state] ? " " + STATE_TAG[state] : ""}">${state === "sent" ? icon("check", { size: 16 }) : ""}${esc(tag)}</span></p>
<p class="meta">${t("int.text." + state)}</p>
${state === "selected" && orderId ? `<a class="btn tonal block" href="#/booking/${esc(orderId)}" data-interest-order="${esc(orderId)}">${t("int.toOrder")}</a>` : ""}
</section>`;
};

export const interestList = (me, now = Date.now()) => (me ? interestsOf(me.id, samplePosts(now), now) : []);

export const requestsSection = (now = Date.now()) => {
  const me = getProfileTukang();
  if (!me || me.status === "draft") return "";
  const direct = directCards(me);
  const sent = interestList(me, now);
  const head = `<h2 id="req-h">${t("req.title")}</h2>`;
  if (!direct.length && !sent.length) return `<section class="sec" aria-labelledby="req-h" data-requests-sec>${head}
<p class="meta" data-requests-empty>${t("req.emptyBoth")}</p></section>`;
  return `<section class="sec" aria-labelledby="req-h" data-requests-sec>${head}
${direct.length ? `<h3 class="sec">${t("req.directTitle")}</h3>
<div class="stack-12" data-requests>${direct.join("\n")}</div>` : ""}
${sent.length ? `<h3 class="sec">${t("int.title")}</h3>
<div class="stack-12" data-interests>${sent.map(interestCard).join("\n")}</div>` : ""}
</section>`;
};

// SIMULASI outcomes in the demo panel (Beranda, worker side): the newest sent
// "Saya bisa" without an end state gets the one picked. "Dipilih" books the
// order of that sample job with this tukang, as the homeowner would.
export const interestDemo = (now = Date.now()) => {
  const me = getProfileTukang();
  const open = interestList(me, now).find((x) => x.state === "sent" && x.post);
  return {
    html: `<section class="demo-sec" data-demo-interest>
<h3>${t("int.demoTitle")}</h3>
${open ? `<p class="meta">${esc(tf("int.demoLead", { job: t("gp.job." + open.post.job) }))}</p>
${["selected", "not_selected", "filled", "closed"].map((k) => `<button type="button" class="btn quiet block" data-int-outcome="${k}">${t("int.state." + k)}</button>`).join("")}` : `<p class="meta">${t("int.demoNone")}</p>`}
</section>`,
    mount: (box, done) => box.querySelectorAll("[data-int-outcome]").forEach((b) => b.addEventListener("click", () => {
      if (!open) return;
      const k = b.dataset.intOutcome;
      if (k === "selected") bookOrder({ tukang: me, post: open.post, owner: open.post.owner, skill: (jobById(open.post.job)?.skills || []).find((x) => me.skills.includes(x)) });
      else recordOutcome(open.post.id, k);
      done();
    })),
  };
};
