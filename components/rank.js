// Domicile rank cell (spec leaderboard-escrow A1, E1): "#1 of 3" on the board
// of the tukang's kabupaten/kota and first skill, linking to that board.
import { esc } from "../lib/format.js";
import { t, tf, tr } from "../lib/i18n.js";

export const boardHref = (city, skill) => `#/leaderboard?city=${encodeURIComponent(city)}&skill=${encodeURIComponent(skill)}`;

export const newTag = () => `<span class="tag lb-new">${t("lb.new")}</span>`;

// Plain progress toward the E-22 gate (counts after the pair cap).
export const progressText = (g) => tf("lb.progress", { jobs: g.jobs, needJobs: g.needJobs, owners: g.owners, needOwners: g.needOwners });

export const rankCell = (rank) => {
  if (!rank) return `<span class="meta">${t("tp.unranked")}</span>`;
  const where = `<span class="meta rank-where">${esc(tf("tp.rankWhere", { skill: tr("skill", rank.skill), city: tr("city", rank.city) }))}</span>`;
  // Never a paid job: the existing "Tukang Baru" + starting score 50.
  if (!rank.ranked && rank.isNew) return `${newTag()} <span class="meta d-block" data-start-score>${esc(tf("lb.startScore", { score: Math.round(rank.score) }))}</span>${where}`;
  if (!rank.ranked) return `<span class="meta d-block" data-progress="${rank.progress.jobs}/${rank.progress.owners}">${esc(progressText(rank.progress))}</span>${where}`;
  return `<a class="link" href="${esc(boardHref(rank.city, rank.skill))}">${esc(tf("tp.rankValue", rank))}</a>
<span class="meta rank-where">${esc(tf("tp.rankWhere", { skill: tr("skill", rank.skill), city: tr("city", rank.city) }))}</span>${rank.isNew ? ` ${newTag()}` : ""}`;
};
