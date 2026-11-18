// Tukang role profile. Returns HTML strings; all text through t()/tf()/tr().
import { TUKANG, ROLE_LADDER, byId } from "../data/tukang.js";
import { BEGINNER } from "../lib/config.js";
import { esc, rupiah, decimal, formatDate, formatTime } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import {
  getProfileTukang, setProfileTukangId, statsFor, leaderboardRank, isBeginner, isVerified,
  goodJobCount, teamOf, maskPhone, addDemoJob, resetDemoJobs,
} from "../lib/profile.js";
import { initials } from "./tukang-card.js";

const sim = () => `<span class="tag">${t("sim")}</span>`;
const IMG = "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5a1 1 0 100-.01";
const svgCheck = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`;

const picker = (cur) => `<div class="card">
<label class="field" for="tp-pick">${t("tp.pickerLabel")} ${sim()}</label>
<select id="tp-pick" class="input select" data-action="pick-tukang">${TUKANG.map(
  (x) => `<option value="${esc(x.id)}"${x.id === cur.id ? " selected" : ""}>${esc(x.name)} · ${esc(tr("role", x.role))}</option>`
).join("")}</select>
<p class="small muted hint">${t("tp.pickerNote")}</p>
</div>`;

const head = (x) => {
  const s = statsFor(x);
  const rank = leaderboardRank(x);
  return `<div class="card">
<div class="phead">
<div class="avatar lg" role="img" aria-label="${esc(t("profile.photo"))}">${esc(initials(x.name))}</div>
<div class="body">
<h2>${esc(x.name)}</h2>
<p class="tags">${isVerified(x) ? `<span class="tag ok">${svgCheck}${t("tp.verified")}</span>` : ""}${
  isBeginner(x) ? `<span class="tag">${esc(tr("badge", x.badge))}</span>` : ""}</p>
<p class="muted small">${esc(tr("role", x.role))} · ${esc(tr("city", x.city))}</p>
</div>
</div>
<dl class="stats">
<div><dt>${t("tp.rating")}</dt><dd>${s.rating == null ? `<span class="muted">${t("card.noReviews")}</span>` : `★ ${decimal(s.rating)} <span class="muted small">(${esc(s.reviewCount)})</span>`}</dd></div>
<div><dt>${t("tp.rank")} ${sim()}</dt><dd>${rank ? esc(tf("tp.rankValue", rank)) : `<span class="muted">${t("tp.unranked")}</span>`}</dd></div>
<div><dt>${t("tp.rate")}</dt><dd><span class="nowrap">${rupiah(x.dailyRate)}</span> <span class="muted small nowrap">${t("card.perDay")}</span></dd></div>
</dl>
</div>`;
};

const work = (x) => `<div class="card">
<h2>${t("tp.workTitle")}</h2>
<p class="small muted">${esc(tf("tp.skills", { n: x.skills.length }))}</p>
<ul class="chips">${x.skills.map((k) => `<li>${esc(tr("skill", k))}</li>`).join("")}</ul>
<dl class="rows">
<div><dt>${t("tp.area")}</dt><dd>${(x.areas || [x.city]).map((c) => esc(tr("city", c))).join(", ")}</dd></div>
<div><dt>${t("tp.rate")}</dt><dd>${rupiah(x.dailyRate)}<span class="muted small"> ${t("card.perDay")}</span></dd></div>
<div><dt>${t("tp.hours")}</dt><dd class="nowrap">${esc(formatTime(x.hours.start))}–${esc(formatTime(x.hours.end))}</dd></div>
<div><dt>${t("tp.overtime")}</dt><dd>${rupiah(x.overtimeRate)}<span class="muted small"> ${t("card.perHour")}</span></dd></div>
</dl>
</div>`;

const ladder = (x) => `<div class="card">
<h2>${t("tp.ladderTitle")}</h2>
<ol class="ladder">${ROLE_LADDER.map((r) =>
  r === x.role
    ? `<li class="on" aria-current="step"><strong>${esc(tr("role", r))}</strong> <span class="tag">${t("tp.you")}</span></li>`
    : `<li>${esc(tr("role", r))}</li>`
).join("")}</ol>
<p class="small muted">${t("tp.ladderNote")}</p>
</div>`;

const team = (x) => {
  const members = teamOf(x);
  const lead = x.teamWith ? byId(x.teamWith) : null;
  let body;
  if (members.length) {
    body = `<ul class="list">${members.map((m) => `<li>
<div class="avatar sm" aria-hidden="true">${esc(initials(m.name))}</div>
<div class="body"><p><strong>${esc(m.name)}</strong></p>
<p class="small ${m.registered ? "ok-text" : "muted"}">${t(m.registered ? "tp.registered" : "tp.notRegistered")}</p></div>
${m.registered ? `<button type="button" class="link" data-open-tukang="${esc(m.tukangId)}">${t("tp.viewProfile")}</button>` : ""}
</li>`).join("")}</ul>`;
  } else if (lead) {
    body = `<ul class="list"><li>
<div class="avatar sm" aria-hidden="true">${esc(initials(lead.name))}</div>
<div class="body"><p>${esc(tf("tp.teamWith", { name: lead.name }))}</p>
<p class="small ok-text">${t("tp.registered")}</p></div>
<button type="button" class="link" data-open-tukang="${esc(lead.id)}">${t("tp.viewProfile")}</button>
</li></ul>`;
  } else {
    body = `<p class="muted">${t("tp.teamEmpty")}</p>`;
  }
  return `<div class="card">
<h2>${t("tp.teamTitle")}</h2>
${body}
</div>`;
};

const verification = (x) => `<div class="card">
<h2>${t("tp.verifyTitle")} ${sim()}</h2>
<dl class="rows">
<div><dt>${t("tp.verifyPath")}</dt><dd><strong>${t("verify." + x.verification.path)}</strong></dd></div>
</dl>
<p class="small muted">${t("verify." + x.verification.path + "Text")}</p>
<dl class="rows">
<div><dt>${t("tp.bpjsLabel")}</dt><dd><strong>${t("bpjs." + x.bpjsBpu)}</strong></dd></div>
</dl>
<p class="small muted">${t("tp.bpjsNote")}</p>
</div>`;

const photos = (n) => `<div class="photos">${Array.from({ length: n }, (_, i) =>
  `<span class="photo" role="img" aria-label="${esc(tf("tp.photoAlt", { i: i + 1, n }))}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${IMG}"/></svg></span>`
).join("")}</div>`;

const portfolio = (x) => {
  const items = x.portfolio || [];
  const refs = x.references || [];
  const title = (id) => tr("portfolio.title", id);
  return `<div class="card">
<h2>${t("tp.portfolioTitle")}</h2>
<p class="small muted offline"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>${t("tp.offline")}</p>
${items.length ? `<ul class="works">${items.map((p) => `<li>
<p><strong>${esc(title(p.id))}</strong></p>
<p class="small muted">${esc(formatDate(p.date))} · ${esc(tr("portfolio.note", p.id))} · ${esc(tf("tp.photos", { n: p.photos || 0 }))}</p>
${photos(p.photos || 0)}
</li>`).join("")}</ul>` : `<p class="muted">${t("tp.portfolioEmpty")}</p>`}
<h3 class="sub">${t("tp.refsTitle")} ${sim()}</h3>
${refs.length ? `<ul class="list">${refs.map((r) => `<li>
<div class="avatar sm" aria-hidden="true">${esc(initials(r.name))}</div>
<div class="body"><p><strong>${esc(r.name)}</strong> <span class="nowrap muted small">${esc(maskPhone(r.phone))}</span></p>
<p class="small muted">${esc(tf("tp.refFor", { job: title(r.portfolioId) }))}</p></div>
${r.confirmed ? `<span class="tag ok">${svgCheck}${t("tp.confirmed")}</span>` : ""}
</li>`).join("")}</ul>` : `<p class="muted">${t("tp.refsEmpty")}</p>`}
</div>`;
};

// Only for tukang who joined as beginners: progress to losing the label.
const beginner = (x) => {
  if (x.badge !== "beginner_verified") return "";
  const done = Math.min(goodJobCount(x), BEGINNER.graduateJobs);
  const still = isBeginner(x);
  return `<div class="card">
<h2>${t("tp.beginnerTitle")} ${sim()}</h2>
<p class="muted">${esc(tf("tp.beginnerText", { n: BEGINNER.graduateJobs, r: BEGINNER.goodRating, badge: tr("badge", x.badge) }))}</p>
<p class="progress-label"><strong>${esc(tf("tp.beginnerProgress", { done, n: BEGINNER.graduateJobs }))}</strong></p>
<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${BEGINNER.graduateJobs}" aria-valuenow="${done}">${
  Array.from({ length: BEGINNER.graduateJobs }, (_, i) => `<span${i < done ? ' class="on"' : ""}></span>`).join("")}</div>
${still
  ? `<button type="button" class="btn ghost block" data-action="sim-job">${t("tp.simJob")}</button>`
  : `<p class="ok-text"><strong>${esc(tf("tp.beginnerDone", { badge: tr("badge", x.badge) }))}</strong></p>`}
${done || !still ? `<button type="button" class="link" data-action="sim-reset">${t("tp.simReset")}</button>` : ""}
</div>`;
};

export const tukangProfile = () => {
  const x = getProfileTukang();
  return [picker(x), head(x), beginner(x), work(x), ladder(x), team(x), verification(x), portfolio(x)].join("\n");
};

export const mountTukangProfile = (root, rerender) => {
  const x = getProfileTukang();
  const pick = root.querySelector('[data-action="pick-tukang"]');
  if (pick) pick.addEventListener("change", () => {
    setProfileTukangId(pick.value);
    rerender();
  });
  root.querySelectorAll("[data-open-tukang]").forEach((b) =>
    b.addEventListener("click", () => {
      setProfileTukangId(b.dataset.openTukang);
      rerender();
      window.scrollTo(0, 0);
    })
  );
  const job = root.querySelector('[data-action="sim-job"]');
  if (job) job.addEventListener("click", () => {
    addDemoJob(x.id, 5);
    rerender();
  });
  const reset = root.querySelector('[data-action="sim-reset"]');
  if (reset) reset.addEventListener("click", () => {
    resetDemoJobs(x.id);
    rerender();
  });
};
