// Classifier inputs from the posting answers and the two estimates (spec
// .kiro/specs/work-class/, A4-A7, B1-B4, C1). Pure.
// x: the P4 AHSP estimate (lib/pricing/engine.js) or null; e: the demo
// estimate (lib/estimate.js). Both must be built for the same team.
import { quantity } from "../estimate.js";
import { WHOLE_HOUSE, WHOLE_HOUSE_JOBS } from "./classify.js";

const r6 = (n) => Math.round(n * 1e6) / 1e6;

// Total labour OH of an AHSP estimate: every role (Pekerja, Tukang, Kepala Tukang, Mandor).
export const totalOh = (x) => r6((x?.roles || []).reduce((s, r) => s + r.oh, 0));

// answers: { size, room, floor, condition, access }.
export const workClassInput = (job, answers = {}, { x = null, e } = {}) => {
  const a = answers && typeof answers === "object" ? answers : {};
  const units = e ? e.units : quantity(job, a.size);
  const ahsp = Boolean(x) && totalOh(x) > 0;
  return {
    job: job.id,
    basis: job.basis,
    units,
    unit: job.basis === "points" ? "points" : "m2",
    sizeAssumed: Boolean(a.size?.unknown),
    wholeHouse: a.room === WHOLE_HOUSE && WHOLE_HOUSE_JOBS.includes(job.id),
    condition: a.condition ?? null,
    access: a.access ?? null,
    floor: [1, 2, 3].includes(a.floor) ? a.floor : 1,
    team: ahsp ? x.team.size : e?.team ?? 1,
    source: ahsp ? "ahsp" : "demo",
    // Base person-days before floor and access: the demo figure without its own floor factor (B4).
    baseDays: ahsp ? totalOh(x) : r6(units / job.perDay),
    codes: ahsp ? [...x.codes] : [],
    perDay: ahsp ? null : job.perDay,
  };
};
