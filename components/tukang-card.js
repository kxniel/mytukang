import { esc, rupiah, decimal } from "../lib/format.js";
import { t, tr } from "../lib/i18n.js";
import { isBeginner, isVerified, statsFor } from "../lib/profile.js";
import { icon } from "./icons.js";

export const initials = (name) =>
  String(name ?? "").replace(/^(Pak|Bu)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();

// Initials on a tonal container: always renders, offline, never a broken image.
export const avatar = (name, size = "") =>
  `<span class="avatar${size ? " " + size : ""}" aria-hidden="true">${esc(initials(name))}</span>`;

// "★ 4,8 (52)" with a Lucide star, or "No reviews yet".
export const ratingLine = (s) => (s.rating == null
  ? `<span class="meta">${t("card.noReviews")}</span>`
  : `<span class="rating">${icon("star", { size: 16, filled: true, cls: "star" })}<strong>${decimal(s.rating)}</strong> <span class="meta">(${esc(s.reviewCount)})</span></span>`);

export const priceBadge = (amount, unitKey = "card.perDay") =>
  `<span class="price-badge">${rupiah(amount)}<span class="unit">${t(unitKey)}</span></span>`;

export const verifiedTag = () => `<span class="tag ok">${icon("badge-check", { size: 16 })}${t("tp.verified")}</span>`;

// Availability pill (lib/availability.js): text + icon, never colour alone.
export const availTag = (state) => `<span class="tag avail-${state}">${icon(state === "working" ? "hammer" : state === "off" ? "moon" : "circle-check", { size: 16 })}${t("avail." + state)}</span>`;

// href: where the card opens (default: the worker profile). state: optional availability.
export const tukangCardAt = (x, href = "#/worker/" + x.id, state = "") => {
  const s = statsFor(x);
  return `<a class="card tukang" href="${esc(href)}">
${avatar(x.name)}
<div class="body">
<h3>${esc(x.name)}</h3>
<p class="meta">${esc(tr("role", x.role))} · ${esc(tr("city", x.city))}</p>
<p class="skills">${x.skills.slice(0, 3).map((k) => esc(tr("skill", k))).join(" · ")}</p>
<p class="tags">${state ? availTag(state) : ""}${isVerified(x) ? verifiedTag() : ""}${isBeginner(x) ? `<span class="tag">${esc(tr("badge", x.badge))}</span>` : ""}</p>
<div class="card-foot">${ratingLine(s)}${priceBadge(x.dailyRate)}</div>
</div>
</a>`;
};

export const tukangCard = (x) => tukangCardAt(x);
