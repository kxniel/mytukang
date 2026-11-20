// Guided posting entry points: the "post a job" card (Cari) and the
// "continue your job" draft card (Home and Cari).
import { jobById, packageById } from "../data/catalog.js";
import { latestDraft, stepsFor } from "../lib/posting.js";
import { icon } from "./icons.js";
import { esc } from "../lib/format.js";
import { t, tf } from "../lib/i18n.js";

export const entryCard = () => `<a class="card entry-card" href="#/post">
<span class="trade-ic">${icon("clipboard-list")}</span>
<span class="body"><strong>${t("gp.entry.title")}</strong><span class="meta">${t("gp.entry.text")}</span></span>
${icon("chevron-right", { size: 20 })}
</a>`;

export const draftCard = () => {
  const d = latestDraft();
  if (!d) return "";
  const steps = stepsFor(d);
  const job = jobById(d.job);
  const what = job ? t("gp.job." + job.id) : t("gp.pkg." + packageById(d.package).id);
  return `<section class="card draft-card">
<div class="phead">
<span class="trade-ic">${icon("pencil")}</span>
<div class="body">
<h3>${t("gp.draft.title")}</h3>
<p class="meta">${esc(tf("gp.draft.text", { job: what, n: steps.indexOf(d.step) + 1, total: steps.length }))}</p>
</div>
</div>
<a class="btn tonal block" href="#/post">${t("gp.draft.continue")}</a>
</section>`;
};
