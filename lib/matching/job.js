// The job as the matcher sees it (spec find-tukang design "Module"). Pure.
// { id, skills, risks, location, date, days, cls, median }
// median: the P4 median day wage for the job (lib/pricing/wages.js), a number
// or a function of the tukang (Cari over every trade: the tukang's main trade).
import { TUKANG } from "../../data/tukang.js";
import { TRADES } from "../../data/trades.js";
import { HOLIDAYS } from "../../data/holidays.js";
import { PLACES } from "../../data/places.js";
import { DEMO_HOMEOWNER } from "../../data/account.js";
import { jobById } from "../../data/catalog.js";
import { wageBands } from "../pricing/wages.js";
import { risksOf } from "./risk.js";
import { firstWorkDay } from "./calendar.js";

export const HOLIDAY_SET = new Set(HOLIDAYS.map((h) => h.date));

export const homeLocation = (place = DEMO_HOMEOWNER.place, places = PLACES) => places[place] || null;

const medianOf = (skills, tukang = TUKANG) => wageBands({ skills }, tukang).tukang?.mid ?? null;

// The day a job is matched for: its date, or the first working day when flexible.
export const jobDate = (date, today, holidays = HOLIDAY_SET) => (date && date !== "flex" ? date : firstWorkDay(today, holidays));

// A published job (lib/posting.js). today: ISO date (for "flex").
export const jobFor = (post, { today, place, tukang = TUKANG } = {}) => {
  const job = post && jobById(post.job);
  if (!job) return null;
  const a = post.answers || {};
  return {
    id: post.id,
    skills: job.skills,
    risks: risksOf(job, a),
    // Sample jobs (tukang mode) carry their own kecamatan; the account's jobs are at home.
    location: homeLocation(place ?? post.place),
    date: jobDate(a.date, today),
    days: post.ahsp?.result?.team?.days ?? post.estimate?.days ?? 1,
    cls: post.workClass?.class || null,
    median: medianOf(job.skills, tukang),
  };
};

// Cari: one trade (or every trade) on one date at the homeowner's home.
export const searchJob = (tradeId, date, { place, tukang = TUKANG } = {}) => {
  const trade = TRADES.find((x) => x.id === tradeId) || null;
  const skills = trade ? trade.skills : [...new Set(TRADES.flatMap((x) => x.skills).concat(tukang.flatMap((x) => x.skills)))];
  const byTrade = Object.fromEntries(TRADES.map((x) => [x.id, medianOf(x.skills, tukang)]));
  const main = (t) => TRADES.find((x) => x.skills.includes(t.skills?.[0])) || TRADES.find((x) => x.skills.some((s) => t.skills?.includes(s)));
  return {
    id: null,
    skills,
    risks: [],
    location: homeLocation(place),
    date,
    days: 1,
    cls: null,
    median: trade ? medianOf(trade.skills, tukang) : (t) => byTrade[main(t)?.id] ?? medianOf(t.skills || [], tukang),
  };
};
