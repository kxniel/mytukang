// Peringkat tukang, Direction C (mockup c-full leaderboard.html; design §10.4;
// spec leaderboard-escrow A1-A8; Keputusan Final E-22, E-25, W-03).
// One board = one kabupaten/kota AND one skill; there is no national list.
// Reached from Akun only. Blocks in mockup order: the board title with the
// SIMULASI label, what is counted, the city and skill chips, the ranked rows
// (rank, initials, name, jobs counted, score), the "why only n" note with the
// E-22 gate and the plain meaning of each part, the footnote. Detail layer per
// row (closed): the five parts with their weights and values, the profile link.
// In Kostum Halloween only the palette changes: the house is not drawn here, so
// no resident appears (design §10.4; feature map "Halloween").
import { getRole } from "../lib/store.js";
import { getProfileTukang } from "../lib/profile.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { TRADES } from "../data/trades.js";
import { LEADERBOARD, ORDER } from "../lib/config.js";
import { COMPONENTS } from "../lib/leaderboard.js";
import { leaderboardFor, boardCities, boardSkills } from "../lib/standing.js";
import { boardHref } from "../components/rank.js";
import { tradeIcon } from "../components/trade-icon.js";
import { icon } from "../components/icons.js";
import { esc, initials } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { backLink } from "./worker.js";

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

// The trade glyph of a skill on its chip (mockup: data-tr on the skill chips).
const glyph = (skill) => {
  const tr0 = TRADES.find((x) => x.skills.includes(skill));
  return tr0 ? tradeIcon(tr0.file, 18) : "";
};

const chips = (list, on, href, label, aria, ic = () => "") => `<div class="scroller" role="group" aria-label="${esc(aria)}">${list.map((v) => `<a class="cchip" href="${esc(href(v))}"${v === on ? ' aria-current="page"' : ""}>${ic(v)}${esc(label(v))}</a>`).join("")}</div>`;

const row = (r, meId) => {
  const me = r.tukang.id === meId;
  return `<li class="lb-row" data-tukang="${esc(r.tukang.id)}" data-score="${r.score.toFixed(4)}"${r.isNew ? ' data-new="1"' : ""}${me ? ' data-me="1"' : ""}>
<details class="surface${me ? " sunk" : ""}">
<summary class="hrow">
<span class="price rk" aria-label="${esc(tf("lb.rankAria", { n: r.rank }))}">#${r.rank}</span>
<span class="face" aria-hidden="true">${esc(initials(r.tukang.name))}</span>
<span class="grow"><strong class="name">${esc(r.tukang.name)}</strong>${r.isNew ? ` <span class="ctag">${t("lb.new")}</span>` : ""}${me ? ` <span class="ctag brand">${t("lb.you")}</span>` : ""}
<span class="meta d-block">${esc(tf(r.jobs === 1 ? "lb.job1" : "lb.jobs", { n: r.jobs }))}</span></span>
<span class="price">${whole(r.score)}<span class="meta">/100</span></span>
${icon("chevron-right", { size: 20, cls: "chev" })}
</summary>
<ul class="lines">${COMPONENTS.map((c) => `<li><span>${t("lb.c." + c)} · ${esc(tf("lb.weight", { pct: pct(LEADERBOARD.weights[c]) }))}</span><strong class="price">${whole(r.components[c])}</strong></li>`).join("")}</ul>
<p class="small">${esc(tf("lb.how", { k: LEADERBOARD.priorJobs, start: LEADERBOARD.startScore }))}</p>
<a class="btn tonal sm block" href="#/worker/${esc(r.tukang.id)}">${esc(tf("lb.profile", { name: r.tukang.name }))}</a>
</details>
</li>`;
};

// Who gets on the board and what each part means (mockup "Kenapa hanya 2 tukang?").
const meaning = (n) => `<section class="surface sunk sec" data-meaning>
${n ? `<h3>${esc(tf("lb.whyFew", { n }))}</h3>` : ""}
<p class="meta" data-gate>${esc(tf("lb.gate", { jobs: LEADERBOARD.gate.minJobs, owners: LEADERBOARD.gate.minOwners, days: LEADERBOARD.windowDays, cap: ORDER.collusion.maxJobs }))}</p>
<h3 class="sec">${t("lb.meaningTitle")}</h3>
<div class="facts">${COMPONENTS.map((c) => `<span><b>${t("lb.c." + c)}</b>: ${t("lb.m." + c)}</span>`).join("")}</div>
<p class="small">${esc(tf("lb.rule", { days: LEADERBOARD.windowDays, start: LEADERBOARD.startScore }))}</p>
</section>`;

export const render = (route = {}) => {
  const b = pickBoard(route.query || {});
  const rows = leaderboardFor(b.city, b.skill);
  const meId = getRole() === "tukang" ? getProfileTukang()?.id : null;
  // Sample history (DEMO data): the screen carries ONE SIMULASI label (Keputusan Final §3.28).
  return `${backLink("#/account", "settings.back")}
<div class="hrow"><h1 class="grow">${esc(tf("lb.boardOf", { skill: tr("skill", b.skill), city: tr("city", b.city) }))}</h1><span class="sim">${t("sim")}</span></div>
<p class="lead">${esc(tf("lb.lead", { days: LEADERBOARD.windowDays }))}</p>
<div class="sec stack-8">
${chips(b.cities, b.city, (c) => boardHref(c, b.skill), (c) => tr("city", c), t("lb.city"))}
${chips(b.skills, b.skill, (s) => boardHref(b.city, s), (s) => tr("skill", s), t("lb.skill"), glyph)}
</div>
${rows.length ? `<ol class="lb-list sec stack-12">${rows.map((r) => row(r, meId)).join("")}</ol>` : `<section class="surface sec" data-lb-empty><h2>${t("lb.emptyTitle")}</h2><p class="meta">${t("lb.empty")}</p></section>`}
${meaning(rows.length)}
<p class="foot">${t("lb.foot")}</p>`;
};

// The chosen city and skill chips scroll into view (the scrollers can be wider than the screen).
export const mount = (root) => {
  root.querySelectorAll(".scroller").forEach((s) => {
    const on = s.querySelector("[aria-current]");
    if (on && typeof on.offsetLeft === "number") s.scrollLeft = Math.max(0, on.offsetLeft - s.offsetLeft - 16);
  });
};
