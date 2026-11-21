// Availability on a given date (spec find-tukang A4, A6, B4). Pure: today,
// bookings and the Libur switches come in the context.
// ctx: { today, offIds: [tukangId], bookings: [{ tukangId, date, days, status }] }
import { MATCHING } from "../config.js";

const isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

export const addDays = (iso, n) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

const weekdayOf = (iso) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

// First day after today that is not a Sunday and not a public holiday
// (the date used when the homeowner chose "flexible").
export const firstWorkDay = (today, holidays = new Set()) => {
  let d = addDays(today, 1);
  while (weekdayOf(d) === 0 || holidays.has(d)) d = addDays(d, 1);
  return d;
};

const whole = (n) => (Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1);

// Every day of a job: date, date + 1, ... (days >= 1).
export const jobDays = (date, days = 1) => (isIso(date) ? Array.from({ length: whole(days) }, (_, i) => addDays(date, i)) : []);

const covers = (entry, day) => Boolean(entry) && isIso(entry.date) && entry.date <= day && day <= addDays(entry.date, whole(entry.days) - 1);

const mine = (tukang, ctx) => (ctx.bookings || []).filter((b) => b && b.tukangId === tukang.id);

// Libur: the tukang's own switch (or the seed day off). Hides from matching for every date.
export const isLibur = (tukang, ctx) => tukang.seedStatus === "off" || (ctx.offIds || []).includes(tukang.id);

// available | off | homecoming | working (the calendar lock is separate: lockedOn).
export const availabilityOn = (tukang, day, ctx) => {
  if (isLibur(tukang, ctx)) return "off";
  if (typeof tukang.homecomingUntil === "string" && day <= tukang.homecomingUntil) return "homecoming";
  if ((tukang.seedStatus === "working" && day === ctx.today) || mine(tukang, ctx).some((b) => (b.status === "in_progress" || (heldOn(b) && day === ctx.today)) && covers(b, day))) return "working";
  return "available";
};

// Deposit recorded, work not started (spec booking-chat D4): Working on the start date.
const heldOn = (b) => b.escrow?.state === "HELD";

// Calendar lock: a booked (not started) job or a seeded calendar entry on that day.
// An order (spec booking-chat C5) locks only after the tukang approved its scope
// (lock: true); older bookings without the flag lock while active.
export const lockedOn = (tukang, day, ctx) =>
  mine(tukang, ctx).some((b) => b.status === "active" && b.lock !== false && covers(b, day)) || (tukang.calendar || []).some((c) => covers(c, day));

// Status shown for one day: available | off | homecoming | working | booked.
export const statusOn = (tukang, day, ctx) => {
  const a = availabilityOn(tukang, day, ctx);
  return a === "available" && lockedOn(tukang, day, ctx) ? "booked" : a;
};

// Booked or working days in the window around the job (job days excluded).
// 0 = idle, busyFromDays or more = busy (B4).
export const loadAround = (tukang, date, days, ctx, M = MATCHING) => {
  const skip = new Set(jobDays(date, days));
  let n = 0;
  for (let i = -M.loadWindowDays; i <= M.loadWindowDays + whole(days) - 1; i++) {
    const d = addDays(date, i);
    if (skip.has(d)) continue;
    if (lockedOn(tukang, d, ctx) || mine(tukang, ctx).some((b) => b.status === "in_progress" && covers(b, d))) n++;
  }
  return { days: n, idle: n === 0, busy: n >= M.busyFromDays };
};
