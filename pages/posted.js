// A published job: success (pumpkin + ghost) right after publishing (?new=1),
// its status, the survey card when a survey is mandatory (booking is blocked
// until it is done), and the tukang who said "Saya bisa" and still pass the
// filter, ranked (spec .kiro/specs/find-tukang/ G4-G5): at most 5, "Disarankan" first
// first, exploration slot at position 3.
import { jobById, FIELD_LIMITS } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { matchList } from "../components/match-card.js";
import { icon } from "../components/icons.js";
import { pumpkin, peekGhost, stage } from "../components/halloween.js";
import {
  getPost, canBook, canContinue, paySurvey, finishSurvey, postMoney, isPriced, currentSize, pendingMismatch, reportMismatch, seeMismatch,
} from "../lib/posting.js";
import { ahspSummary } from "../components/ahsp-card.js";
import { summaryCard } from "../components/summary-card.js";
import { workClassCard, oldNew, changeList, historyList } from "../components/work-class.js";
import { PARTIES } from "../lib/work-class/index.js";
import { readPhoto } from "../lib/photo.js";
import { stampText } from "../components/handover.js";
import { candidatesFor, simulateReplies } from "../lib/interest.js";
import { jobDays } from "../lib/matching/index.js";
import { holidayNotice, countHead } from "./search.js";
import { tradeIcon, sizeText, daysText, teamText, whenText } from "./post.js";
import { backLink } from "./worker.js";
import { esc, rupiah, formatDay } from "../lib/format.js";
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
<h2>${icon("clipboard-list", { size: 24 })}${t("gp.survey.cardTitle")} ${sim()}</h2>
<p><strong>${t("posted.survey.state." + s.status)}</strong></p>
<p>${esc(tf("gp.survey.fee", { fee: rupiah(s.fee) }))}</p>
<ul class="checks">${s.reasons.map((r) => `<li>${icon("info", { size: 20 })}<span>${t("gp.survey.reason." + r)}</span></li>`).join("")}</ul>
<p class="meta">${t("gp.survey.rules")}</p>
<p class="meta">${t("gp.survey.loadBearing")}</p>
${action}
<p class="sim-note">${t("sim.noMoney")}</p>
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
    return `<section class="card wc-mm" data-mismatch-pending role="status">
<h2>${icon("info", { size: 24 })}${t("wc.mm.pendingTitle")} ${sim()}</h2>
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
  return `<details class="card wc-mm">
<summary><h2>${icon("camera", { size: 24 })}${t("wc.mm.title")} ${sim()}</h2></summary>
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
  const head = fresh ? `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("posted.title")}</h1>
<p class="lead">${esc(tf("posted.text", { job: name }))}</p>
</section>` : `${backLink("#/orders", "posted.backToOrders")}<h1>${esc(name)}</h1>`;
  // Layered (spec role-clarity B3-B6): the 5-line summary and the decision of
  // this screen (survey, field mismatch, choose a tukang) by default; the work
  // class, the price breakdown and the history one tap deeper.
  const days = post.ahsp ? post.ahsp.result.team.days : e.days;
  const m = postMoney(post);
  const lines = [
    [t("sum.what"), esc(`${name} · ${sizeText(job, a.size)}`)],
    [`${t("sum.total")} ${sim()}`, m ? `<strong class="price nowrap">${rupiah(m.buyerPrice)}</strong>` : `<strong>${t("money.unverified")}</strong>`],
    [t("sum.deposit"), m ? `<span class="nowrap">${rupiah(m.deposit)}</span>` : t("money.unverifiedShort")],
    [t("sum.dates"), esc(`${whenText(a)} · ${daysText(days)}`)],
    [t("sum.who"), esc(teamText(e.team))],
  ];
  const more = `<dl class="rows">
<div><dt>${t("gp.sum.package")}</dt><dd>${esc(`${t("gp.pkg." + post.package)} · ${t("trade." + post.trade)}`)}</dd></div>
<div><dt>${t("gp.sum.wage")}</dt><dd>${t("gp.pay." + a.pay)}</dd></div>
</dl>
${post.ahsp ? "" : `<p class="meta">${t("posted.unverifiedNote")}</p>`}
${workClassCard(post.workClass, { note: "posted" })}
${pendingMismatch(post) ? "" : mismatchBox(post, job)}
${post.ahsp ? ahspSummary(post.ahsp.result, { tier: post.ahsp.tier, pay: a.pay }) : ""}
${historyList(post)}`;
  return `${head}
${summaryCard({ title: `${tradeIcon(tradeById(post.trade).file, 32)}${esc(name)}`, lines, more, attrs: ` data-post-summary="${esc(post.id)}"` })}
<p class="tags">${statusTag(post)}</p>
${pendingMismatch(post) ? mismatchBox(post, job) : ""}
${surveyBox(post)}
<h2>${t("posted.matchTitle")}</h2>
${book ? "" : `<p class="meta with-ic" role="note">${icon("lock", { size: 16 })}${t(isPriced(post) ? "posted.bookAfterSurvey" : "posted.notPriced")}</p>`}
${pending ? `<p class="meta with-ic" role="note">${icon("lock", { size: 16 })}${t("wc.mm.blocked")}</p>` : ""}
${cand.job ? `<p class="meta with-ic">${icon("calendar", { size: 16 })}${esc(tf("posted.matchDate", { date: formatDay(cand.job.date) }))}</p>` : ""}
${cand.job ? holidayNotice(jobDays(cand.job.date, cand.job.days)) : ""}
${cand.list.length
  ? `${countHead("match.said", cand.passed)}
${matchList(cand.list, (x) => (book && !pending ? `#/book/${x.id}?post=${post.id}` : `#/worker/${x.id}?post=${post.id}`))}`
  : `<section class="card empty stage-card">
${stage()}
<h2>${t("posted.noneTitle")}</h2>
<p class="meta">${t("posted.noneText")}</p>
</section>`}
${post.survey.required && post.survey.status !== "done" ? "" : `<a class="btn block" href="#/orders">${t("posted.toOrders")}</a>`}
<p class="note">${t("home.note")}</p>`;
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
