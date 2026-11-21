// Ranked list (spec find-tukang B5). Pure.
// At most maxList (5). Position 1 = highest score ("Disarankan", Keputusan Final E-10).
// Position 3 = exploration slot: the best-scoring newer tukang (fewer than
// exploreMaxJobs completed jobs) outside positions 1-2, else the candidate
// with the fewest completed jobs. Every other position follows the score.
import { MATCHING } from "../config.js";
import { checkTukang } from "./filter.js";
import { inputsFor } from "./inputs.js";
import { scoreOf } from "./score.js";

const byScore = (a, b) => b.score - a.score || b.inputs.completed - a.inputs.completed || String(a.tukang.id).localeCompare(String(b.tukang.id));

export const order = (scored, M = MATCHING) => {
  const all = [...scored].sort(byScore);
  const lead = M.explorePosition - 1;
  const top = all.slice(0, lead);
  const rest = all.slice(lead);
  let explore = null;
  if (rest.length) {
    explore = rest.find((x) => x.inputs.completed < M.exploreMaxJobs)
      || [...rest].sort((a, b) => a.inputs.completed - b.inputs.completed || byScore(a, b))[0];
  }
  const list = [...top, ...(explore ? [explore] : []), ...rest.filter((x) => x !== explore)].slice(0, M.maxList);
  return list.map((x, i) => ({ ...x, position: i + 1, best: i === 0, explore: x === explore }));
};

// list: tukang; job: see filter.js; ctx: see filter.js / calendar.js.
// -> { list: [{ tukang, inputs, score, km, position, best, explore }], passed, reasons }
export const rankFor = (tukangList, job, ctx = {}, M = MATCHING) => {
  const reasons = {};
  const scored = [];
  for (const tukang of tukangList || []) {
    const c = checkTukang(tukang, job, ctx);
    if (!c.pass) {
      reasons[c.reason] = (reasons[c.reason] || 0) + 1;
      continue;
    }
    const inputs = inputsFor(tukang, job, ctx, M);
    scored.push({ tukang, inputs, score: scoreOf(inputs, M), km: inputs.km });
  }
  return { list: order(scored, M), passed: scored.length, reasons };
};
