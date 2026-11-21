// Job estimate for guided posting. Pure functions: no storage, no markup.
// Every figure is a DEMO estimate from the example price list and the seed
// tukang rates (shown with the `sim` label), never a quote and never AHSP.
import { POSTING } from "./config.js";
import { FIELD_LIMITS, TEAM_SIZES, materialKey } from "../data/catalog.js";
import { PRICES, tierRange, tierMid } from "../data/prices.js";
import { TUKANG } from "../data/tukang.js";

// Remove binary float noise (0.12 * 25 = 3.0000000000000004) before any ceil.
const round6 = (n) => Math.round(n * 1e6) / 1e6;

// One number, clamped to its limits and snapped to its step; fallback when invalid.
export const clampAnswer = (key, value, fallback) => {
  const lim = FIELD_LIMITS[key];
  const n = Number(value);
  if (!lim) return fallback;
  if (value === null || value === "" || typeof value === "boolean" || !Number.isFinite(n)) return fallback;
  const snapped = Math.round(n / lim.step) * lim.step;
  return round6(Math.min(lim.max, Math.max(lim.min, snapped)));
};

// Size answer for a job, always valid. unknown = "ask the tukang to measure".
export const normalizeSize = (job, raw = {}) => {
  const src = raw && typeof raw === "object" ? raw : {};
  const d = job.defaults;
  return {
    length: clampAnswer("length", src.length, d.length),
    width: clampAnswer("width", src.width, d.width),
    points: clampAnswer("points", src.points, d.points),
    unknown: src.unknown === true,
  };
};

// Work quantity in m2 or points. An unknown size uses the job's common size.
export const quantity = (job, rawSize) => {
  const s = normalizeSize(job, rawSize);
  const a = s.unknown ? normalizeSize(job, {}) : s;
  switch (job.basis) {
    case "area":
    case "wall": return round6(a.length * a.width);
    case "roomWalls": return round6(2 * (a.length + a.width) * POSTING.wallHeight);
    default: return a.points;
  }
};

export const scaleOf = (personDays) => {
  const { smallMaxPersonDays, mediumMaxPersonDays } = POSTING.scale;
  return personDays <= smallMaxPersonDays ? "small" : personDays <= mediumMaxPersonDays ? "medium" : "large";
};

const rangeOf = (list) => (list.length ? [Math.min(...list), Math.max(...list)] : [0, 0]);

// Lead tukang rates that match the job (never helpers); all leads if none match.
const leadRates = (job, tukang) => {
  const leads = tukang.filter((x) => x.role !== "helper");
  const match = leads.filter((x) => x.skills.some((s) => job.skills.includes(s)));
  return (match.length ? match : leads).map((x) => x.dailyRate);
};

const helperRate = (tukang) => {
  const rates = tukang.filter((x) => x.role === "helper").map((x) => x.dailyRate);
  return rates.length ? Math.min(...rates) : rangeOf(tukang.map((x) => x.dailyRate))[0];
};

const TIERS = ["economy", "standard", "premium"];

// answers: { size, floor, materials: { <key>: tier }, team }
export const estimateJob = (job, answers = {}, { prices = PRICES, tukang = TUKANG } = {}) => {
  const a = answers && typeof answers === "object" ? answers : {};
  const size = normalizeSize(job, a.size);
  const units = quantity(job, size);
  const floor = [1, 2, 3].includes(a.floor) ? a.floor : 1;
  const floorFactor = 1 + POSTING.perExtraFloor * (floor - 1);
  const personDays = round6((units / job.perDay) * floorFactor);
  const scale = scaleOf(personDays);
  const suggestedTeam = POSTING.crew[scale];
  const team = TEAM_SIZES.includes(a.team) ? a.team : suggestedTeam;
  const days = Math.max(1, Math.ceil(round6(personDays / team)));

  const chosen = a.materials && typeof a.materials === "object" ? a.materials : {};
  const items = [];
  const unpriced = [];
  for (const m of job.materials) {
    const key = materialKey(m);
    const tier = [...TIERS, "unknown"].includes(chosen[key]) ? chosen[key] : "unknown";
    const price = m.price && prices.find((p) => p.id === m.price);
    if (!price) {
      unpriced.push({ item: key, tier });
      continue;
    }
    const qty = Math.max(1, Math.ceil(round6(m.per * units)));
    // Always a range (DB-06): the chosen tier's range, or economy min..premium max.
    const [lo, mid, hi] = tier === "unknown" ? TIERS : [tier, tier, tier];
    items.push({
      price: m.price, unit: price.unit, qty, tier, sampledAt: price.sampledAt, city: price.city, source: price.source,
      low: tierRange(price, lo)[0] * qty, mid: tierMid(price, mid) * qty, high: tierRange(price, hi)[1] * qty,
    });
  }
  const sum = (k) => items.reduce((s, i) => s + i[k], 0);

  const [leadMin, leadMax] = rangeOf(leadRates(job, tukang));
  const helpers = (team - 1) * helperRate(tukang);
  const wageLow = days * (leadMin + helpers);
  const wageHigh = days * (leadMax + helpers);
  const wageMid = Math.round((wageLow + wageHigh) / 2);
  const materialsLow = sum("low");
  const materialsMid = sum("mid");
  const materialsHigh = sum("high");

  return {
    units, unit: job.basis === "points" ? "points" : "m2", sizeAssumed: size.unknown,
    personDays, scale, suggestedTeam, team, days,
    items, unpriced, materialsLow, materialsMid, materialsHigh,
    wageLow, wageMid, wageHigh,
    totalLow: materialsLow + wageLow,
    totalMid: materialsMid + wageMid,
    totalHigh: materialsHigh + wageHigh,
    pricesSampledAt: items.map((i) => i.sampledAt).sort()[0] || "",
  };
};
