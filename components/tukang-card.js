import { esc, rupiah, decimal } from "../lib/format.js";
import { t, tr } from "../lib/i18n.js";

const initials = (nama) =>
  nama.replace(/^(Pak|Bu)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export const tukangCard = (x) => `<article class="card tukang">
<div class="avatar" aria-hidden="true">${esc(initials(x.nama))}</div>
<div class="body">
<h3>${esc(x.nama)}</h3>
<p class="muted small">${esc(tr("peran", x.peran))} · ${esc(x.domisili)}</p>
<p class="small">${x.keahlian.slice(0, 3).map((s) => esc(tr("skill", s))).join(" · ")}</p>
<p class="meta"><span>${x.rating == null ? t("card.noReviews") : "★ " + decimal(x.rating) + " (" + x.ulasan + ")"}</span>
<strong>${rupiah(x.tarifHarian)}<span class="muted small"> ${t("card.perDay")}</span></strong></p>
${x.label ? `<p><span class="tag">${esc(t("label.pemula"))}</span></p>` : ""}
</div>
</article>`;
