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

// Direction C (undrawn screen under the coverage rule, design §10.8): surfaces,
// a callout, the SIMULASI pill on the partner directory (Final §3.8: the
// directory is an example in this demo), one filled button.
export const render = (route = {}) => {
  if (route.id === "power_out") return powerOut.render();
  const r = redirectById(route.id);
  if (!r) return `${backLink("#/post")}<section class="surface sec" data-redirect-missing>
<h2>${t("redirect.missingTitle")}</h2><a class="btn block" href="#/post">${t("redirect.backToJobs")}</a></section>`;
  const back = r.id === "new_build" ? "#/post?step=package" : r.id === "large_reno" ? "#/post?step=reno" : "#/post?step=job";
  const directory = r.target === "sbu_partners";
  return `${backLink(back)}
<section class="surface sec" data-redirect="${r.id}">
<div class="hrow"><span class="ico" aria-hidden="true">${icon(r.icon, { size: 24 })}</span><h1 class="grow">${t("gp.redirect." + r.id)}</h1></div>
<p class="sec">${t("redirect.why." + r.id)}</p>
</section>
<section class="surface sec" data-redirect-target="${r.target}">
<div class="hrow"><h2 class="grow">${t("redirect.where")}</h2>${directory ? `<span class="sim">${t("sim")}</span>` : ""}</div>
<p><strong>${t("gp.redirect.target." + r.target)}</strong></p>
<p class="meta">${t("redirect.targetText." + r.target)}</p>
<p class="sec"><span class="ctag">${t("redirect.phase2")}</span></p>
</section>
<p class="callout sec"><strong>${t("redirect.nextTitle")}</strong><br>${t("redirect.next.other")} ${t("redirect.next.later")}</p>
${r.id === "new_build" || r.id === "large_reno"
    ? `<a class="btn block" href="#/post?step=package">${t("redirect.backToPackages")}</a>`
    : `<a class="btn block" href="#/post?step=job">${t("redirect.backToJobs")}</a>`}
<a class="btn quiet block" href="#/home">${t("redirect.home")}</a>`;
};
