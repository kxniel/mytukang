import { getRole, setRole } from "../lib/store.js";

export const title = "Profil";

export const render = () => {
  const role = getRole();
  const btn = (id, label) =>
    `<button type="button" data-role="${id}"${role === id ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${label}</button>`;
  return `<h1>Profil</h1>
<div class="card">
<h2>Peran akun <span class="tag">SIMULASI</span></h2>
<p class="muted">Satu akun, dua peran. Peran ini hanya contoh di perangkat Anda.</p>
<div class="seg">${btn("pemilik", "Pemilik rumah")}${btn("tukang", "Tukang")}</div>
</div>
<div class="card">
<h2>Tentang MyTukang</h2>
<p class="muted">MyTukang adalah perusahaan teknologi yang mempertemukan pemilik rumah dan tukang. MyTukang bukan kontraktor, bukan pemberi kerja, bukan toko material, dan bukan bank. Tukang adalah mitra mandiri.</p>
</div>`;
};

export const mount = (root, rerender) => {
  root.querySelectorAll("[data-role]").forEach((b) =>
    b.addEventListener("click", () => {
      setRole(b.dataset.role);
      rerender();
    })
  );
};
