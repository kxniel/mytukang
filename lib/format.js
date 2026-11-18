const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// Escape any dynamic text before putting it into an HTML string.
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

// Format a rupiah amount with dot thousands separators, for example Rp300.000.
export const rupiah = (n) =>
  n == null ? "—" : "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const MONTHS = {
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

// Format an ISO date (YYYY-MM-DD) as "18 Nov 2026" in the given language.
export const formatDate = (iso, lang = document.documentElement.lang) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return y && m && d ? `${d} ${(MONTHS[lang] || MONTHS.id)[m - 1]} ${y}` : "";
};

// One decimal, locale-aware separator (4,8 in Indonesian, 4.8 in English).
export const decimal = (n, lang = document.documentElement.lang) =>
  n.toFixed(1).replace(".", lang === "en" ? "." : ",");

// "08:00" -> "08.00" in Indonesian, "08:00" in English.
export const formatTime = (hhmm, lang = document.documentElement.lang) =>
  lang === "en" ? String(hhmm) : String(hhmm).replace(":", ".");
