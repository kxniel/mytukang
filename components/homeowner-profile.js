// Homeowner role profile. Returns HTML strings; all text through t()/tf()/tr().
import { DEMO_HOMEOWNER } from "../data/account.js";
import { byId } from "../data/tukang.js";
import { esc, decimal, formatDate } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { initials } from "./tukang-card.js";

const sim = () => `<span class="tag">${t("sim")}</span>`;
const days = (n) => (n === 1 ? t("hp.day") : tf("hp.days", { n }));
const nameOf = (id) => byId(id)?.name ?? "—";

export const homeownerProfile = (h = DEMO_HOMEOWNER) => {
  const jobs = [...h.jobs].sort((a, b) => b.date.localeCompare(a.date));
  const rated = jobs.filter((j) => j.ratingGiven != null);
  const avg = rated.length ? rated.reduce((s, j) => s + j.ratingGiven, 0) / rated.length : null;
  return `<div class="card">
<div class="phead">
<div class="avatar lg" role="img" aria-label="${esc(t("profile.photo"))}">${esc(initials(h.name))}</div>
<div class="body">
<h2>${esc(h.name)}</h2>
<p class="tags"><span class="tag">${t("hp.roleTag")}</span></p>
<p class="muted small">${esc(tf("hp.place", { village: h.village, district: h.district }))}</p>
<p class="muted small">${esc(tr("city", h.city))}</p>
</div>
</div>
</div>
<div class="card">
<h2>${t("hp.jobsTitle")} ${sim()}</h2>
${jobs.length ? `<ul class="list">${jobs.map((j) => `<li>
<div class="avatar sm" aria-hidden="true">${esc(initials(nameOf(j.tukangId)))}</div>
<div class="body"><p><strong>${esc(tr("skill", j.skill))}</strong></p>
<p class="small muted">${esc(nameOf(j.tukangId))} · ${esc(formatDate(j.date))} · ${esc(days(j.days))}</p></div>
<span class="small muted nowrap">${t("hp.done")}</span>
</li>`).join("")}</ul>` : `<p class="muted">${t("hp.jobsEmpty")}</p>`}
</div>
<div class="card">
<h2>${t("hp.ratingsTitle")} ${sim()}</h2>
${rated.length ? `<p><strong>★ ${decimal(avg)}</strong> <span class="muted small">${esc(tf("hp.ratingsSummary", { n: rated.length }))}</span></p>
<ul class="list">${rated.map((j) => `<li>
<div class="body"><p>${esc(nameOf(j.tukangId))}</p>
<p class="small muted">${esc(tr("skill", j.skill))} · ${esc(formatDate(j.date))}</p></div>
<span class="stars" aria-label="${esc(tf("hp.starsAria", { n: j.ratingGiven }))}">${"★".repeat(j.ratingGiven)}<span class="off">${"★".repeat(5 - j.ratingGiven)}</span></span>
</li>`).join("")}</ul>
<p class="small muted">${t("hp.ratingsNote")}</p>` : `<p class="muted">${t("hp.ratingsEmpty")}</p>`}
</div>`;
};
