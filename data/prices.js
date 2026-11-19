// Demo price list in rupiah. Illustrative only, not a quote.
// Tiers: economy, standard, premium (labels: i18n keys tier.<tier>).
// Item text: price.item.<id>; unit text: price.unit.<unit>.
// Each item has its own updatedAt (ISO date).
// pack: what one priced unit contains, when it is bought whole (a 50 kg cement
//   bag, a 5 kg paint pail); quantities are rounded up to whole packs.
// per: the price is for this many pieces, bought by the whole piece (bricks).
export const TIERS = ["economy", "standard", "premium"];

export const PRICES = [
  { id: "p01", unit: "bag", pack: { size: 50, unit: "kg" }, economy: 60000, standard: 68000, premium: 76000, updatedAt: "2026-11-01" },
  { id: "p02", unit: "m3", economy: 220000, standard: 260000, premium: 300000, updatedAt: "2026-11-01" },
  { id: "p03", unit: "per_1000", per: 1000, economy: 900000, standard: 1100000, premium: 1300000, updatedAt: "2026-10-20" },
  { id: "p04", unit: "m2", economy: 55000, standard: 85000, premium: 140000, updatedAt: "2026-10-20" },
  { id: "p05", unit: "pail_5kg", pack: { size: 5, unit: "kg" }, economy: 150000, standard: 280000, premium: 450000, updatedAt: "2026-10-15" },
  { id: "p06", unit: "length_4m", economy: 28000, standard: 38000, premium: 52000, updatedAt: "2026-10-15" },
  { id: "p07", unit: "length_6m", economy: 85000, standard: 105000, premium: 125000, updatedAt: "2026-10-28" },
  { id: "p08", unit: "roll_50m", economy: 280000, standard: 340000, premium: 420000, updatedAt: "2026-10-28" },
];
