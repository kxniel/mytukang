// Permintaan (tukang mode tab, spec .kiro/specs/find-tukang/ G1-G3, C1-C3):
// open jobs that I pass the hard filter for (skill, radius, availability on the
// job date, competence, calendar lock). Per job: "Saya bisa" (once per job,
// at most 10 per day) or "Tidak cocok" with a reason (never lowers P(accept)).
// While I am Libur (or on homecoming) I am hidden from matching: a notice instead.
import { jobById } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { MATCHING } from "../lib/config.js";
import { getProfileTukang } from "../lib/profile.js";
import { samplePosts, postTotal } from "../lib/posting.js";
import { stateOf } from "../lib/availability.js";
import { getInterest, matchCtx, sayYes, notAFit } from "../lib/interest.js";
import { checkTukang, jobFor, usedOn, hasSaid, NOT_A_FIT_REASONS } from "../lib/matching/index.js";
import { availTag } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { statusTag } from "./posted.js";
import { workClassLine } from "../components/work-class.js";
import { tradeIcon, sizeText } from "./post.js";
import { esc, rupiah, formatDay } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "nav.requests";

// Message after a refused "Saya bisa" (shown once, on the next render).
let notice = null;

// Open jobs this tukang passes the filter for, with the matched date. The jobs
// are sample jobs of sample homeowners, never this account's own homeowner
// posts (spec role-clarity A2, A7).
export const feedFor = (me, now = Date.now()) => {
  const ctx = matchCtx(now);
  return samplePosts(now).filter((p) => p.status === "open").map((p) => ({ p, job: jobFor(p, { today: ctx.today }) }))
    .filter(({ job }) => job && checkTukang(me, job, ctx).pass);
};

const row = ({ p, job: m }, me, said) => {
  const job = jobById(p.job);
  return `<section class="card job-row" data-post="${esc(p.id)}">
<div class="phead">${tradeIcon(tradeById(p.trade).file, 40)}
<div class="body"><h3>${esc(t("gp.job." + p.job))}</h3>
<p class="meta">${esc(`${sizeText(job, p.answers.size)} · ${formatDay(m.date)}`)}</p></div></div>
<p class="tags">${statusTag(p)}</p>
${workClassLine(p.workClass)}
<div class="card-foot"><span class="meta">${t("gp.estTotal")}</span><strong class="price nowrap">${postTotal(p) == null ? t("money.unverified") : rupiah(postTotal(p))}</strong></div>
<div class="req-actions">
${said
    ? `<span class="tag avail-available">${icon("check", { size: 16 })}${t("req.sent")}</span>`
    : `<button type="button" class="btn tonal" data-yes="${esc(p.id)}">${icon("hammer", { size: 20 })}${t("req.yes")}</button>`}
<details class="naf">
<summary class="link">${t("req.naf")}</summary>
<p class="meta">${t("req.nafAsk")}</p>
<div class="quick">${NOT_A_FIT_REASONS.map((r) => `<button type="button" class="chip" data-naf="${esc(p.id)}" data-reason="${r}">${t("req.nafReason." + r)}</button>`).join("")}</div>
<p class="meta">${t("req.nafNote")}</p>
</details>
</div>
</section>`;
};

export const render = (_route, now = Date.now()) => {
  const me = getProfileTukang();
  const s = stateOf(me);
  // One SIMULASI label for the whole list (the estimate totals), never one per card.
  const heading = (sim = false) => `<h1>${t("req.title")}${sim ? ` <span class="tag sim">${t("sim")}</span>` : ""}</h1><p class="tags">${availTag(s.state)}</p>`;
  const head = heading();
  if (s.state === "off") return `${head}
<section class="card empty">${icon("moon", { size: 32 })}
<h2>${t("req.offTitle")}</h2><p class="meta">${t("req.offText")}</p>
<a class="btn" href="#/home">${t("req.offCta")}</a></section>`;
  const list = feedFor(me, now);
  const entries = getInterest();
  const used = usedOn(entries, me.id, matchCtx(now).today);
  const msg = notice ? `<p class="error" role="alert" data-req-msg>${esc(tf("req.refused." + notice, { max: MATCHING.interestPerDay }))}</p>` : "";
  notice = null;
  if (!list.length) return `${head}
<section class="card empty">${icon("clipboard-list", { size: 32 })}
<h2>${t("req.emptyTitle")}</h2><p class="meta">${t("req.emptyText")}</p>
<a class="btn" href="#/home">${t("req.offCta")}</a></section>`;
  return `${heading(true)}
<p class="meta" role="status">${esc(tf("req.count", { n: list.length }))}</p>
<p class="meta with-ic" data-req-used>${icon("hammer", { size: 16 })}${esc(tf("req.used", { n: used, max: MATCHING.interestPerDay }))}</p>
${msg}
${list.map((x) => row(x, me, hasSaid(entries, me.id, x.p.id))).join("")}
<p class="note">${t("req.note")}</p>`;
};

export const mount = (root, rerender) => {
  const me = getProfileTukang();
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
