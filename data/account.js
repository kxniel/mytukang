// Demo seed for a new local account. Fictional figures, always shown with
// the `sim` label. Reputation is kept per role: reviews received as a
// homeowner never change the tukang score, and the other way round.
export const DEMO_REPUTATION = {
  homeowner: { rating: 4.8, reviewCount: 6 },
  tukang: { rating: 4.6, reviewCount: 14 },
};

// Demo homeowner profile. Fictional person. Village (desa) and district
// (kecamatan) are place names (proper nouns); city is an i18n key.
// place: data/places.js id of the home kecamatan (job location for matching,
// spec .kiro/specs/find-tukang/). Babakan Ciparay is the first cluster (product.md).
// jobs: past jobs with the tukang hired and the rating this homeowner gave.
export const DEMO_HOMEOWNER = {
  name: "Rina Kusuma",
  village: "Margahayu Utara",
  district: "Babakan Ciparay",
  city: "kota_bandung",
  place: "babakan_ciparay",
  jobs: [
    { id: "h1", tukangId: "t03", skill: "tiling", date: "2026-06-18", days: 3, ratingGiven: 5 },
    { id: "h2", tukangId: "t04", skill: "tiling_helper", date: "2026-06-18", days: 3, ratingGiven: 5 },
    { id: "h3", tukangId: "t06", skill: "water_pipes", date: "2026-07-05", days: 1, ratingGiven: 5 },
    { id: "h4", tukangId: "t07", skill: "painting", date: "2026-08-12", days: 2, ratingGiven: 4 },
    { id: "h5", tukangId: "t11", skill: "ceilings", date: "2026-09-02", days: 2, ratingGiven: 4 },
    { id: "h6", tukangId: "t10", skill: "window_grilles", date: "2026-10-01", days: 1, ratingGiven: 5 },
  ],
};
