// Job published: success (pumpkin + ghost), a short summary, then the tukang
// who match the job. Each card opens the existing worker profile; the one
// filled button opens the existing search for the same skill.
import { problemById } from "../data/problems.js";
import { tukangCardAt } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { pumpkin, peekGhost, stage } from "../components/halloween.js";
import { getPost, matchTukang } from "../lib/posting.js";
import { esc, rupiah, formatNumber } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const titleKey = "posted.title";

const missing = () => `<div class="card empty">${icon("clipboard-list", { size: 32 })}
<h2>${t("posted.missingTitle")}</h2><p class="meta">${t("posted.missingText")}</p>
<a class="btn" href="#/search">${t("posted.missingCta")}</a></div>`;

export const render = (route = {}) => {
  const post = getPost(route.id);
  const problem = post && problemById(post.problem);
  if (!problem) return missing();
  const e = post.estimate;
  const name = t("post.problem." + problem.id);
  const matches = matchTukang(problem);
  const q = encodeURIComponent(tr("skill", problem.skills[0]));
  return `<section class="card success">
${peekGhost(40)}
<div class="success-mark">${pumpkin(76, { glow: true })}<span class="success-ic">${icon("circle-check", { size: 40 })}</span></div>
<h1>${t("posted.title")}</h1>
<p class="lead">${esc(tf("posted.text", { job: name }))}</p>
</section>

<section class="card">
<div class="phead">
<span class="trade-ic">${icon(problem.icon)}</span>
<div class="body">
<h3>${esc(name)}</h3>
<p class="meta">${esc(tf(e.days === 1 ? "post.days.one" : "post.days.other", { n: e.days }))} · ${esc(tf("post.qty." + problem.id, { n: formatNumber(e.units) }))}</p>
</div>
<span class="tag sim">${t("sim")}</span>
</div>
<dl class="rows">
<div class="total"><dt>${t("post.estTotal")}</dt><dd><strong class="price nowrap">${rupiah(e.totalMid)}</strong></dd></div>
</dl>
</section>

<h2>${t("posted.matchTitle")}</h2>
${matches.length
  ? `<p class="meta" role="status">${esc(tf("posted.matchCount", { n: matches.length }))}</p>
${matches.map((x) => tukangCardAt(x, `#/worker/${x.id}?post=${post.id}`)).join("\n")}`
  : `<section class="card empty stage-card">
${stage()}
<h2>${t("posted.noneTitle")}</h2>
<p class="meta">${t("posted.noneText")}</p>
</section>`}
<a class="btn block" href="#/search?q=${q}">${t("posted.more")}</a>
<p class="note">${t("home.note")}</p>`;
};
