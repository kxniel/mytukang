// Demo price list in rupiah. Illustrative only, not a quote.
// Tiers: economy ("Hemat"), standard ("Standar"), premium ("Premium").
// Each item has its own updatedAt (ISO date).
export const TIERS = ["economy", "standard", "premium"];

export const PRICES = [
  { id: "p01", item: "Cement 50 kg", unit: "bag", economy: 60000, standard: 68000, premium: 76000, updatedAt: "2026-11-01" },
  { id: "p02", item: "Sand", unit: "m3", economy: 220000, standard: 260000, premium: 300000, updatedAt: "2026-11-01" },
  { id: "p03", item: "Red brick", unit: "1000 pcs", economy: 900000, standard: 1100000, premium: 1300000, updatedAt: "2026-10-20" },
  { id: "p04", item: "Floor tile 40x40", unit: "m2", economy: 55000, standard: 85000, premium: 140000, updatedAt: "2026-10-20" },
  { id: "p05", item: "Interior wall paint", unit: "5 kg pail", economy: 150000, standard: 280000, premium: 450000, updatedAt: "2026-10-15" },
  { id: "p06", item: "PVC pipe 3/4 inch", unit: "4 m length", economy: 28000, standard: 38000, premium: 52000, updatedAt: "2026-10-15" },
  { id: "p07", item: "Light steel C75", unit: "6 m length", economy: 85000, standard: 105000, premium: 125000, updatedAt: "2026-10-28" },
  { id: "p08", item: "NYM cable 2x1.5", unit: "50 m roll", economy: 280000, standard: 340000, premium: 420000, updatedAt: "2026-10-28" },
];
