const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// Escape any dynamic text before putting it into an HTML string.
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

export const rupiah = (n) =>
  n == null ? "—" : "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export const tanggal = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return y && m && d ? `${d} ${BULAN[m - 1]} ${y}` : "";
};

// One decimal, locale-aware separator (4,8 in Indonesian, 4.8 in English).
export const decimal = (n, lang = document.documentElement.lang) =>
  n.toFixed(1).replace(".", lang === "en" ? "." : ",");
