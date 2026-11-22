// Peringkat tukang (spec leaderboard-escrow A1-A8; Keputusan Final E-22, E-25,
// W-03; layout K-14 of the combined fix session 2, presentation only).
// One board = one kabupaten/kota AND one skill; there is no national list.
// Reached from Akun only. Blocks: the board title with the SIMULASI label,
// what is counted, ONE filter bar ("Kota: … ▾" and "Keahlian: … ▾", each a
// bottom sheet with a type-to-search box and grouped lists: cities by plate
// with the viewer's own city pinned, skills under the 6 trades), the top-3
// podium (a seat with fewer than 3 qualifiers reads EMPTY plus the E-22
// requirement), dense rows from rank 4 (rank, initials, name, jobs, ONE
// score), the small "how scores are calculated" link (a sheet), the footnote.
// A worker's own row is pinned in the sticky bar; below the gate it shows a
// progress bar toward E-22. A row or seat opens its sheet: the five parts with
// their weights and values, and the profile link. No rank movement arrows.
// In Kostum Halloween only the palette changes (no house, no resident here).
import { getRole } from "../lib/store.js";
import { getProfileTukang } from "../lib/profile.js";
import { DEMO_HOMEOWNER } from "../data/account.js";
import { TRADES } from "../data/trades.js";
import { PLACES } from "../data/places.js";
import { LEADERBOARD, ORDER } from "../lib/config.js";
import { COMPONENTS, gateShare } from "../lib/leaderboard.js";
import { leaderboardFor, boardCities, boardSkills, standingOn, domicileRank } from "../lib/standing.js";
import { boardHref, progressText } from "../components/rank.js";
import { mountSheets } from "../components/sheet.js";
import { icon } from "../components/icons.js";
import { esc, initials } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";
import { backLink } from "./worker.js";

export const titleKey = "lb.title";

const pct = (w) => Math.round(w * 100);
const whole = (n) => Math.round(n);
const me = () => (getRole() === "tukang" ? getProfileTukang() : null);
// The worker's own row is pinned in the sticky bar (design §10.1 .bar).
export const hasBar = () => Boolean(me());

// The board shown: the query, else the viewer's own domicile and trade.
export const pickBoard = (query = {}) => {
  const all = boardCities();
  const x = me();
  const home = x ? x.city : DEMO_HOMEOWNER.city;
  const city = all.includes(query.city) ? query.city : all.includes(home) ? home : all[0];
  const skills = boardSkills(city);
  const pref = x && x.city === city ? x.skills[0] : "painting";
  const skill = skills.includes(query.skill) ? query.skill : skills.includes(pref) ? pref : skills[0];
  return { city, skill, cities: all, skills, home };
};

// ---- Sheets (components/sheet.js wires [data-open-sheet] / [data-close-sheet]) ----
const sheetBox = (id, title, body) => `<div class="sheet-wrap" id="${id}" hidden>
<div class="sheet-scrim" data-close-sheet></div>
<div class="sheet lb-sheet" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
<h2 id="${id}-title">${title}</h2>
${body}
<button type="button" class="btn quiet block" data-close-sheet>${t("common.close")}</button>
</div>
</div>`;

// A pick list: the search box, then groups [[heading, [[value, label, href, current]]]].
const pickSheet = (id, title, groups) => sheetBox(id, title, `<label class="label" for="${id}-q">${t("lb.search")}</label>
<input class="input" id="${id}-q" type="search" autocomplete="off" data-pick-filter="${id}" placeholder="${esc(t("lb.searchPh"))}">
${groups.filter(([, items]) => items.length).map(([head, items]) => `<section class="pick-group" data-pick-group>
<h3 class="sec">${esc(head)}</h3>
<ul class="surface idx pick">${items.map(([, label, href, on]) => `<li data-pick="${esc(label.toLowerCase())}"><a class="rowlink" href="${esc(href)}"${on ? ' aria-current="page"' : ""}><span class="grow">${esc(label)}</span>${on ? icon("check", { size: 20 }) : ""}</a></li>`).join("")}</ul>
</section>`).join("")}
<p class="meta sec" data-pick-none hidden>${t("lb.noMatch")}</p>`);

// Cities grouped by plate (data/places.js), the viewer's own city pinned on top.
const citySheet = (b) => {
  const plateOf = (c) => Object.values(PLACES).find((p) => p.city === c)?.plate || "";
  const item = (c) => [c, tr("city", c), boardHref(c, boardSkills(c).includes(b.skill) ? b.skill : boardSkills(c)[0]), c === b.city];
  // The plate expansion order (structure.md "Plate geography": D, K, F, Z, B, H, AB, T).
  const ORDER_OF = ["D", "K", "F", "Z", "B", "H", "AB", "T"];
  const rankOfPlate = (p) => (ORDER_OF.includes(p) ? ORDER_OF.indexOf(p) : ORDER_OF.length);
  const plates = [...new Set(b.cities.map(plateOf))].sort((x, y) => rankOfPlate(x) - rankOfPlate(y));
  const rest = b.cities.filter((c) => c !== b.home);
  return pickSheet("lb-city", t("lb.pickCity"), [
    ...(b.cities.includes(b.home) ? [[t("lb.yourCity"), [item(b.home)]]] : []),
    ...plates.map((p) => [p ? tf("lb.plate", { plate: p }) : t("lb.otherGroup"), rest.filter((c) => plateOf(c) === p).map(item)]),
  ]);
};

// Skills of this city grouped under the 6 parent trades.
const skillSheet = (b) => {
  const item = (s) => [s, tr("skill", s), boardHref(b.city, s), s === b.skill];
  const inTrade = new Set(TRADES.flatMap((x) => x.skills));
  return pickSheet("lb-skill", t("lb.pickSkill"), [
    ...TRADES.map((x) => [t("trade." + x.id), x.skills.filter((s) => b.skills.includes(s)).map(item)]),
    [t("lb.otherGroup"), b.skills.filter((s) => !inTrade.has(s)).map(item)],
  ]);
};

// Who gets on the board and what each part means.
const howSheet = () => sheetBox("lb-how", t("lb.howTitle"), `<p class="meta" data-gate>${esc(tf("lb.gate", { jobs: LEADERBOARD.gate.minJobs, owners: LEADERBOARD.gate.minOwners, days: LEADERBOARD.windowDays, cap: ORDER.collusion.maxJobs }))}</p>
<h3 class="sec">${t("lb.meaningTitle")}</h3>
<div class="facts">${COMPONENTS.map((c) => `<span><b>${t("lb.c." + c)} · ${esc(tf("lb.weight", { pct: pct(LEADERBOARD.weights[c]) }))}</b>: ${t("lb.m." + c)}</span>`).join("")}</div>
<p class="small">${esc(tf("lb.rule", { days: LEADERBOARD.windowDays, start: LEADERBOARD.startScore }))}</p>`);

// One ranked tukang: the five parts with their weights and values, the profile link.
const personSheet = (r) => sheetBox(`lb-p-${r.tukang.id}`, `#${r.rank} · ${esc(r.tukang.name)}`, `<p><span class="price">${whole(r.score)}</span> <span class="meta">${t("lb.outOf")}</span></p>
<ul class="lines">${COMPONENTS.map((c) => `<li><span>${t("lb.c." + c)} · ${esc(tf("lb.weight", { pct: pct(LEADERBOARD.weights[c]) }))}</span><strong class="price">${whole(r.components[c])}</strong></li>`).join("")}</ul>
<p class="small">${esc(tf("lb.how", { k: LEADERBOARD.priorJobs, start: LEADERBOARD.startScore }))}</p>
<a class="btn tonal block" href="#/worker/${esc(r.tukang.id)}">${esc(tf("lb.profile", { name: r.tukang.name }))}</a>`);

const jobsText = (n) => tf(n === 1 ? "lb.job1" : "lb.jobs", { n });
const tags = (r, meId) => `${r.isNew ? ` <span class="ctag">${t("lb.new")}</span>` : ""}${r.tukang.id === meId ? ` <span class="ctag brand">${t("lb.you")}</span>` : ""}`;
const need = () => esc(tf("lb.need", { jobs: LEADERBOARD.gate.minJobs, owners: LEADERBOARD.gate.minOwners, days: LEADERBOARD.windowDays }));

// The podium: seats 1-3 in rank order (CSS draws 2 · 1 · 3).
const podium = (rows, meId) => `<ol class="lb-podium sec" aria-label="${t("lb.top3")}">${[0, 1, 2].map((i) => {
  const r = rows[i];
  if (!r) return `<li class="lb-seat" data-empty-seat="${i + 1}"><span class="seat-in empty"><span class="rk">#${i + 1}</span><strong>${t("lb.emptySeat")}</strong><span class="small">${need()}</span></span></li>`;
  return `<li class="lb-row lb-seat" data-tukang="${esc(r.tukang.id)}" data-score="${r.score.toFixed(4)}"${r.isNew ? ' data-new="1"' : ""}${r.tukang.id === meId ? ' data-me="1"' : ""}>
<button type="button" class="seat-in" data-open-sheet="lb-p-${esc(r.tukang.id)}" aria-label="${esc(tf("lb.rowAria", { n: r.rank, name: r.tukang.name, score: whole(r.score) }))}">
<span class="rk">#${r.rank}</span><span class="face" aria-hidden="true">${esc(initials(r.tukang.name))}</span><strong class="name">${esc(r.tukang.name)}</strong>${tags(r, meId)}
<span class="price">${whole(r.score)}</span><span class="small">${esc(jobsText(r.jobs))}</span>
</button></li>`;
}).join("")}</ol>`;

// Rank 4 and below: one dense row each (GMGN style), one score right-aligned.
const dense = (r, meId) => `<li class="lb-row" data-tukang="${esc(r.tukang.id)}" data-score="${r.score.toFixed(4)}"${r.isNew ? ' data-new="1"' : ""}${r.tukang.id === meId ? ' data-me="1"' : ""}>
<button type="button" class="rowlink lb-dense" data-open-sheet="lb-p-${esc(r.tukang.id)}" aria-label="${esc(tf("lb.rowAria", { n: r.rank, name: r.tukang.name, score: whole(r.score) }))}">
<span class="rk">#${r.rank}</span><span class="face sm" aria-hidden="true">${esc(initials(r.tukang.name))}</span>
<span class="grow"><strong class="name">${esc(r.tukang.name)}</strong>${tags(r, meId)}<span class="meta">${esc(jobsText(r.jobs))}</span></span>
<span class="price">${whole(r.score)}</span>
</button></li>`;

// The viewer's own row, pinned (worker side): the rank when ranked; below the
// gate the progress toward E-22 as a bar; on another board, the own board.
const ownRow = (b, rows) => {
  const x = me();
  if (!x) return "";
  const onThis = x.city === b.city && x.skills.includes(b.skill);
  const st = onThis ? standingOn(x, b.skill) : null;
  const row = rows.find((r) => r.tukang.id === x.id);
  const face = `<span class="face sm" aria-hidden="true">${esc(initials(x.name))}</span>`;
  if (row) return `<div class="bar lb-me" data-lb-me="ranked"><span class="rk">#${row.rank}</span>${face}<span class="grow"><strong>${esc(x.name)}</strong> <span class="ctag brand">${t("lb.you")}</span><span class="meta d-block">${esc(jobsText(row.jobs))}</span></span><span class="price">${whole(row.score)}</span></div>`;
  const g = st ? st.gate : domicileRank(x)?.progress;
  const share = Math.round(100 * gateShare(g));
  const where = onThis ? "" : (() => { const own = domicileRank(x); return own ? `<a class="link" href="${esc(boardHref(own.city, own.skill))}">${esc(tf("lb.yourBoard", { skill: tr("skill", own.skill), city: tr("city", own.city) }))}</a>` : ""; })();
  return `<div class="bar lb-me" data-lb-me="${onThis ? "progress" : "other"}">${face}<span class="grow"><strong>${esc(x.name)}</strong>${st?.isNew ? ` <span class="ctag">${t("lb.new")}</span>` : ""}
${g ? `<span class="meta d-block">${esc(progressText(g))}</span>
<span class="lb-prog" role="progressbar" aria-label="${t("lb.progAria")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${share}"><span style="width:${share}%"></span></span>` : ""}
${where}</span>${st ? `<span class="price">${whole(st.score)}</span>` : ""}</div>`;
};

export const render = (route = {}) => {
  const b = pickBoard(route.query || {});
  const rows = leaderboardFor(b.city, b.skill);
  const meId = me()?.id || null;
  // Sample history (DEMO data): the screen carries ONE SIMULASI label (Keputusan Final §3.28).
  return `${backLink("#/account", "settings.back")}
<div class="hrow"><h1 class="grow">${esc(tf("lb.boardOf", { skill: tr("skill", b.skill), city: tr("city", b.city) }))}</h1><span class="sim">${t("sim")}</span></div>
<p class="lead">${esc(tf("lb.lead", { days: LEADERBOARD.windowDays }))}</p>
<div class="lb-filter sec" role="group" aria-label="${t("lb.filter")}">
<button type="button" class="cchip" data-open-sheet="lb-city">${esc(tf("lb.cityIs", { city: tr("city", b.city) }))}${icon("chevron-down", { size: 20 })}</button>
<button type="button" class="cchip" data-open-sheet="lb-skill">${esc(tf("lb.skillIs", { skill: tr("skill", b.skill) }))}${icon("chevron-down", { size: 20 })}</button>
</div>
${rows.length ? "" : `<p class="meta sec" data-lb-empty>${t("lb.empty")}</p>`}
${podium(rows, meId)}
${rows.length > 3 ? `<ol class="surface idx lb-list sec" start="4">${rows.slice(3).map((r) => dense(r, meId)).join("")}</ol>` : ""}
<button type="button" class="link sec" data-open-sheet="lb-how">${icon("info", { size: 20 })}${t("lb.howTitle")}</button>
<p class="foot">${t("lb.foot")}</p>
${citySheet(b)}
${skillSheet(b)}
${howSheet()}
${rows.map(personSheet).join("")}
${ownRow(b, rows)}`;
};

// The search box of a pick sheet hides the rows (and groups) that do not match.
export const mount = (root) => {
  mountSheets(root, () => {});
  root.querySelectorAll("[data-pick-filter]").forEach((q) => q.addEventListener("input", () => {
    const sheet = root.querySelector("#" + q.dataset.pickFilter);
    const v = q.value.trim().toLowerCase();
    let any = false;
    sheet.querySelectorAll("[data-pick-group]").forEach((g) => {
      let n = 0;
      g.querySelectorAll("[data-pick]").forEach((li) => { const hit = !v || li.dataset.pick.includes(v); li.hidden = !hit; n += hit ? 1 : 0; });
      g.hidden = !n;
      any = any || n > 0;
    });
    const none = sheet.querySelector("[data-pick-none]");
    if (none) none.hidden = any;
  }));
};
