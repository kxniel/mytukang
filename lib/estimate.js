// Job estimate for guided posting. Pure functions: no storage, no markup.
// Every figure is a SIMULATION built from the demo price list and the seed
// tukang rates (shown with the `sim` label), never a quote.
import { POSTING } from "./config.js";
import { FIELD_LIMITS, problemById } from "../data/problems.js";
import { PRICES } from "../data/prices.js";
import { TUKANG } from "../data/tukang.js";

// Remove binary float noise (0.12 * 25 = 3.0000000000000004) before any ceil.
const round6 = (n) => Math.round(n * 1e6) / 1e6;

// Which answer keys a problem uses ("size" is two answers).
export const answerKeys = (problem) =>
  (problem?.fields || []).flatMap((f) => (f === "size" ? ["length", "width"] : [f]));

// One answer, clamped to its limits and snapped to its step.
export const clampAnswer = (key, value, fallback) => {
  const lim = FIELD_LIMITS[key];
  const n = Number(value);
  if (!lim) return fallback;
  if (value === null || value === "" || typeof value === "boolean" || !Number.isFinite(n)) return fallback;
  const snapped = Math.round(n / lim.step) * lim.step;
  return round6(Math.min(lim.max, Math.max(lim.min, snapped)));
};

// Answers for a problem: only its own fields, always valid.
export const normalizeAnswers = (problem, raw = {}) => {
  const src = raw && typeof raw === "object" ? raw : {};
  return Object.fromEntries(answerKeys(problem).map((k) => [k, clampAnswer(k, src[k], problem.defaults[k])]));
};

// Work quantity in m2 or points.
export const quantity = (problem, answers) => {
  const a = normalizeAnswers(problem, answers);
  const rooms = a.rooms ?? 1;
  switch (problem.basis) {
    case "area": return round6(a.length * a.width);
    case "roomWalls": return round6(rooms * 2 * (a.length + a.width) * POSTING.wallHeight);
    case "roomArea": return round6(rooms * a.length * a.width);
    default: return a.points ?? 1;
  }
};

export const scaleOf = (personDays) => {
  const { smallMaxPersonDays, mediumMaxPersonDays } = POSTING.scale;
  return personDays <= smallMaxPersonDays ? "small" : personDays <= mediumMaxPersonDays ? "medium" : "large";
};

const rangeOf = (list) => (list.length ? [Math.min(...list), Math.max(...list)] : [0, 0]);

// Lead tukang rates that match the problem (never helpers); all leads if none match.
const leadRates = (problem, tukang) => {
  const leads = tukang.filter((x) => x.role !== "helper");
  const match = leads.filter((x) => x.skills.some((s) => problem.skills.includes(s)));
  return (match.length ? match : leads).map((x) => x.dailyRate);
};

const helperRate = (tukang) => {
  const rates = tukang.filter((x) => x.role === "helper").map((x) => x.dailyRate);
  return rates.length ? Math.min(...rates) : rangeOf(tukang.map((x) => x.dailyRate))[0];
};

export const estimate = (problem, rawAnswers, { prices = PRICES, tukang = TUKANG } = {}) => {
  const answers = normalizeAnswers(problem, rawAnswers);
  const units = quantity(problem, answers);
  const floorFactor = 1 + POSTING.perExtraFloor * ((answers.floors ?? 1) - 1);
  const personDays = round6((units / problem.perDay) * floorFactor);
  const scale = scaleOf(personDays);
  const crew = POSTING.crew[scale];
  const days = Math.max(1, Math.ceil(round6(personDays / crew)));

  const items = problem.materials.map((m) => {
    const price = prices.find((p) => p.id === m.price);
    const qty = Math.max(1, Math.ceil(round6(m.per * units)));
    return {
      price: m.price, unit: price.unit, qty, updatedAt: price.updatedAt,
      economy: price.economy * qty, standard: price.standard * qty, premium: price.premium * qty,
    };
  });
  const sum = (tier) => items.reduce((s, i) => s + i[tier], 0);
  const materialsLow = sum("economy");
  const materialsMid = sum("standard");
  const materialsHigh = sum("premium");

  const [leadMin, leadMax] = rangeOf(leadRates(problem, tukang));
  const helpers = (crew - 1) * helperRate(tukang);
  const wageLow = days * (leadMin + helpers);
  const wageHigh = days * (leadMax + helpers);
  const wageMid = Math.round((wageLow + wageHigh) / 2);

  return {
    units, unit: problem.basis === "points" ? "points" : "m2",
    personDays, scale, crew, days, items,
    materialsLow, materialsMid, materialsHigh, partial: problem.partial,
    wageLow, wageMid, wageHigh,
    totalLow: materialsLow + wageLow,
    totalMid: materialsMid + wageMid,
    totalHigh: materialsHigh + wageHigh,
    pricesUpdatedAt: items.map((i) => i.updatedAt).sort()[0] || "",
  };
};

// Convenience for callers that only have a problem id.
export const estimateFor = (problemId, answers, opts) => {
  const problem = problemById(problemId);
  return problem ? estimate(problem, answers, opts) : null;
};
