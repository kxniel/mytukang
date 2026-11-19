// Automatic work class (spec .kiro/specs/work-class/, A1-D4). Pure: no
// storage, no DOM, no clock. The class is a duration rule:
//   under 3 working hours = ringan; 3 hours .. 2 working days = sedang;
//   more than 2 working days = berat. One working day = 7 labour hours.
// Duration = base person-days (AHSP labour OH, or demo units / perDay)
// x difficulty factors / team size. Heavy conditions lift the class to at
// least sedang; whole-house painting is always berat.
import { WORK_CLASS } from "../config.js";

export const CLASSES = ["ringan", "sedang", "berat"];
export const SOURCES = ["ahsp", "demo"];
// Jobs where "whole_house" is a room answer (C1, C2).
export const WHOLE_HOUSE_JOBS = ["paint_interior", "paint_exterior"];
export const WHOLE_HOUSE = "whole_house";

const r6 = (n) => Math.round(n * 1e6) / 1e6;
const rank = (c) => CLASSES.indexOf(c);
const maxClass = (a, b) => (rank(a) >= rank(b) ? a : b);

// Class from hours alone (A3). Boundaries: 3 h is sedang; 14 h is sedang; above is berat.
export const classOfHours = (hours, rules = WORK_CLASS) => {
  if (!(hours >= rules.ringanBelowHours)) return "ringan";
  return hours <= rules.beratAboveDays * rules.hoursPerDay ? "sedang" : "berat";
};

// Duration factor from floor and access (B1, B2). Never below 1.
export const difficultyFactor = ({ floor, access } = {}, rules = WORK_CLASS) => {
  const f = [1, 2, 3].includes(floor) ? floor : 1;
  const floorPart = rules.perExtraFloor * (f - 1);
  const accessPart = rules.accessExtra[access] || 0;
  return r6((1 + floorPart) * (1 + accessPart));
};

// input (see lib/work-class/inputs.js):
// { job, basis, units, unit, sizeAssumed, wholeHouse, condition, access, floor,
//   team, source: "ahsp" | "demo", baseDays, codes (ahsp), perDay (demo) }
// -> { v, class, hours, days, team, source, decidedBy, reasons, input }
export const classify = (input, rules = WORK_CLASS) => {
  const i = input && typeof input === "object" ? input : {};
  const source = SOURCES.includes(i.source) ? i.source : "demo";
  const team = Number.isInteger(i.team) && i.team > 0 ? i.team : 1;
  const base = Number.isFinite(i.baseDays) && i.baseDays > 0 ? i.baseDays : 0;
  const factor = difficultyFactor(i, rules);
  const days = r6((base * factor) / team);
  const hours = r6(days * rules.hoursPerDay);

  const byHours = classOfHours(hours, rules);
  const heavyCondition = rules.heavyConditions.includes(i.condition);
  const wholeHouse = i.wholeHouse === true && WHOLE_HOUSE_JOBS.includes(i.job);
  let cls = byHours;
  let decidedBy = "duration";
  if (heavyCondition && rank(byHours) < rank("sedang")) {
    cls = maxClass(cls, "sedang");
    decidedBy = "condition";
  }
  if (wholeHouse) {
    if (cls !== "berat") decidedBy = "wholeHouse";
    cls = "berat";
  }

  // Reasons for the screen: the deciding one first, then the numbers behind it.
  const reasons = [];
  if (decidedBy === "wholeHouse") reasons.push({ code: "wholeHouse" });
  if (decidedBy === "condition") reasons.push({ code: "condition", condition: i.condition });
  reasons.push({ code: "band", class: byHours });
  reasons.push({ code: "duration", hours, days, team });
  reasons.push(source === "ahsp"
    ? { code: "ahsp", oh: r6(base), codes: Array.isArray(i.codes) ? [...i.codes] : [] }
    : { code: "demo", perDay: i.perDay ?? null, unit: i.unit || null });
  reasons.push({ code: "scale", units: Number.isFinite(i.units) ? i.units : 0, unit: i.unit || null });
  if (i.sizeAssumed) reasons.push({ code: "sizeAssumed" });
  if ([2, 3].includes(i.floor)) reasons.push({ code: "floor", floor: i.floor, pct: Math.round(rules.perExtraFloor * (i.floor - 1) * 100) });
  if (rules.accessExtra[i.access]) reasons.push({ code: "access", access: i.access, pct: Math.round(rules.accessExtra[i.access] * 100) });
  if (wholeHouse && decidedBy !== "wholeHouse") reasons.push({ code: "wholeHouse" });
  if (heavyCondition && decidedBy !== "condition") reasons.push({ code: "condition", condition: i.condition });

  return {
    v: 1,
    class: cls,
    hours,
    days,
    team,
    source,
    decidedBy,
    reasons,
    // A plain copy of the inputs, so the record can be checked again later (lock.js).
    input: JSON.parse(JSON.stringify(i)),
  };
};

// Same record (for the lock): every field but key order compared through JSON.
export const sameRecord = (a, b) => JSON.stringify(a) === JSON.stringify(b);
