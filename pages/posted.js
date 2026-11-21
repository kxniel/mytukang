// A published job (Direction C, undrawn screen under the coverage rule, design
// §10.8): the head (mini house, job, state; the "posted" note right after
// publishing, ?new=1), the posting summary one tap deeper (a published job has
// no review-step route, so the summary is a closed layer instead of a second
// copy on the surface), the survey card when a survey is mandatory (booking is
// blocked until it is done; labelled SIMULASI), and the tukang who said "Saya
// bisa" and still pass the filter, ranked (spec .kiro/specs/find-tukang/ G4-G5):
// at most 5, "Disarankan" first, exploration slot at position 3, as C worker
// cards that open the profile (its booking sheet books for this job, post=).
import { jobById, FIELD_LIMITS } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { workerCard } from "../components/match-card.js";
import { miniHouse } from "../components/mini-house.js";
import { icon } from "../components/icons.js";
import {
  getPost, canBook, canContinue, paySurvey, finishSurvey, postMoney, isPriced, currentSize, pendingMismatch, reportMismatch, seeMismatch,
} from "../lib/posting.js";
import { ahspSummary } from "../components/ahsp-card.js";
import { summaryLinesList, layer } from "../components/summary-card.js";
import { workClassCard, oldNew, changeList, historyList } from "../components/work-class.js";
import { PARTIES } from "../lib/work-class/index.js";
import { readPhoto } from "../lib/photo.js";
import { stampText } from "../components/handover.js";
import { candidatesFor, simulateReplies } from "../lib/interest.js";
import { jobDays } from "../lib/matching/index.js";
import { holidayNotice, countHead } from "./search.js";
import { sizeText, daysText, teamText, whenText } from "./post.js";
import { backLink } from "./worker.js";
import { esc, rupiah, formatDay } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "posted.title";

const sim = () => `<span class="sim">${t("sim")}</span>`;

// The job state as a C tag with text (never colour alone).
const stateTag = (post) => `<span class="ctag ${post.status === "open" ? "ok" : "warn"}" data-status="${esc(post.status)}">${t("jobStatus." + post.status)}</span>`;

// Pre-C pill, still used by the worker's Permintaan list (pages/requests.js).
export const statusTag = (post) => `<span class="tag status-${post.status}">${icon(post.status === "open" ? "search" : "clipboard-list", { size: 16 })}${t("jobStatus." + post.status)}</span>`;

const missing = () => `<section class="surface sec" data-posted-missing>
<h2>${t("posted.missingTitle")}</h2><p class="meta">${t("posted.missingText")}</p>
<a class="btn block" href="#/post">${t("posted.missingCta")}</a></section>`;

const surveyBox = (post) => {
  const s = post.survey;
  if (!s.required) return "";
  const action = s.status === "pending"
    ? `<button type="button" class="btn block" data-action="pay-survey">${esc(tf("posted.survey.pay", { fee: rupiah(s.fee) }))}</button>`
    : s.status === "scheduled"
      ? `<button type="button" class="btn tonal block" data-action="finish-survey">${t("posted.survey.finish")}</button>`
      : "";
  return `<section class="surface sec survey-card" data-survey-card>
<div class="hrow"><h2 class="grow">${t("gp.survey.cardTitle")}</h2>${sim()}</div>
<p><strong>${t("posted.survey.state." + s.status)}</strong></p>
<p>${esc(tf("gp.survey.fee", { fee: rupiah(s.fee) }))}</p>
<ul class="checks">${s.reasons.map((r) => `<li>${icon("info", { size: 20 })}<span>${t("gp.survey.reason." + r)}</span></li>`).join("")}</ul>
<p class="meta">${t("gp.survey.rules")}</p>
<p class="meta">${t("gp.survey.loadBearing")}</p>
${action}
<p class="callout">${t("sim.noMoney")}</p>
</section>`;
};

// Field mismatch (spec work-class F1-F3, SIMULASI). There is no control that
// sets a class: the form sends a photo and a corrected size, the system recalculates.
const sizeInput = (field, label, value) => {
  const lim = FIELD_LIMITS[field];
  return `<label class="label" for="mm-${field}">${label}</label>
<input class="input" id="mm-${field}" name="${field}" type="number" inputmode="decimal" min="${lim.min}" max="${lim.max}" step="${lim.step}" value="${esc(value)}" required>`;
};

const mismatchBox = (post, job) => {
  const m = pendingMismatch(post);
  if (m) {
    const e = m.entry;
    return `<section class="surface sec wc-mm" data-mismatch-pending role="status">
<div class="hrow"><h2 class="grow">${t("wc.mm.pendingTitle")}</h2>${sim()}</div>
${oldNew(e)}
<h3>${t("wc.mm.changed")}</h3>
${changeList(e, (sz) => sizeText(job, sz))}
<img class="photo-preview" src="${esc(e.photo)}" alt="${t("wc.mm.photoAlt")}" width="320" height="240">
${e.gps ? `<p class="meta" data-mm-stamp>${esc(stampText({ at: e.at, gps: e.gps }))}</p>` : ""}
<p class="meta with-ic">${icon("lock", { size: 16 })}${t("wc.mm.blocked")}</p>
${PARTIES.map((party) => (m.seen[party]
    ? `<p class="meta with-ic">${icon("check", { size: 16 })}${esc(tf("wc.mm.seen", { party: t("wc.party." + party) }))}</p>`
    : `<button type="button" class="btn tonal block" data-see="${party}">${t("wc.mm.see." + party)}</button>`)).join("\n")}
</section>`;
  }
  const sz = currentSize(post);
  const fields = job.basis === "points"
    ? sizeInput("points", t("gp.size.points." + job.id), sz.points)
    : `${sizeInput("length", t("gp.size.length"), sz.length)}${sizeInput("width", t("gp.size." + (job.basis === "wall" ? "height" : "width")), sz.width)}`;
  return `<details class="surface sunk wc-mm">
<summary><h2>${t("wc.mm.title")} ${sim()}</h2></summary>
<p class="meta">${t("wc.mm.lead")}</p>
<form data-mismatch novalidate>
<label class="btn tonal block photo-pick">${icon("camera", { size: 20 })}${t("wc.mm.photo")}<input class="photo-input" type="file" accept="image/*" capture="environment" data-mm-photo></label>
<img class="photo-preview" data-mm-preview alt="${t("wc.mm.photoAlt")}" width="320" height="240" hidden>
<p class="label">${t("wc.mm.size")}</p>
${fields}
<p class="error" role="alert" data-mm-error></p>
<button type="submit" class="btn tonal block">${t("wc.mm.submit")}</button>
</form>
</details>`;
};

export const render = (route = {}) => {
  const post = getPost(route.id);
  const job = post && jobById(post.job);
  if (!job) return missing();
  const e = post.estimate;
  const a = post.answers;
  const name = t("gp.job." + job.id);
  const fresh = route.query?.new === "1";
  const cand = candidatesFor(post);
  const book = canBook(post);
  const pending = book && !canContinue(post);
  // Head: the mini house, the job and its state (one line under it).
  const head = `<section class="surface sec" data-posted-head="${esc(post.id)}">
<div class="hrow">${miniHouse(post.trade, true)}<div class="grow"><h1>${esc(name)}</h1><p class="meta">${esc(`${t("gp.pkg." + post.package)} · ${t("trade." + post.trade)}`)}</p></div>${stateTag(post)}</div>
${fresh ? `<p class="callout sec" role="status" data-posted-new><strong>${t("posted.title")}.</strong> ${esc(tf("posted.text", { job: name }))}</p>` : ""}
</section>`;
  // The posting summary (spec role-clarity B3-B6): the 5 plain lines, the work
  // class, the price breakdown and the history, one tap deeper.
  const days = post.ahsp ? post.ahsp.result.team.days : e.days;
  const m = postMoney(post);
  const lines = [
    [t("sum.what"), esc(`${name} · ${sizeText(job, a.size)}`)],
    [`${t("sum.total")} ${sim()}`, m ? `<strong class="price nowrap">${rupiah(m.buyerPrice)}</strong>` : `<strong>${t("money.unverified")}</strong>`],
    [t("sum.deposit"), m ? `<span class="nowrap">${rupiah(m.deposit)}</span>` : t("money.unverifiedShort")],
    [t("sum.dates"), esc(`${whenText(a)} · ${daysText(days)}`)],
    [t("sum.who"), esc(teamText(e.team))],
  ];
  const summary = `${summaryLinesList(lines)}
<ul class="lines">
<li><span class="meta">${t("gp.sum.package")}</span><span>${esc(`${t("gp.pkg." + post.package)} · ${t("trade." + post.trade)}`)}</span></li>
<li><span class="meta">${t("gp.sum.wage")}</span><span>${t("gp.pay." + a.pay)}</span></li>
</ul>
${post.ahsp ? "" : `<p class="meta">${t("posted.unverifiedNote")}</p>`}
${workClassCard(post.workClass, { note: "posted" })}
${pendingMismatch(post) ? "" : mismatchBox(post, job)}
${post.ahsp ? ahspSummary(post.ahsp.result, { tier: post.ahsp.tier, pay: a.pay }) : ""}
${historyList(post)}`;
  return `${fresh ? "" : backLink("#/orders", "posted.backToOrders")}
${head}
<section class="surface sec" data-post-summary="${esc(post.id)}">${layer(t("posted.summary"), summary, { key: "summary" })}</section>
${pendingMismatch(post) ? mismatchBox(post, job) : ""}
${surveyBox(post)}
<h2 class="sec">${t("posted.matchTitle")}</h2>
${book ? "" : `<p class="callout sec" role="note">${t(isPriced(post) ? "posted.bookAfterSurvey" : "posted.notPriced")}</p>`}
${pending ? `<p class="callout warn sec" role="note">${t("wc.mm.blocked")}</p>` : ""}
${cand.job ? `<p class="meta">${esc(tf("posted.matchDate", { date: formatDay(cand.job.date) }))}</p>` : ""}
${cand.job ? holidayNotice(jobDays(cand.job.date, cand.job.days)) : ""}
${cand.list.length
  ? `${countHead("match.said", cand.passed)}
<div class="sec" data-matches>${cand.list.map((x) => workerCard(x, `#/worker/${x.tukang.id}?post=${post.id}`)).join("\n")}</div>`
  : `<section class="surface sunk sec" data-matches-none>
<h2>${t("posted.noneTitle")}</h2>
<p class="meta">${t("posted.noneText")}</p>
</section>`}
${post.survey.required && post.survey.status !== "done" ? "" : `<a class="btn block" href="#/orders">${t("posted.toOrders")}</a>`}
<p class="foot">${t("home.note")}</p>`;
};

// (Inputs are read by id: form.elements.length is the element count, not the field.)
// Photo of the report, read on the device; kept until the form is sent.
let mmPhoto = null;

export const mount = (root, rerender, route = {}) => {
  root.querySelectorAll("[data-action]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.action === "pay-survey") paySurvey(route.id);
    if (b.dataset.action === "finish-survey") finishSurvey(route.id);
    rerender();
  }));
  root.querySelectorAll("[data-see]").forEach((b) => b.addEventListener("click", () => {
    seeMismatch(route.id, b.dataset.see);
    rerender();
  }));
  const form = root.querySelector("[data-mismatch]");
  if (!form) return;
  mmPhoto = null;
  const err = form.querySelector("[data-mm-error]");
  form.querySelector("[data-mm-photo]").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    err.textContent = "";
    readPhoto(file).then((url) => {
      mmPhoto = url;
      const img = form.querySelector("[data-mm-preview]");
      img.src = url;
      img.hidden = false;
    }).catch(() => {
      err.textContent = t("gp.photo.error");
    });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!mmPhoto) {
      err.textContent = t("wc.mm.errPhoto");
      return;
    }
    const size = Object.fromEntries(["length", "width", "points"].map((f) => [f, form.querySelector(`#mm-${f}`)]).filter(([, el]) => el).map(([f, el]) => [f, Number(el.value)]));
    const saved = reportMismatch(route.id, { photo: mmPhoto, size });
    if (!saved) {
      err.textContent = t("wc.mm.errSize");
      return;
    }
    mmPhoto = null;
    rerender();
  });
};

// Demo panel (R18): tukang answers "Saya bisa" to this open post (SIMULASI).
export const demo = (route) => {
  const post = route.id ? getPost(route.id) : null;
  if (!post || post.status !== "open") return null;
  return {
    html: `<section class="demo-sec"><h3>${t("demo.postTitle")}</h3><button type="button" class="btn tonal block" data-action="sim-replies">${t("posted.simReplies")}</button></section>`,
    mount: (root, done) => {
      const b = root.querySelector('[data-action="sim-replies"]');
      if (b) b.addEventListener("click", () => { simulateReplies(getPost(route.id)); done(); });
    },
  };
};
