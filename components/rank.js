// Domicile rank cell (spec leaderboard-escrow A1, E1): "#1 of 3" on the board
// of the tukang's kabupaten/kota and first skill, linking to that board.
import { esc } from "../lib/format.js";
import { icon } from "./icons.js";
import { t, tf, tr } from "../lib/i18n.js";

export const boardHref = (city, skill) => `#/leaderboard?city=${encodeURIComponent(city)}&skill=${encodeURIComponent(skill)}`;

export const newTag = () => `<span class="tag lb-new">${t("lb.new")}</span>`;

// Plain progress toward the E-22 gate (counts after the pair cap).
export const progressText = (g) => tf("lb.progress", { jobs: g.jobs, needJobs: g.needJobs, owners: g.owners, needOwners: g.needOwners });

// The tukang's own standing line (Akun > Peringkatmu): the rank past the E-22
// gate, Tukang Baru, or the plain progress toward the gate.
export const myRankLine = (rank) => {
  if (!rank) return t("tp.unranked");
  const where = tf("tp.rankWhere", { skill: tr("skill", rank.skill), city: tr("city", rank.city) });
  if (rank.ranked) return `${tf("tp.rankValue", rank)} · ${where}`;
  if (rank.isNew) return `${t("lb.new")} · ${tf("lb.startScore", { score: Math.round(rank.score) })} · ${where}`;
  return progressText(rank.progress);
};

// The profile shows only the leaderboard BADGE and the review rating; the board
// is its own screen (Keputusan Final v1.1 E-25). Ranked past the E-22 gate: the
// "on the leaderboard" badge (a label, not a link: the board is its own
// screen); never a paid job: "Tukang Baru".
export const rankBadge = (rank) => {
  if (!rank) return "";
  if (rank.ranked) return `<span class="tag lb-badge" data-lb-badge>${icon("trophy", { size: 16 })}${t("lb.badgeOn")}</span>`;
  return rank.isNew ? newTag() : "";
};

// The board's own rows and the tukang's own standing view (Beranda) only.
// The same badge as a Direction C tag (worker profile tag row, mockup worker-profile.html).
export const rankTag = (rank) => {
  if (!rank) return "";
  if (rank.ranked) return `<span class="ctag brand" data-lb-badge>${icon("trophy", { size: 16 })}${t("lb.badgeOn")}</span>`;
  return rank.isNew ? `<span class="ctag">${t("lb.new")}</span>` : "";
};

export const rankCell = (rank) => {
  if (!rank) return `<span class="meta">${t("tp.unranked")}</span>`;
  const where = `<span class="meta rank-where">${esc(tf("tp.rankWhere", { skill: tr("skill", rank.skill), city: tr("city", rank.city) }))}</span>`;
  // Never a paid job: the existing "Tukang Baru" + starting score 50.
  if (!rank.ranked && rank.isNew) return `${newTag()} <span class="meta d-block" data-start-score>${esc(tf("lb.startScore", { score: Math.round(rank.score) }))}</span>${where}`;
  if (!rank.ranked) return `<span class="meta d-block" data-progress="${rank.progress.jobs}/${rank.progress.owners}">${esc(progressText(rank.progress))}</span>${where}`;
  return `<a class="link" href="${esc(boardHref(rank.city, rank.skill))}">${esc(tf("tp.rankValue", rank))}</a>
<span class="meta rank-where">${esc(tf("tp.rankWhere", { skill: tr("skill", rank.skill), city: tr("city", rank.city) }))}</span>${rank.isNew ? ` ${newTag()}` : ""}`;
};
