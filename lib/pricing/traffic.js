// Traffic light against the median (Keputusan Final D-03; spec D1, D2). Pure.
// Rupiah are compared in whole percent (p x 100 vs m x pct), so the 70% edge
// is exact for integer amounts.
import { PRICING } from "../config.js";

// -> { band, allowed } or null when the median is not a positive amount.
// red < 70% (blocked) · yellow 70-<80% · green 80-120% · premium >120-200% · over >200% (blocked)
export const trafficLight = (price, median, bands = PRICING.traffic) => {
  if (!Number.isFinite(median) || median <= 0 || !Number.isFinite(price)) return null;
  const p = price * 100;
  const at = (pct) => median * pct;
  if (p < at(bands.yellowFrom)) return { band: "red", allowed: false };
  if (p < at(bands.greenFrom)) return { band: "yellow", allowed: true };
  if (p <= at(bands.greenTo)) return { band: "green", allowed: true };
  if (p <= at(bands.premiumTo)) return { band: "premium", allowed: true };
  return { band: "over", allowed: false };
};

// Rupiah edges for the screen: the lowest allowed price of each band and the cap.
export const bandRanges = (median, bands = PRICING.traffic) => {
  if (!Number.isFinite(median) || median <= 0) return null;
  const at = (pct) => (median * pct) / 100;
  return {
    yellowFrom: Math.ceil(at(bands.yellowFrom)),
    greenFrom: Math.ceil(at(bands.greenFrom)),
    greenTo: Math.floor(at(bands.greenTo)),
    premiumTo: Math.floor(at(bands.premiumTo)),
  };
};
