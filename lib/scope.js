// Scope of Work (spec booking-chat B1-B3, C3). Pure: built once at booking
// from the published job (answers + AHSP or demo estimate) or, for a direct
// booking, from the skill, the date and the day rate. Stored as DATA (i18n
// keys and values), so it shows fully in either language. 10 parts:
// header, tasks, notIncluded, materials, team, schedule, price, completion,
// warranty, changeRules (+ the cancellation rules it refers to).
import { ORDER } from "./config.js";
import { addDays } from "./matching/calendar.js";

export const PARTS = ["header", "tasks", "notIncluded", "materials", "team", "schedule", "price", "completion", "warranty", "changeRules"];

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

const materialsOf = ({ post, deal }) => {
  if (!post) return { buyer: "owner", tier: null, items: [] };
  const x = post.ahsp?.result;
  if (x) {
    return {
      buyer: "owner",
      tier: deal.tier,
      items: [...x.materials, ...x.equipment].map((m) => ({ ahsp: m.name, qty: r3(m.qty), unit: m.unit })),
    };
  }
  const e = post.estimate || {};
  return {
    buyer: "owner",
    tier: deal.tier,
    items: [
      ...(e.items || []).map((i) => ({ price: i.price, qty: i.qty, unit: i.unit, tier: i.tier })),
      ...(e.unpriced || []).map((u) => ({ item: u.item, tier: u.tier })),
    ],
  };
};

// The price part, regenerated whenever the deal price changes before the deposit.
export const pricePart = (deal) => ({
  total: deal.price, base: deal.base, pay: deal.pay, tier: deal.tier, deposit: deal.deposit, full: deal.full, source: deal.source,
});

// input: { id, now, today, owner, tukang: { id, name }, skill, date, days, start, window, deal, post, job, checklist }
// checklist: result checklist item ids for part 8 (spec completion-review B2).
export const buildScope = (input) => {
  const { id, today, owner, tukang, skill, date, days, start, window, deal, post, job, checklist = [] } = input;
  const n = Number.isInteger(days) && days > 0 ? days : 1;
  return {
    v: 1,
    header: { orderId: id, date: today, owner, tukang: tukang.name, tukangId: tukang.id },
    tasks: tasksOf({ post, job, skill, days: n }),
    notIncluded: NOT_INCLUDED.filter((k) => !(k === "debris" && job?.id === "debris_hauling")),
    materials: materialsOf({ post, deal }),
    team: { ...deal.team, lead: tukang.name },
    schedule: { date, end: addDays(date, n - 1), days: n, start, window: window || null },
    price: pricePart(deal),
    completion: { items: COMPLETION, inspectionHours: deal.inspectionHours, checklist: [...checklist] },
    warranty: { days: deal.warrantyDays, cls: deal.cls },
    changeRules: { ...ORDER.changeOrders },
    cancel: { ...ORDER.cancel },
  };
};

export const withPrice = (scope, deal) => ({ ...scope, price: pricePart(deal) });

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
