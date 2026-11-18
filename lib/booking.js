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
export const makeBooking = (tukang, { now = Date.now(), skill } = {}) => {
  const q = quote(tukang);
  return {
    id: "b" + Math.floor(now).toString(36),
    tukangId: tukang.id,
    skill: skill || tukang.skills[0],
    date: nextWorkDay(isoDay(now)),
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

export const activeBookingCount = () => getBookings().filter((b) => b.status === "active").length;
