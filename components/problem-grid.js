// Guided posting entry: big everyday-problem choices and the "continue your
// draft" card. Shown on Cari. The card also shows on Home.
import { PROBLEMS, problemById } from "../data/problems.js";
import { draftProblems, latestDraft, STEPS } from "../lib/posting.js";
import { icon } from "./icons.js";
import { t, tf } from "../lib/i18n.js";

// Screen step number: 1 is the problem choice, then photo, measure, review.
export const stepNumber = (step) => STEPS.indexOf(step) + 2;
export const TOTAL_STEPS = STEPS.length + 1;

export const problemGrid = () => {
  const drafts = new Set(draftProblems());
  return `<ul class="choices">${PROBLEMS.map((p) => `<li>
<a class="choice" href="#/post/${p.id}">
<span class="choice-ic">${icon(p.icon, { size: 32 })}</span>
<span class="choice-name">${t("post.problem." + p.id)}</span>
${drafts.has(p.id) ? `<span class="tag">${t("post.draftTag")}</span>` : ""}
</a>
</li>`).join("")}</ul>`;
};

export const draftCard = () => {
  const d = latestDraft();
  const p = d && problemById(d.problem);
  if (!p) return "";
  return `<section class="card draft-card">
<div class="phead">
<span class="trade-ic">${icon(p.icon)}</span>
<div class="body">
<h3>${t("post.draftTitle")}</h3>
<p class="meta">${tf("post.draftText", { job: t("post.problem." + p.id), n: stepNumber(d.step), total: TOTAL_STEPS })}</p>
</div>
</div>
<a class="btn tonal block" href="#/post/${p.id}">${t("post.draftContinue")}</a>
</section>`;
};
