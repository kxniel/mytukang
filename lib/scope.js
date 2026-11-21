// Scope of Work (spec booking-chat B1-B3, C3; Keputusan Final v1.1 §3.1).
// Pure: built once at booking from the published job (answers + AHSP
// estimate) or, for a direct booking, from the skill, the date and the day
// rate. Stored as DATA (i18n keys and values), so it shows fully in either
// language. The 11 parts of §3.1 (the header with the parties and the date
// sits above them): tasks, notIncluded, materials, team, schedule, price,
// completion, warranty, changeRules (+ the cancellation rules it refers to),
// dailySchedule, safety.
import { ORDER, MATCHING } from "./config.js";
import { addDays } from "./matching/calendar.js";

export const PARTS = ["tasks", "notIncluded", "materials", "team", "schedule", "price", "completion", "warranty", "changeRules", "dailySchedule", "safety"];

// Daily schedule (§3.1 part 10): working days Monday-Saturday (F-08), the
// tukang's usual hours, one lunch break (JK rules are in the Final §1.14).
const dailyOf = (tukang) => ({
  days: "mon_sat", start: tukang.hours?.start || "08:00", end: tukang.hours?.end || "16:00", breakStart: "12:00", breakEnd: "13:00",
});

// Safety (§3.1 part 11, BH-13): the basic PPE the tukang brings and wears,
// the risks of the job (height, electricity, structure) and, for work above
// 2 metres, who provides the ladder or scaffolding (the tukang by default,
// BH-31 (a)). Electricity: switch off the MCB first. The platform does not
// supervise PPE use in the field and does not verify the checklist.
const safetyOf = ({ job, trade }) => {
  const risks = [...new Set([...(job ? MATCHING.risks[job.id] || [] : []), ...(trade === "electrical" ? ["electricity"] : [])])];
  const checklist = ["ppe_basic", "check_ladder", ...(risks.includes("height") ? ["helmet_shoes"] : []), ...(risks.includes("electricity") ? ["mcb_off"] : [])];
  return { risks, checklist, heightGear: risks.includes("height") ? "tukang" : null };
};

const NOT_INCLUDED = ["structure", "electrical", "plumbing", "otherRooms", "furniture", "unlisted", "debris"];
export const COMPLETION = ["checklist", "photos", "ownerConfirm", "handover"];
const KNOWN_CONDITION = (c) => typeof c === "string" && c !== "unknown" && c !== "new_area";

const r3 = (n) => Math.round(n * 1000) / 1000;

const tasksOf = ({ post, job, skill, days }) => {
  if (!post || !job) return [{ k: "direct", v: { skill, days } }];
  const a = post.answers || {};
  const out = [{ k: "main", v: { job: job.id, type: a.type || null, size: a.size || null, room: a.room || null, floor: a.floor || null } }];
  for (const p of post.ahsp?.result?.parts || []) out.push({ k: "ahsp", v: { code: p.code, volume: r3(p.volume), unit: p.unit } });
  if (KNOWN_CONDITION(a.condition)) out.push({ k: "condition", v: { condition: a.condition } });
  out.push({ k: "protect", v: {} }, { k: "clean", v: {} });
  return out;
};

// Materials: Channel A = the homeowner buys them (outside escrow), Channel B =
// escrow pays the store (BH-01, BH-02). Only AHSP-mapped jobs can be booked.
const materialsOf = ({ post, deal }) => {
  const channel = deal.materials?.channel || "A";
  const buyer = channel === "B" ? "escrow" : "owner";
  const x = post?.ahsp?.result;
  if (!x) return { buyer, channel, tier: null, items: [] };
  return {
    buyer, channel, tier: deal.tier,
    items: [...x.materials, ...x.equipment].map((m) => ({ ahsp: m.name, qty: r3(m.qty), unit: m.unit })),
  };
};

// The price part (frozen with the deal at booking, never re-planned):
// total = what the homeowner pays (buyer price = deal price + platform fee);
// price = the deal price (what the team receives, seller payout); fee = the
// platform fee (A-05..A-07); materials: the channel and the amount in escrow.
export const pricePart = (deal) => ({
  total: deal.buyerPrice, price: deal.price, fee: deal.fee, firstJob: Boolean(deal.firstJob), teamWage: deal.teamWage,
  base: deal.base, pay: deal.pay, tier: deal.tier, deposit: deal.deposit, depositBase: deal.depositBase, full: deal.full,
  source: deal.source, materials: { ...deal.materials },
  transport: deal.transport || 0, transportRule: deal.transportRule ? { ...deal.transportRule } : null,
});

// input: { id, now, today, owner, tukang: { id, name }, skill, date, days, start, window, deal, post, job, checklist }
// checklist: result checklist item ids for part 8 (spec completion-review B2).
export const buildScope = (input) => {
  const { id, today, owner, tukang, skill, date, days, start, window, deal, post, job, checklist = [] } = input;
  // tukang: { id, name, hours? }
  const n = Number.isInteger(days) && days > 0 ? days : 1;
  return {
    v: 2,
    header: { orderId: id, date: today, owner, tukang: tukang.name, tukangId: tukang.id },
    tasks: tasksOf({ post, job, skill, days: n }),
    notIncluded: NOT_INCLUDED.filter((k) => !(k === "debris" && job?.id === "debris_hauling")),
    materials: materialsOf({ post, deal }),
    team: { ...deal.team, lead: tukang.name },
    schedule: { date, end: addDays(date, n - 1), days: n, start, window: window || null },
    price: pricePart(deal),
    completion: { items: COMPLETION, inspectionHours: deal.inspectionHours, checklist: [...checklist] },
    warranty: { days: deal.warrantyDays, cls: deal.cls, classDays: deal.warrantyClassDays ?? null, tradeDays: deal.warrantyTradeDays ?? null, trade: deal.trade || null },
    changeRules: { ...ORDER.changeOrders },
    cancel: { ...ORDER.cancel },
    dailySchedule: dailyOf(tukang),
    safety: safetyOf({ job, trade: deal.trade }),
  };
};


// ---- Understanding questions (C3) -----------------------------------------
// 1: the deal price; 2: is the first NOT-included item part of the job (no);
// 3: what extra work needs (a change order approved by both, funded first).
export const quizFor = (scope) => {
  const total = scope.price.total;
  return [
    { id: "price", options: [Math.round(total * 0.8), total, Math.round(total * 1.25)].map(String), correct: String(total) },
    { id: "included", item: scope.notIncluded[0], options: ["yes", "no"], correct: "no" },
    { id: "extra", options: ["chat", "change_order", "cash"], correct: "change_order" },
  ];
};

export const quizPassed = (scope, answers = {}) => quizFor(scope).every((q) => answers?.[q.id] === q.correct);
