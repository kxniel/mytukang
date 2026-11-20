// Risky work and competences (spec find-tukang A5). Pure.
import { MATCHING } from "../config.js";

export const RISKS = ["electrical", "height", "structure"];

// Risks of a catalog job, plus those that follow from a condition answer.
export const risksOf = (job, answers = {}, M = MATCHING) => {
  if (!job) return [];
  const byCond = (M.riskByCondition[job.id] || {})[answers?.condition] || [];
  return [...new Set([...(M.risks[job.id] || []), ...byCond])].filter((r) => RISKS.includes(r));
};

// A competence counts when it is held and still valid on the date.
export const hasCompetence = (tukang, risk, date) =>
  (tukang?.competences || []).some((c) => c && c.id === risk && (!c.validUntil || date <= c.validUntil));
