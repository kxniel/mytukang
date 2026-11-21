// Referral screen for work MyTukang does not offer in Phase 1 (never a dead end):
// leaking roof -> Phase 2 Roofing; clogged drain -> Phase 2 Plumbing;
// build from scratch and large renovations -> SBU-licensed partner directory
// (Phase 2). "Listrik mati" is NOT referred: it is the in-app Tier 2 job
// (pages/power-out.js, Keputusan Final v1.1 EL-01); an old link opens it.
// Nothing here creates a draft or a post.
import { redirectById } from "../data/catalog.js";
import { icon } from "../components/icons.js";
import { backLink } from "./worker.js";
import { t } from "../lib/i18n.js";
import * as powerOut from "./power-out.js";

export const titleKey = "redirect.title";
export const mount = (root, rerender, route = {}) => (route.id === "power_out" ? powerOut.mount(root, rerender) : undefined);

export const render = (route = {}) => {
  if (route.id === "power_out") return powerOut.render();
  const r = redirectById(route.id);
  if (!r) return `${backLink("#/post")}<div class="card empty">${icon("search", { size: 32 })}
<h2>${t("redirect.missingTitle")}</h2><a class="btn" href="#/post">${t("redirect.backToJobs")}</a></div>`;
  const back = r.id === "new_build" ? "#/post?step=package" : r.id === "large_reno" ? "#/post?step=reno" : "#/post?step=job";
  return `${backLink(back)}
<section class="card redirect-card">
<span class="trade-ic">${icon(r.icon)}</span>
<h1>${t("gp.redirect." + r.id)}</h1>
<p class="lead">${t("redirect.why." + r.id)}</p>
</section>
<section class="card">
<h2>${icon("map-pin", { size: 24 })}${t("redirect.where")}</h2>
<p><strong>${t("gp.redirect.target." + r.target)}</strong></p>
<p class="meta">${t("redirect.targetText." + r.target)}</p>
<p class="tags"><span class="tag">${t("redirect.phase2")}</span></p>
</section>
<h2>${t("redirect.nextTitle")}</h2>
<ul class="checks">
<li>${icon("check", { size: 20 })}<span>${t("redirect.next.other")}</span></li>
<li>${icon("check", { size: 20 })}<span>${t("redirect.next.later")}</span></li>
</ul>
${r.id === "new_build" || r.id === "large_reno"
    ? `<a class="btn block" href="#/post?step=package">${t("redirect.backToPackages")}</a>`
    : `<a class="btn block" href="#/post?step=job">${t("redirect.backToJobs")}</a>`}
<a class="btn block outline" href="#/home">${t("redirect.home")}</a>`;
};
