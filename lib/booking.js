// Bookings: dates and the calendar lock. Pure functions first, then small
// storage helpers. No payment is made here (money: lib/order.js, SIMULASI).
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

// A new booking record (pure: everything comes from the arguments): the
// calendar lock part of an order. date / days / postId: from the published job
// or the Cari date (spec find-tukang A6: the booking is the calendar lock for
// those days). The money of the booking is the order model in lib/order.js
// (Keputusan Final v1.1); there is no separate quote or held percentage here.
export const makeBooking = (tukang, { now = Date.now(), skill, date, days, postId } = {}) => {
  const rate = Math.max(0, Math.round(Number(tukang?.dailyRate) || 0));
  const n = Math.max(1, Math.floor(Number(days ?? BOOKING.defaultDays) || 1));
  const iso = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && date > isoDay(now) ? date : nextWorkDay(isoDay(now));
  return {
    id: "b" + Math.floor(now).toString(36),
    tukangId: tukang.id,
    ...(postId ? { postId } : {}),
    skill: skill || tukang.skills[0],
    date: iso,
    start: tukang.hours?.start || "08:00",
    days: n,
    rate,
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


// n working days after ms (Monday-Saturday, national holidays excluded; F-08),
// at the same time of day. Used for the F-18 / F-12 / B-19 working-day limits.
export const addWorkingDaysMs = (ms, n, holidays = HOLIDAY_DATES) => {
  let t = ms;
  let left = Math.max(0, Math.floor(n));
  while (left > 0) {
    t += 86400000;
    const d = isoDay(t);
    if (weekday(d) !== 0 && !holidays.has(d)) left -= 1;
  }
  return t;
};
