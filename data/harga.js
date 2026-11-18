// Demo price list (Rupiah). Illustrative only, not a quote.
// Tiers: hemat | standar | premium. Each item has its own updatedAt (ISO date).
export const TIERS = ["hemat", "standar", "premium"];
export const TIER_LABEL = { hemat: "Hemat", standar: "Standar", premium: "Premium" };

export const HARGA = [
  { id: "h01", item: "Semen 50 kg", satuan: "sak", hemat: 60000, standar: 68000, premium: 76000, updatedAt: "2026-11-01" },
  { id: "h02", item: "Pasir", satuan: "m3", hemat: 220000, standar: 260000, premium: 300000, updatedAt: "2026-11-01" },
  { id: "h03", item: "Bata merah", satuan: "1000 buah", hemat: 900000, standar: 1100000, premium: 1300000, updatedAt: "2026-10-20" },
  { id: "h04", item: "Keramik lantai 40x40", satuan: "m2", hemat: 55000, standar: 85000, premium: 140000, updatedAt: "2026-10-20" },
  { id: "h05", item: "Cat tembok interior", satuan: "galon 5 kg", hemat: 150000, standar: 280000, premium: 450000, updatedAt: "2026-10-15" },
  { id: "h06", item: "Pipa PVC 3/4 inci", satuan: "batang 4 m", hemat: 28000, standar: 38000, premium: 52000, updatedAt: "2026-10-15" },
  { id: "h07", item: "Baja ringan C75", satuan: "batang 6 m", hemat: 85000, standar: 105000, premium: 125000, updatedAt: "2026-10-28" },
  { id: "h08", item: "Kabel listrik NYM 2x1,5", satuan: "roll 50 m", hemat: 280000, standar: 340000, premium: 420000, updatedAt: "2026-10-28" },
];
