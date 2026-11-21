// Material price RANGES (Keputusan Final v1.1 DB-06, DB-02, DB-07, BH-18).
// The system never shows a single "current" price: every item carries a
// range (min-max) per tier + the city it was sampled in + the sample date +
// the source, and every screen that shows a material price shows the range,
// the city, the sample date, the source and the warning "harga dapat berubah
// - konfirmasi ke toko". DEMO data: these ranges are illustrative demo
// figures (source "demo"), NOT a store sample; they are replaced by the
// monthly price refresh (DB-05) before launch.
// Tiers: economy, standard, premium (labels: i18n keys tier.<tier>).
// Item text: price.item.<id>; unit text: price.unit.<unit>; source text:
// price.source.<source>; city: an i18n city key.
// range: { <tier>: [min, max] } in rupiah per priced unit.
// sampledAt: ISO date of the sample. p03 (red brick) is deliberately kept at
//   2026-10-15 as the one stale example, so the "not yet verified, left out
//   of the total" path stays visible (brick wall estimate).
// pack: what one priced unit contains, when it is bought whole (a 50 kg cement
//   bag, a 5 kg paint pail); quantities are rounded up to whole packs.
// per: the price is for this many pieces, bought by the whole piece (bricks).
export const TIERS = ["economy", "standard", "premium"];

const DEMO = { city: "kota_bandung", source: "demo" };

export const PRICES = [
  { id: "p01", unit: "bag", pack: { size: 50, unit: "kg" }, range: { economy: [56000, 64000], standard: [64000, 72000], premium: [72000, 80000] }, sampledAt: "2026-11-12", ...DEMO },
  { id: "p02", unit: "m3", range: { economy: [200000, 240000], standard: [240000, 280000], premium: [280000, 320000] }, sampledAt: "2026-11-14", ...DEMO },
  { id: "p03", unit: "per_1000", per: 1000, range: { economy: [850000, 950000], standard: [1000000, 1200000], premium: [1200000, 1400000] }, sampledAt: "2026-10-15", ...DEMO },
  { id: "p04", unit: "m2", range: { economy: [50000, 60000], standard: [75000, 95000], premium: [120000, 160000] }, sampledAt: "2026-11-10", ...DEMO },
  { id: "p05", unit: "pail_5kg", pack: { size: 5, unit: "kg" }, range: { economy: [140000, 160000], standard: [260000, 300000], premium: [420000, 480000] }, sampledAt: "2026-11-18", ...DEMO },
  { id: "p06", unit: "length_4m", range: { economy: [26000, 30000], standard: [35000, 41000], premium: [48000, 56000] }, sampledAt: "2026-11-11", ...DEMO },
  { id: "p07", unit: "length_6m", range: { economy: [80000, 90000], standard: [98000, 112000], premium: [118000, 132000] }, sampledAt: "2026-11-16", ...DEMO },
  { id: "p08", unit: "roll_50m", range: { economy: [260000, 300000], standard: [320000, 360000], premium: [400000, 440000] }, sampledAt: "2026-11-19", ...DEMO },
];

// The range of one tier, [min, max] (null when the tier is unknown).
export const tierRange = (price, tier) => (Array.isArray(price?.range?.[tier]) ? price.range[tier] : null);

// The midpoint of a tier's range. Used ONLY as the arithmetic basis of an
// estimate total; it is never shown as "the price" (DB-06).
export const tierMid = (price, tier) => {
  const r = tierRange(price, tier);
  return r ? Math.round((r[0] + r[1]) / 2) : 0;
};

// DB-07: a range wider than 40% (max / min - 1) is "data tipis".
export const isThin = (price, tier) => {
  const r = tierRange(price, tier);
  return Boolean(r) && r[0] > 0 && r[1] / r[0] - 1 > 0.4;
};
