// Finding tukang: pure functions, no markup and no storage.
import { TRADES } from "../data/trades.js";

// Lowercase, no accents, single spaces.
export const normalize = (s) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

// Trades a tukang works in, in TRADES order.
export const tradesOf = (tukang) => TRADES.filter((tr) => tr.skills.some((s) => (tukang?.skills || []).includes(s)));

// Main trade: the trade of the first listed skill, else the first matching trade, else null.
export const mainTrade = (tukang) =>
  TRADES.find((tr) => tr.skills.includes(tukang?.skills?.[0])) || tradesOf(tukang)[0] || null;

export const inTrade = (tukang, tradeId) => {
  const trade = TRADES.find((tr) => tr.id === tradeId);
  return Boolean(trade) && trade.skills.some((s) => (tukang?.skills || []).includes(s));
};

// Every word of the query must appear in the tukang's searchable text.
// `textOf(tukang)` supplies that text (name, translated skills, city, trades),
// so this function stays independent of the UI language.
export const matchesQuery = (tukang, query, textOf) => {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const hay = normalize(textOf(tukang));
  return words.every((w) => hay.includes(w));
};

// Nearby order: tukang whose work area covers the city first, then higher
// rating, then more reviews, then name. Unrated tukang go after rated ones in
// the same area group. Returns a new array.
export const rankNearby = (list, city) => {
  const covers = (t) => (t.areas || [t.city]).includes(city);
  return [...list].sort((a, b) =>
    Number(covers(b)) - Number(covers(a))
    || (b.rating ?? -1) - (a.rating ?? -1)
    || (b.reviewCount || 0) - (a.reviewCount || 0)
    || String(a.name).localeCompare(String(b.name)));
};

export const searchTukang = (list, { query = "", trade = "" } = {}, textOf = (t) => t.name) =>
  list.filter((t) => (!trade || inTrade(t, trade)) && matchesQuery(t, query, textOf));
