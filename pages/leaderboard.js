// Peringkat tukang (design.md screen 19; spec leaderboard-escrow A1-A8).
// One board = one kabupaten/kota AND one skill; there is no national list.
// Default view: city + skill chips, what the score means in plain words, the
// ranked rows (score, "Tukang Baru" label). Detail layer per row: the five
// parts with their values and weights.
import { getRole } from "../lib/store.js";
import { getProfileTukang } from "../lib/profile.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { LEADERBOARD, ORDER } from "../lib/config.js";
import { COMPONENTS } from "../lib/leaderboard.js";
import { leaderboardFor, boardCities, boardSkills } from "../lib/standing.js";
import { boardHref, newTag } from "../components/rank.js";
import { avatar } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { esc } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "lb.title";

const pct = (w) => Math.round(w * 100);
const whole = (n) => Math.round(n);

// The board shown: the query, else the viewer's own domicile and trade.
export const pickBoard = (query = {}) => {
  const all = boardCities();
  const role = getRole();
  const me = role === "tukang" ? getProfileTukang() : null;
  const home = me ? me.city : DEMO_HOMEOWNER.city;
  const city = all.includes(query.city) ? query.city : all.includes(home) ? home : all[0];
  const skills = boardSkills(city);
  const pref = me && me.city === city ? me.skills[0] : "painting";
  const skill = skills.includes(query.skill) ? query.skill : skills.includes(pref) ? pref : skills[0];
  return { city, skill, cities: all, skills };
};

const chips = (list, on, href, label) => `<div class="chips-row">${list.map((v) => `<a class="chip${v === on ? " on" : ""}" href="${esc(href(v))}"${v === on ? ' aria-current="page"' : ""}>${esc(label(v))}</a>`).join("")}</div>`;

const meaning = () => `<section class="card lb-meaning">
<h2>${t("lb.meaningTitle")}</h2>
<ul class="lb-parts">${COMPONENTS.map((c) => `<li><strong>${t("lb.c." + c)}</strong><span class="meta">${t("lb.m." + c)}</span></li>`).join("")}</ul>
<p class="meta">${esc(tf("lb.rule", { days: LEADERBOARD.windowDays, start: LEADERBOARD.startScore }))}</p>
<p class="meta" data-gate>${esc(tf("lb.gate", { jobs: LEADERBOARD.gate.minJobs, owners: LEADERBOARD.gate.minOwners, days: LEADERBOARD.windowDays, cap: ORDER.collusion.maxJobs }))}</p>
</section>`;

const row = (r) => `<li class="card lb-row" data-tukang="${esc(r.tukang.id)}" data-score="${r.score.toFixed(4)}"${r.isNew ? ' data-new="1"' : ""}>
<details class="lb-d">
<summary>
<span class="lb-rank" aria-label="${esc(tf("lb.rankAria", { n: r.rank }))}">#${r.rank}</span>
${avatar(r.tukang.name)}
<span class="body"><strong class="lb-name">${esc(r.tukang.name)}</strong>${r.isNew ? ` ${newTag()}` : ""}
<span class="meta d-block">${esc(tf(r.jobs === 1 ? "lb.job1" : "lb.jobs", { n: r.jobs, days: LEADERBOARD.windowDays }))}</span></span>
<span class="lb-score"><strong class="price">${whole(r.score)}</strong><span class="meta">/100</span></span>
${icon("chevron-right", { size: 20, cls: "chev" })}
</summary>
<div class="layer-body">
<dl class="rows lb-comps">${COMPONENTS.map((c) => `<div><dt><strong>${t("lb.c." + c)}</strong><span class="meta d-block">${esc(tf("lb.weight", { pct: pct(LEADERBOARD.weights[c]) }))}</span></dt><dd><strong class="price">${whole(r.components[c])}</strong></dd></div>`).join("")}</dl>
<p class="meta">${esc(tf("lb.how", { k: LEADERBOARD.priorJobs, start: LEADERBOARD.startScore }))}</p>
<a class="btn tonal block" href="#/worker/${esc(r.tukang.id)}">${icon("user", { size: 20 })}${t("lb.profile")}</a>
</div>
</details>
</li>`;

export const render = (route = {}) => {
  const b = pickBoard(route.query || {});
  const rows = leaderboardFor(b.city, b.skill);
  // Sample history (DEMO data): the screen carries ONE SIMULASI label (Keputusan Final §3.28).
  return `<h1>${icon("trophy", { size: 24 })} ${t("lb.title")} <span class="tag sim">${t("sim")}</span></h1>
<p class="lead">${esc(tf("lb.lead", { days: LEADERBOARD.windowDays }))}</p>
<section class="card lb-pick">
<h2>${t("lb.city")}</h2>
${chips(b.cities, b.city, (c) => boardHref(c, b.skill), (c) => tr("city", c))}
<h2>${t("lb.skill")}</h2>
${chips(b.skills, b.skill, (s) => boardHref(b.city, s), (s) => tr("skill", s))}
</section>
<h2 class="lb-board">${esc(tf("lb.boardOf", { skill: tr("skill", b.skill), city: tr("city", b.city) }))}</h2>
${rows.length ? `<ol class="lb-list">${rows.map(row).join("")}</ol>` : `<section class="card empty"><h2>${t("lb.emptyTitle")}</h2><p class="meta">${t("lb.empty")}</p></section>`}
${meaning()}`;
};
