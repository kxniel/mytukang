// Daily wage bands per AHSP role from the seed tukang only (spec C2, C3).
// Pure. No wage number is invented: low / mid / high are the lowest, median
// and highest seed rates; the kenek wage is the seed helper rate clamped to
// 65%-85% of the tukang wage of the same band.
import { PRICING } from "../config.js";

export const BANDS = ["low", "mid", "high"];

const median = (sorted) => {
  const n = sorted.length;
  return n % 2 ? sorted[(n - 1) / 2] : Math.round((sorted[n / 2 - 1] + sorted[n / 2]) / 2);
};

// rates -> { low, mid, high, n, basis } (null when there is no rate).
export const band = (rates, basis) => {
  const s = rates.filter((r) => Number.isFinite(r) && r > 0).sort((a, b) => a - b);
  return s.length ? { low: s[0], mid: median(s), high: s[s.length - 1], n: s.length, basis } : null;
};

// Kenek wage for one tukang wage: never below 65% (floor, rounded up to the
// rupiah) and never above 85% (rounded down).
export const kenekWage = (seed, tukangWage, { kenekMin, kenekMax } = PRICING) => {
  // Whole percent on integer rupiah: (t x 65) / 100 is exact before ceil/floor.
  const lo = Math.ceil((tukangWage * Math.round(kenekMin * 100)) / 100);
  const hi = Math.max(lo, Math.floor((tukangWage * Math.round(kenekMax * 100)) / 100));
  if (!Number.isFinite(seed) || seed < lo) return { wage: lo, adjust: "floor" };
  if (seed > hi) return { wage: hi, adjust: "cap" };
  return { wage: seed, adjust: null };
};

const rolesOf = (tukang, role) => tukang.filter((x) => x.role === role);

// job: catalog job (skills); tukang: seed list.
export const wageBands = (job, tukang) => {
  const builders = rolesOf(tukang, "builder");
  const match = builders.filter((x) => x.skills.some((s) => job.skills.includes(s)));
  const tukangBand = band((match.length ? match : builders).map((x) => x.dailyRate), match.length ? "match" : "all");
  const helpers = rolesOf(tukang, "helper").map((x) => x.dailyRate).filter((r) => r > 0);
  const seed = helpers.length ? Math.min(...helpers) : NaN;
  let kenek = null;
  if (tukangBand) {
    kenek = { n: helpers.length, seed: Number.isFinite(seed) ? seed : null, basis: "seed", adjust: {} };
    for (const b of BANDS) {
      const k = kenekWage(seed, tukangBand[b]);
      kenek[b] = k.wage;
      kenek.adjust[b] = k.adjust;
    }
  }
  return {
    tukang: tukangBand,
    kenek,
    kepala: band(rolesOf(tukang, "head_builder").map((x) => x.dailyRate), "all"),
    mandor: band(rolesOf(tukang, "foreman").map((x) => x.dailyRate), "all"),
  };
};
