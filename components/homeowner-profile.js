// Homeowner role profile. Returns HTML strings; all text through t()/tf()/tr().
// The parts are exported so Akun can show the head card on its index and the
// job history / ratings on their own sub-pages (spec design-audit R3); the
// HTML of every part is unchanged.
import { DEMO_HOMEOWNER } from "../data/account.js";
import { byId } from "../data/tukang.js";
import { esc, decimal, formatDate } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { initials } from "./tukang-card.js";
import { icon } from "./icons.js";
import { ratingIcons } from "./halloween.js";

const sim = () => `<span class="tag sim">${t("sim")}</span>`;
const stars = (k) => Array.from({ length: 5 }, (_, i) => icon("star", { size: 18, filled: i < k, cls: i < k ? "star" : "star off" })).join("");
const days = (n) => (n === 1 ? t("hp.day") : tf("hp.days", { n }));
const nameOf = (id) => byId(id)?.name ?? "—";

// Job history (newest first) and the ratings given, from one list.
export const homeownerStats = (h = DEMO_HOMEOWNER) => {
  const jobs = [...h.jobs].sort((a, b) => b.date.localeCompare(a.date));
  const rated = jobs.filter((j) => j.ratingGiven != null);
  const avg = rated.length ? rated.reduce((s, j) => s + j.ratingGiven, 0) / rated.length : null;
  return { jobs, rated, avg };
};

export const homeownerHead = (h = DEMO_HOMEOWNER) => `<div class="card">
<div class="phead">
<div class="avatar lg" role="img" aria-label="${esc(t("profile.photo"))}">${esc(initials(h.name))}</div>
<div class="body">
<h2>${esc(h.name)}</h2>
<p class="tags"><span class="tag">${t("hp.roleTag")}</span></p>
<p class="meta">${esc(tf("hp.place", { village: h.village, district: h.district }))}</p>
<p class="meta">${esc(tr("city", h.city))}</p>
</div>
</div>
</div>`;

export const homeownerJobs = (h = DEMO_HOMEOWNER) => {
  const { jobs } = homeownerStats(h);
  return `<div class="card">
<h2>${t("hp.jobsTitle")} ${sim()}</h2>
${jobs.length ? `<ul class="list">${jobs.map((j) => `<li>
<div class="avatar sm" aria-hidden="true">${esc(initials(nameOf(j.tukangId)))}</div>
<div class="body"><h3>${esc(tr("skill", j.skill))}</h3>
<p class="meta">${esc(nameOf(j.tukangId))} · ${esc(formatDate(j.date))} · ${esc(days(j.days))}</p></div>
<span class="tag ok">${icon("circle-check", { size: 16 })}${t("hp.done")}</span>
</li>`).join("")}</ul>` : `<p class="meta">${t("hp.jobsEmpty")}</p>`}
</div>`;
};

export const homeownerRatings = (h = DEMO_HOMEOWNER) => {
  const { rated, avg } = homeownerStats(h);
  return `<div class="card">
<h2>${t("hp.ratingsTitle")} ${sim()}</h2>
${rated.length ? `<p class="rating">${icon("star", { size: 18, filled: true, cls: "star" })}<strong>${decimal(avg)}</strong> <span class="meta">${esc(tf("hp.ratingsSummary", { n: rated.length }))}</span></p>
<ul class="list">${rated.map((j) => `<li>
<div class="body"><h3>${esc(nameOf(j.tukangId))}</h3>
<p class="meta">${esc(tr("skill", j.skill))} · ${esc(formatDate(j.date))}</p></div>
<span class="stars" role="img" aria-label="${esc(tf("hp.starsAria", { n: j.ratingGiven }))}">${ratingIcons(j.ratingGiven, stars)}</span>
</li>`).join("")}</ul>
<p class="meta">${t("hp.ratingsNote")}</p>` : `<p class="meta">${t("hp.ratingsEmpty")}</p>`}
</div>`;
};

export const homeownerProfile = (h = DEMO_HOMEOWNER) => [homeownerHead(h), homeownerJobs(h), homeownerRatings(h)].join("\n");
