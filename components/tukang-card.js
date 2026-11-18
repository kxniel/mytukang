import { esc, rupiah, decimal } from "../lib/format.js";
import { t, tr } from "../lib/i18n.js";
import { isBeginner, statsFor } from "../lib/profile.js";

export const initials = (name) =>
  String(name ?? "").replace(/^(Pak|Bu)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();

export const tukangCard = (x) => {
  const s = statsFor(x);
  return `<article class="card tukang">
<div class="avatar" aria-hidden="true">${esc(initials(x.name))}</div>
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="muted small">${esc(tr("role", x.role))} · ${esc(tr("city", x.city))}</p>
<p class="small">${x.skills.slice(0, 3).map((k) => esc(tr("skill", k))).join(" · ")}</p>
<p class="meta"><span>${s.rating == null ? t("card.noReviews") : "★ " + decimal(s.rating) + " (" + s.reviewCount + ")"}</span>
<strong>${rupiah(x.dailyRate)}<span class="muted small"> ${t("card.perDay")}</span></strong></p>
${isBeginner(x) ? `<p><span class="tag">${esc(tr("badge", x.badge))}</span></p>` : ""}
</div>
</article>`;
};
