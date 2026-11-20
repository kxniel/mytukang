// Distance and ETA (spec find-tukang A3, B2c). Pure.
import { MATCHING } from "../config.js";
import { PLACES } from "../../data/places.js";

export const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
export const round6 = (n) => Math.round(n * 1e6) / 1e6;

// Where a tukang is: the centre of their domicile kecamatan (seed `base`),
// else of their city. Never a home address. null = unknown.
export const placeOf = (tukang, places = PLACES) => places[tukang?.base] || places[tukang?.city] || null;

export const radiusOf = (tukang, M = MATCHING) =>
  (Number.isFinite(tukang?.radiusKm) && tukang.radiusKm > 0 ? tukang.radiusKm : M.defaultRadiusKm);

// Great-circle distance in km between two { lat, lng }; Infinity when unknown.
export const distanceKm = (a, b) => {
  if (!a || !b || ![a.lat, a.lng, b.lat, b.lng].every(Number.isFinite)) return Infinity;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
};

// Minutes on the road: straight line x road factor at the city speed.
export const etaMinutes = (km, M = MATCHING) => (Number.isFinite(km) ? (km * M.roadFactor * 60) / M.speedKmh : Infinity);

// 0 minutes = 1, etaMaxMinutes or more = 0.
export const proximity = (eta, M = MATCHING) => clamp01(1 - eta / M.etaMaxMinutes);
