// Permintaan (tukang mode tab): published jobs that match my skills. While I am
// Libur I am hidden from matching, so the list is replaced by a notice.
// ("Saya bisa" and quotes come in a later session.)
import { jobById } from "../data/catalog.js";
import { tradeById } from "../data/trades.js";
import { getProfileTukang } from "../lib/profile.js";
import { postsForTukang } from "../lib/posting.js";
import { stateOf } from "../lib/availability.js";
import { availTag } from "../components/tukang-card.js";
import { icon } from "../components/icons.js";
import { statusTag } from "./posted.js";
import { workClassLine } from "../components/work-class.js";
import { tradeIcon, sizeText, whenText } from "./post.js";
import { esc, rupiah } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const titleKey = "nav.requests";

const row = (p) => {
  const job = jobById(p.job);
  return `<section class="card job-row">
<div class="phead">${tradeIcon(tradeById(p.trade).file, 40)}
<div class="body"><h3>${esc(t("gp.job." + p.job))}</h3>
<p class="meta">${esc(`${sizeText(job, p.answers.size)} · ${whenText(p.answers)}`)}</p></div></div>
<p class="tags">${statusTag(p)}</p>
${workClassLine(p.workClass)}
<div class="card-foot"><span class="meta">${t("gp.estTotal")} <span class="tag sim">${t("sim")}</span></span><strong class="price nowrap">${rupiah(p.estimate.totalMid)}</strong></div>
</section>`;
};

export const render = () => {
  const me = getProfileTukang();
  const s = stateOf(me);
  const head = `<h1>${t("req.title")}</h1><p class="tags">${availTag(s.state)}</p>`;
  if (s.state === "off") return `${head}
<section class="card empty">${icon("moon", { size: 32 })}
<h2>${t("req.offTitle")}</h2><p class="meta">${t("req.offText")}</p>
<a class="btn" href="#/home">${t("req.offCta")}</a></section>`;
  const list = postsForTukang(me);
  if (!list.length) return `${head}
<section class="card empty">${icon("clipboard-list", { size: 32 })}
<h2>${t("req.emptyTitle")}</h2><p class="meta">${t("req.emptyText")}</p>
<a class="btn" href="#/home">${t("req.offCta")}</a></section>`;
  return `${head}
<p class="meta" role="status">${esc(tf("req.count", { n: list.length }))}</p>
${list.map(row).join("")}
<p class="note">${t("req.note")}</p>`;
};
