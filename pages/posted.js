// A published job: success (pumpkin + ghost) right after publishing (?new=1),
// its status, the survey card when a survey is mandatory (booking is blocked
// until it is done), and the matching tukang (never one who is Libur).
import { jobById } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { tukangCardAt } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { pumpkin, peekGhost, stage } from "../components/halloween.js";
import { getPost, matchTukang, canBook, paySurvey, finishSurvey, postTotal } from "../lib/posting.js";
import { ahspSummary } from "../components/ahsp-card.js";
import { stateOf } from "../lib/availability.js";
import { tradeIcon, sizeText, daysText, teamText, whenText } from "./post.js";
import { backLink } from "./worker.js";
import { esc, rupiah } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "posted.title";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;

export const statusTag = (post) => `<span class="tag status-${post.status}">${icon(post.status === "open" ? "search" : "clipboard-list", { size: 16 })}${t("jobStatus." + post.status)}</span>`;

const missing = () => `<div class="card empty">${icon("clipboard-list", { size: 32 })}
<h2>${t("posted.missingTitle")}</h2><p class="meta">${t("posted.missingText")}</p>
<a class="btn" href="#/post">${t("posted.missingCta")}</a></div>`;

const surveyBox = (post) => {
  const s = post.survey;
  if (!s.required) return "";
  const action = s.status === "pending"
    ? `<button type="button" class="btn block" data-action="pay-survey">${esc(tf("posted.survey.pay", { fee: rupiah(s.fee) }))}</button>`
    : s.status === "scheduled"
      ? `<button type="button" class="btn tonal block" data-action="finish-survey">${t("posted.survey.finish")}</button>`
      : "";
  return `<section class="card survey-card">
<h2>${icon("clipboard-list", { size: 24 })}${t("gp.survey.title")} ${sim()}</h2>
<p><strong>${t("posted.survey.state." + s.status)}</strong></p>
<p>${esc(tf("gp.survey.fee", { fee: rupiah(s.fee) }))}</p>
<ul class="checks">${s.reasons.map((r) => `<li>${icon("info", { size: 20 })}<span>${t("gp.survey.reason." + r)}</span></li>`).join("")}</ul>
<p class="meta">${t("gp.survey.rules")}</p>
<p class="meta">${t("gp.survey.loadBearing")}</p>
${action}
<p class="sim-note">${t("escrow.notReal")}</p>
</section>`;
};

export const render = (route = {}) => {
  const post = getPost(route.id);
  const job = post && jobById(post.job);
  if (!job) return missing();
  const e = post.estimate;
  const a = post.answers;
  const name = t("gp.job." + job.id);
  const fresh = route.query?.new === "1";
  const matches = matchTukang(job);
  const book = canBook(post);
  const head = fresh ? `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("posted.title")}</h1>
<p class="lead">${esc(tf("posted.text", { job: name }))}</p>
</section>` : `${backLink("#/orders", "posted.backToOrders")}<h1>${esc(name)}</h1>`;
  return `${head}
<section class="card">
<div class="phead">
${tradeIcon(tradeById(post.trade).file, 40)}
<div class="body">
<h3>${esc(name)}</h3>
<p class="meta">${esc(`${t("gp.pkg." + post.package)} · ${t("trade." + post.trade)}`)}</p>
</div>
</div>
<p class="tags">${statusTag(post)}</p>
<dl class="rows">
<div><dt>${t("gp.sum.size")}</dt><dd>${esc(sizeText(job, a.size))}</dd></div>
<div><dt>${t("gp.sum.duration")}</dt><dd>${esc(daysText(post.ahsp ? post.ahsp.result.team.days : e.days))} · ${esc(teamText(e.team))}</dd></div>
<div><dt>${t("gp.sum.schedule")}</dt><dd>${esc(whenText(a))}</dd></div>
<div><dt>${t("gp.sum.wage")}</dt><dd>${t("gp.pay." + a.pay)}</dd></div>
<div class="total"><dt>${t("gp.estTotal")} ${sim()}</dt><dd><strong class="price nowrap">${rupiah(postTotal(post))}</strong></dd></div>
</dl>
${post.ahsp ? "" : `<p class="meta">${t("gp.review.demoNote")}</p>`}
</section>
${post.ahsp ? ahspSummary(post.ahsp.result, { tier: post.ahsp.tier, pay: a.pay }) : ""}
${surveyBox(post)}
<h2>${t("posted.matchTitle")}</h2>
${book ? "" : `<p class="meta with-ic" role="note">${icon("lock", { size: 16 })}${t("posted.bookAfterSurvey")}</p>`}
${matches.length
  ? `<p class="meta" role="status">${esc(tf("posted.matchCount", { n: matches.length }))}</p>
${matches.map((x) => tukangCardAt(x, `#/worker/${x.id}?post=${post.id}`, stateOf(x).state)).join("\n")}`
  : `<section class="card empty stage-card">
${stage()}
<h2>${t("posted.noneTitle")}</h2>
<p class="meta">${t("posted.noneText")}</p>
</section>`}
${post.survey.required && post.survey.status !== "done" ? "" : `<a class="btn block" href="#/orders">${t("posted.toOrders")}</a>`}
<p class="note">${t("home.note")}</p>`;
};

export const mount = (root, rerender, route = {}) => {
  root.querySelectorAll("[data-action]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.action === "pay-survey") paySurvey(route.id);
    if (b.dataset.action === "finish-survey") finishSurvey(route.id);
    rerender();
  }));
};
