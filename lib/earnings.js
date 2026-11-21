// Earnings month view (spec .kiro/specs/leaderboard-escrow/ D1-D5). Pure.
// Day tiles, job rows, deduction rows and the month total come from ONE list,
// so they always add up. There is no platform fee here at all (tukang fee is
// 0%): the only deductions are real penalties (product.md).
import { PENALTY } from "./config.js";

// violet = income day, grey = no job, red = penalty day ONLY.
export const DAY_TYPES = ["income", "none", "penalty"];
export const DAY_COLOR = Object.freeze({ income: "violet", none: "grey", penalty: "red" });

// Percent of that day's team wage, halved with >= 2 h notice.
export const penaltyAmount = ({ kind, dayWage, notice = false } = {}, P = PENALTY) => {
  const pct = P.pct[kind];
  const wage = Number.isFinite(dayWage) && dayWage > 0 ? dayWage : 0;
  if (!pct || !wage) return 0;
  const raw = (wage * pct) / 100;
  return Math.round(notice ? (raw * (100 - P.noticeCut)) / 100 : raw);
};

// A day is red only when it has a job AND a real penalty; no job = grey.
export const dayType = ({ jobs = 0, penalty = 0 } = {}) => (jobs > 0 ? (penalty > 0 ? "penalty" : "income") : "none");

const pad = (n) => String(n).padStart(2, "0");
export const isoOf = (year, month, day) => `${year}-${pad(month)}-${pad(day)}`;
export const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
// Monday-first column of the 1st (0 = Monday).
export const firstColumn = (year, month) => (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;

// jobs: [{ id, title, icon, amounts: { iso: amount } }]
// penalties: [{ jobId, day: iso, kind, amount }] - dropped unless that day is a
//   day of that job (a penalty never makes a day without a job red).
// month: 1-12. today: iso or null.
export const monthView = ({ jobs = [], penalties = [], year, month, today = null } = {}) => {
  const prefix = `${year}-${pad(month)}-`;
  const rows = jobs.map((j) => {
    const days = Object.keys(j.amounts || {}).filter((d) => d.startsWith(prefix) && j.amounts[d] > 0).sort();
    const pens = penalties.filter((p) => p.jobId === j.id && days.includes(p.day) && p.amount > 0);
    const gross = days.reduce((s, d) => s + j.amounts[d], 0);
    const deduction = pens.reduce((s, p) => s + p.amount, 0);
    return { id: j.id, title: j.title, icon: j.icon, days, penalties: pens, amounts: j.amounts, gross, deduction, net: gross - deduction };
  }).filter((r) => r.days.length);
  const last = daysInMonth(year, month);
  const days = Array.from({ length: last }, (_, i) => {
    const iso = isoOf(year, month, i + 1);
    const entries = rows.filter((r) => r.days.includes(iso)).map((r) => ({ jobId: r.id, title: r.title, icon: r.icon, amount: r.amounts[iso] }));
    const pens = rows.flatMap((r) => r.penalties.filter((p) => p.day === iso).map((p) => ({ ...p, title: r.title })));
    const income = entries.reduce((s, e) => s + e.amount, 0);
    const penalty = pens.reduce((s, p) => s + p.amount, 0);
    return { iso, d: i + 1, entries, penalties: pens, income, penalty, net: income - penalty, type: dayType({ jobs: entries.length, penalty }), today: iso === today };
  });
  const gross = rows.reduce((s, r) => s + r.gross, 0);
  const deductions = rows.reduce((s, r) => s + r.deduction, 0);
  return {
    year, month, first: firstColumn(year, month), days, jobs: rows,
    gross, deductions, total: gross - deductions,
    daysWorked: days.filter((d) => d.type !== "none").length,
    jobCount: rows.length,
  };
};

// Spread one paid amount over the job days (remainder on the last day).
export const spread = (amount, days = []) => {
  const n = days.length;
  if (!n || !(amount > 0)) return {};
  const part = Math.floor(amount / n);
  return Object.fromEntries(days.map((d, i) => [d, i === n - 1 ? amount - part * (n - 1) : part]));
};
