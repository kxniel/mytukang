// Ranking inputs (spec find-tukang B2, B3). Pure: everything is computed from
// the seed facts (track counts, stars, rates, place) and the job; no input is
// stored per tukang. "Tidak cocok" feedback is NOT an argument of any function
// here, so it can never change P(accept) or any other input (C3).
import { ladderOf, demotionOf, strikesFor } from "../strikes.js";
import { MATCHING } from "../config.js";
import { PLACES } from "../../data/places.js";
import { trafficLight } from "../pricing/traffic.js";
import { clamp01, round6, distanceKm, etaMinutes, placeOf, proximity } from "./geo.js";
import { loadAround } from "./calendar.js";

export const CLASSES = ["light", "medium", "heavy"];

const count = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

// Offers, acceptances and completions of one work class (null = every class).
// Never more accepted than offered, never more completed than accepted.
export const countsOf = (track, cls = null) => {
  const rows = (CLASSES.includes(cls) ? [cls] : CLASSES).map((c) => track?.[c] || {});
  const offered = rows.reduce((s, r) => s + count(r.offered), 0);
  const accepted = Math.min(offered, rows.reduce((s, r) => s + count(r.accepted), 0));
  const completed = Math.min(accepted, rows.reduce((s, r) => s + count(r.completed), 0));
  return { offered, accepted, completed };
};

// hits out of total, pulled towards the prior by k pseudo-counts (no counts = the prior).
export const smooth = (hits, total, prior, k = MATCHING.priorWeight) => clamp01(round6((hits + prior * k) / (total + k)));

export const pAccept = (track, cls, M = MATCHING) => {
  const c = countsOf(track, cls);
  return smooth(c.accepted, c.offered, M.priors.accept, M.priorWeight);
};

export const pComplete = (track, cls, M = MATCHING) => {
  const c = countsOf(track, cls);
  return smooth(c.completed, c.accepted, M.priors.complete, M.priorWeight);
};

export const response = (track, M = MATCHING) => {
  const total = count(track?.replies?.total);
  return smooth(Math.min(total, count(track?.replies?.fast)), total, M.priors.response, M.priorWeight);
};

// Bayesian rating: (sum of stars + 3.5 x 5) / (reviews + 5). No reviews = 3.5.
export const bayesRating = (starSum, reviews, M = MATCHING) => {
  const n = count(reviews);
  const sum = n && Number.isFinite(starSum) ? Math.min(5 * n, Math.max(n, starSum)) : 0;
  return round6((sum + M.priors.stars * M.bayesReviews) / (n + M.bayesReviews));
};

// The seed keeps the average and the count; the star sum is their product.
export const starSumOf = (tukang) => (Number.isFinite(tukang?.rating) ? tukang.rating * count(tukang.reviewCount) : 0);

export const completedJobs = (tukang) => countsOf(tukang?.track).completed;

// Day-rate range: dailyRate is the bottom, rateMax the top (same when absent).
export const rateRange = (tukang) => {
  const low = Math.max(0, Math.round(Number(tukang?.dailyRate) || 0));
  const high = Math.max(low, Math.round(Number(tukang?.rateMax) || 0));
  return { low, high, mid: Math.round((low + high) / 2) };
};

// FairPrice (Keputusan Final v1.1 E-11, AD-06): continuous, min(1, total
// compensation / the applicable cell median). Total compensation = the cash
// day wage (+ the suguhan value once the posting carries one; suguhan is not
// modelled yet). The traffic light is kept for display. No median: 0.5 (neutral).
export const fairPrice = (total, median) => {
  const light = trafficLight(total, median);
  if (!light || !Number.isFinite(total) || total < 0) return { light: null, pct: null, value: 0.5 };
  return { light, pct: Math.round((total * 100) / median), value: round6(Math.min(1, total / median)) };
};

// Quality (E-11): the E-14 Bayesian rating scaled to 0..1 as (rating - 1) / 4.
export const qualityOf = (rating) => clamp01(round6((rating - 1) / 4));

const medianFor = (job, tukang) => (typeof job.median === "function" ? job.median(tukang) : job.median);

export const inputsFor = (tukang, job, ctx = {}, M = MATCHING) => {
  const km = distanceKm(placeOf(tukang, ctx.places || PLACES), job.location);
  const eta = etaMinutes(km, M);
  // App reviews (spec completion-review G1-G2): revealed, collusion-capped, on top of the seed.
  const app = ctx.ratings?.[tukang.id] || { sum: 0, n: 0 };
  const stars = bayesRating(starSumOf(tukang) + app.sum, count(tukang.reviewCount) + count(app.n), M);
  const range = rateRange(tukang);
  const fair = fairPrice(range.mid, medianFor(job, tukang));
  const load = loadAround(tukang, job.date, job.days, ctx, M);
  return {
    pAccept: pAccept(tukang.track, job.cls, M),
    pComplete: pComplete(tukang.track, job.cls, M),
    stars,
    quality: qualityOf(stars),
    km: round6(km),
    eta: Math.round(eta),
    proximity: proximity(eta, M),
    response: response(tukang.track, M),
    range,
    light: fair.light,
    pct: fair.pct,
    fairPrice: fair.value,
    load: load.days,
    idle: load.idle,
    busy: load.busy,
    // B-27: the strike-ladder demotion (0 when none runs; needs ctx.now).
    demotion: Number.isFinite(ctx.now) ? demotionOf(ladderOf(strikesFor(ctx.bookings || [], tukang.id), ctx.now)) : 0,
    completed: completedJobs(tukang),
  };
};
