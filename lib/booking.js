// Booking and simulated escrow. Pure functions first, then small storage helpers.
// No payment is made: the held amount is a SIMULATION shown with the `sim` label.
import { BOOKING } from "./config.js";
import { HOLIDAYS } from "../data/holidays.js";
import { weekday } from "./format.js";
import { get, set } from "./store.js";

const HOLIDAY_DATES = new Set(HOLIDAYS.map((h) => h.date));

// Local calendar date of a timestamp as YYYY-MM-DD.
export const isoDay = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const addDays = (iso, n) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};

export const isHoliday = (iso, holidays = HOLIDAY_DATES) => holidays.has(iso);

// First day after `todayIso` that is not a Sunday and not a national holiday.
// Holiday rates are shown separately, so the default date avoids them.
export const nextWorkDay = (todayIso, holidays = HOLIDAY_DATES) => {
  let d = addDays(todayIso, 1);
  while (weekday(d) === 0 || holidays.has(d)) d = addDays(d, 1);
  return d;
};

// Price summary for a daily-rate booking. Integers in rupiah.
// Escrow invariant: held + released === deposit, and nothing is negative.
export const quote = (tukang, days = BOOKING.defaultDays, heldPercent = BOOKING.heldPercent) => {
  const rate = Math.max(0, Math.round(Number(tukang?.dailyRate) || 0));
  const n = Math.max(1, Math.floor(Number(days) || 1));
  const pct = Math.min(100, Math.max(0, Number(heldPercent) || 0));
  const total = rate * n;
  const deposit = Math.round((total * pct) / 100);
  return { rate, days: n, total, deposit, held: deposit, released: 0 };
};

// A new booking record (pure: everything comes from the arguments).
// date / days / postId: from the published job or the Cari date (spec
// find-tukang A6: the booking is the calendar lock for those days).
export const makeBooking = (tukang, { now = Date.now(), skill, date, days, postId } = {}) => {
  const q = quote(tukang, days ?? BOOKING.defaultDays);
  const iso = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && date > isoDay(now) ? date : nextWorkDay(isoDay(now));
  return {
    id: "b" + Math.floor(now).toString(36),
    tukangId: tukang.id,
    ...(postId ? { postId } : {}),
    skill: skill || tukang.skills[0],
    date: iso,
    start: tukang.hours?.start || "08:00",
    days: q.days,
    rate: q.rate,
    total: q.total,
    escrow: { deposit: q.deposit, held: q.held, released: q.released },
    status: "active",
    createdAt: now,
  };
};

// ---- Local storage (demo only) -----------------------------------------

export const getBookings = () => {
  const v = get("bookings", []);
  return Array.isArray(v) ? v : [];
};

export const getBooking = (id) => getBookings().find((b) => b.id === id) || null;

export const saveBooking = (booking) => {
  set("bookings", [booking, ...getBookings().filter((b) => b.id !== booking.id)]);
  return booking;
};

// Open bookings: booked (active) or with work in progress.
export const activeBookingCount = () => getBookings().filter((b) => b.status === "active" || b.status === "in_progress").length;

// Job status (simulation): active (booked) -> in_progress (work started) ->
// done (handover). Any other transition is refused. These drive the tukang's
// Working state (lib/availability.js).
export const NEXT_STATUS = { active: "in_progress", in_progress: "done" };

// Orders with an escrow (lib/order.js) move only through the escrow state machine.
export const advance = (booking, to) =>
  booking && !booking.escrow?.state && NEXT_STATUS[booking.status] === to ? { ...booking, status: to } : null;

const move = (id, to, now) => {
  const next = advance(getBooking(id), to);
  if (!next) return null;
  return saveBooking({ ...next, [to === "done" ? "handedOverAt" : "startedAt"]: now });
};

export const startWork = (id, now = Date.now()) => move(id, "in_progress", now);
export const handover = (id, now = Date.now()) => move(id, "done", now);
