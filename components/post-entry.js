// Guided posting entry point: the "continue your job" draft card (Rumah only;
// Rumah owns "Posting Paket" in Direction C).
import { jobById, packageById } from "../data/catalog.js";
import { latestDraft, stepsFor } from "../lib/posting.js";
import { icon } from "./icons.js";
import { esc } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const draftCard = () => {
  const d = latestDraft();
  if (!d) return "";
  const steps = stepsFor(d);
  const job = jobById(d.job);
  const what = job ? t("gp.job." + job.id) : t("gp.pkg." + packageById(d.package).id);
  return `<section class="surface sec draft-card">
<div class="hrow">
<span class="mh" aria-hidden="true">${icon("pencil")}</span>
<div class="grow">
<h3>${t("gp.draft.title")}</h3>
<p class="meta">${esc(tf("gp.draft.text", { job: what, n: steps.indexOf(d.step) + 1, total: steps.length }))}</p>
</div>
</div>
<a class="btn tonal block" href="#/post">${t("gp.draft.continue")}</a>
</section>`;
};
