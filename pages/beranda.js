import { TUKANG } from "../data/tukang.js";
import { tukangCard } from "../components/tukang-card.js";
import { getRole } from "../lib/store.js";

export const title = "Beranda";

export const render = () => {
  const tukang = getRole() === "tukang";
  return `<section class="intro">
<h1>${tukang ? "Siap terima kerja?" : "Cari tukang harian"}</h1>
<p class="muted">${
    tukang
      ? "Tampilan peran Tukang (SIMULASI). Lengkapi profil Anda agar mudah ditemukan pemilik rumah."
      : "Temukan mitra tukang mandiri di sekitar Anda."
  }</p>
</section>
<h2>Tukang di sekitar Anda</h2>
${TUKANG.slice(0, 4).map(tukangCard).join("")}
<p class="note">Data contoh untuk demo. MyTukang mempertemukan Anda dengan mitra tukang mandiri dan bukan kontraktor.</p>`;
};
