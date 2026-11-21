// Homeowner role profile, Direction C (mockup c-full account.html). Returns
// HTML strings; all text through t()/tf()/tr(). The parts are exported so Akun
// shows the identity head on its index and the job history / ratings on their
// own sub-pages (spec design-audit R3; design §10.6).
import { DEMO_HOMEOWNER } from "../data/account.js";
import { byId } from "../data/tukang.js";
import { esc, decimal, formatDate } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { initials } from "../lib/format.js";
import { icon } from "./icons.js";
import { ratingIcons } from "./halloween.js";
import { ownerRecord } from "../lib/review.js";

const sim = () => `<span class="sim">${t("sim")}</span>`;
const stars = (k) => Array.from({ length: 5 }, (_, i) => icon("star", { size: 18, filled: i < k, cls: i < k ? "star" : "star off" })).join("");
const days = (n) => (n === 1 ? t("hp.day") : tf("hp.days", { n }));
const nameOf = (id) => byId(id)?.name ?? "—";
const titled = (key) => `<div class="hrow"><h2 class="grow">${t(key)}</h2>${sim()}</div>`;

// Job history (newest first) and the ratings given, from one list.
export const homeownerStats = (h = DEMO_HOMEOWNER) => {
  const jobs = [...h.jobs].sort((a, b) => b.date.localeCompare(a.date));
  const rated = jobs.filter((j) => j.ratingGiven != null);
  const avg = rated.length ? rated.reduce((s, j) => s + j.ratingGiven, 0) / rated.length : null;
  return { jobs, rated, avg };
};

// Identity head (mockup: face, name, side · place, phone).
export const homeownerHead = (h = DEMO_HOMEOWNER, phone = "") => `<div class="hrow" data-identity>
<span class="face lg" role="img" aria-label="${esc(t("profile.photo"))}">${esc(initials(h.name))}</span>
<div class="grow"><h1>${esc(h.name)}</h1>
<p class="meta">${t("hp.roleTag")} · ${esc(tf("hp.place", { village: h.village, district: h.district }))}, ${esc(tr("city", h.city))}</p>
${phone ? `<p class="small nowrap">${esc(phone)}</p>` : ""}</div>
</div>`;

export const homeownerJobs = (h = DEMO_HOMEOWNER) => {
  const { jobs } = homeownerStats(h);
  return `<section class="surface">
${titled("hp.jobsTitle")}
${jobs.length ? `<ul class="lines">${jobs.map((j) => `<li>
<span><strong>${esc(tr("skill", j.skill))}</strong><span class="small d-block">${esc(nameOf(j.tukangId))} · ${esc(formatDate(j.date))} · ${esc(days(j.days))}</span></span>
<span class="ctag ok">${icon("circle-check", { size: 16 })}${t("hp.done")}</span>
</li>`).join("")}</ul>` : `<p class="meta">${t("hp.jobsEmpty")}</p>`}
</section>`;
};

export const homeownerRatings = (h = DEMO_HOMEOWNER) => {
  const { rated, avg } = homeownerStats(h);
  return `<section class="surface sec">
${titled("hp.ratingsTitle")}
${rated.length ? `<p class="rating">${icon("star", { size: 18, filled: true, cls: "star" })}<strong>${decimal(avg)}</strong> <span class="meta">${esc(tf("hp.ratingsSummary", { n: rated.length }))}</span></p>
<ul class="lines">${rated.map((j) => `<li>
<span><strong>${esc(nameOf(j.tukangId))}</strong><span class="small d-block">${esc(tr("skill", j.skill))} · ${esc(formatDate(j.date))}</span></span>
<span class="stars" role="img" aria-label="${esc(tf("hp.starsAria", { n: j.ratingGiven }))}">${ratingIcons(j.ratingGiven, stars)}</span>
</li>`).join("")}</ul>
<p class="meta">${t("hp.ratingsNote")}</p>` : `<p class="meta">${t("hp.ratingsEmpty")}</p>`}
</section>`;
};

// The homeowner's fact record (Final AD-12, owner decision of 22 Nov 2026): neutral
// facts in the Final's words, never a star or an average. A homeowner with no
// jobs reads "Pemilik baru — belum ada riwayat" (Indonesian UI string).
export const homeownerRecord = (h = DEMO_HOMEOWNER, now = Date.now()) => {
  const r = ownerRecord(h, now);
  if (!r.jobs) return `<span class="meta" data-owner-record="new">${t("rec.new")}</span>`;
  return `<span class="facts" data-owner-record>
<span>${esc(tf("rec.paid", { k: r.paidOnTime, n: r.jobs }))}</span>
<span>${esc(tf("rec.meals", { k: r.meals, n: r.jobs }))}</span>
<span>${esc(tf("rec.cancel", { n: r.cancellations }))}</span>
</span>`;
};

export const homeownerProfile = (h = DEMO_HOMEOWNER, phone = "") => [homeownerHead(h, phone), homeownerJobs(h), homeownerRatings(h)].join("\n");
