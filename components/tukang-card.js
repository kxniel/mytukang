import { esc, rupiah } from "../lib/format.js";

const initials = (nama) =>
  nama.replace(/^(Pak|Bu)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export const tukangCard = (t) => `<article class="card tukang">
<div class="avatar" aria-hidden="true">${esc(initials(t.nama))}</div>
<div class="body">
<h3>${esc(t.nama)}</h3>
<p class="muted small">${esc(t.peran)} · ${esc(t.domisili)}</p>
<p class="small">${t.keahlian.slice(0, 3).map(esc).join(" · ")}</p>
<p class="meta"><span>${t.rating == null ? "Belum ada ulasan" : "★ " + t.rating.toFixed(1) + " (" + t.ulasan + ")"}</span>
<strong>${rupiah(t.tarifHarian)}<span class="muted small"> /hari</span></strong></p>
${t.label ? `<p><span class="tag">${esc(t.label)}</span></p>` : ""}
</div>
</article>`;
