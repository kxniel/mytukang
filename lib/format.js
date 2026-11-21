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

// 3 -> "3", 3.5 -> "3,5" (id) or "3.5" (en). For metres and quantities.
export const formatNumber = (n, lang = document.documentElement.lang) => {
  const v = Math.round(Number(n) * 10) / 10;
  const s = Number.isInteger(v) ? String(v) : v.toFixed(1);
  return lang === "en" ? s : s.replace(".", ",");
};

// Fixed decimals, locale-aware: fixed(0.05, 4) -> "0,0500" (id) or "0.0500" (en).
// For AHSP coefficients and quantities, which must show every digit.
export const fixed = (n, digits, lang = document.documentElement.lang) => {
  const s = Number(n).toFixed(digits);
  return lang === "en" ? s : s.replace(".", ",");
};

// "08:00" -> "08.00" in Indonesian, "08:00" in English.
export const formatTime = (hhmm, lang = document.documentElement.lang) =>
  lang === "en" ? String(hhmm) : String(hhmm).replace(":", ".");

const WEEKDAYS = {
  id: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

// Weekday of an ISO date (0 = Sunday), computed in UTC so the time zone never shifts it.
export const weekday = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

// "2026-11-19" -> "Kamis, 19 Nov" (id) or "Thursday, 19 Nov" (en).
export const formatDay = (iso, lang = document.documentElement.lang) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return "";
  const l = WEEKDAYS[lang] ? lang : "id";
  return `${WEEKDAYS[l][weekday(iso)]}, ${d} ${MONTHS[l][m - 1]}`;
};

// i18n key for the greeting at a given hour (0-23), following Indonesian usage:
// pagi 04-10, siang 11-14, sore 15-17, malam 18-03.
export const greetingKey = (hour) => {
  const h = ((Math.floor(Number(hour)) % 24) + 24) % 24;
  if (h >= 4 && h < 11) return "greet.morning";
  if (h >= 11 && h < 15) return "greet.midday";
  if (h >= 15 && h < 18) return "greet.afternoon";
  return "greet.evening";
};

// First name for greetings: "Rina Kusuma" -> "Rina".
// "Pak Budi Santoso" -> "BS" (avatars; the header uses it without loading the tukang data).
export const initials = (name) =>
  String(name ?? "").replace(/^(Pak|Bu)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();

export const firstName = (name) => String(name ?? "").trim().split(/\s+/)[0] || "";

// Local time of a timestamp: "14.05" (id) or "14:05" (en).
export const clockOf = (ms, lang = document.documentElement.lang) => {
  const d = new Date(ms);
  return formatTime(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`, lang);
};

// Day and time of a timestamp: "Jumat, 20 Nov, 14.05".
export const stampOf = (ms, lang = document.documentElement.lang) => {
  const d = new Date(ms);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `${formatDay(iso, lang)}, ${clockOf(ms, lang)}`;
};
