// Worker availability: three states (Keputusan Final JK-04).
//   available (Tersedia): automatic when not Off and no job in progress.
//   working   (Bekerja):  automatic while a job is in progress; back to
//                         available automatically at handover.
//   off       (Libur):    MANUAL ONLY. Only the tukang switches it; nothing in
//                         the system ever sets it. Off tukang are hidden from
//                         "Tersedia Hari Ini" and from matching.
// Off switched on during a job waits until that job is handed over: Working
// wins over Off, so the job in progress is never interrupted (offPending).
// Mudik (spec find-tukang A4b): a tukang on a home-town trip is Off up to and
// including the return date (seed homecomingUntil), then Available again by itself.
// Availability on a FUTURE date (matching) is in lib/matching/calendar.js.
import { get, set } from "./store.js";
import { getBookings, isoDay } from "./booking.js";
import { jobDays } from "./matching/calendar.js";

export const STATES = ["available", "working", "off"];

// Pure. offIds: tukang ids whose manual Off switch is on.
// Seed flags (data/tukang.js seedStatus) stand for demo tukang who are
// already working or who chose a day off themselves.
export const onHomecoming = (tukang, today) => typeof tukang?.homecomingUntil === "string" && today <= tukang.homecomingUntil;

export const availabilityOf = (tukang, { offIds = [], bookings = [], today = isoDay(Date.now()) } = {}) => {
  // A paid deposit (escrow HELD) makes the tukang Working on the job days
  // from the start date (spec booking-chat D4), with no manual step.
  const working = tukang?.seedStatus === "working"
    || bookings.some((b) => b && b.tukangId === tukang?.id
      && (b.status === "in_progress" || (b.escrow?.state === "HELD" && jobDays(b.date, b.days).includes(today))));
  const off = tukang?.seedStatus === "off" || offIds.includes(tukang?.id) || onHomecoming(tukang, today);
  if (working) return { state: "working", offPending: off };
  return { state: off ? "off" : "available", offPending: false };
};

// ---- Local storage (demo only) -----------------------------------------
// mytukang:availability = { off: [tukangId, ...] }

export const offIds = () => {
  const v = get("availability", {});
  return v && Array.isArray(v.off) ? v.off.filter((x) => typeof x === "string") : [];
};

export const isOffSwitchOn = (tukangId) => offIds().includes(tukangId);

// Called only from the tukang's own screen (tukang mode Home).
export const setOff = (tukangId, on) => {
  const rest = offIds().filter((x) => x !== tukangId);
  set("availability", { off: on ? [...rest, tukangId] : rest });
};

export const stateOf = (tukang) => availabilityOf(tukang, { offIds: offIds(), bookings: getBookings() });

export const isOff = (tukang) => stateOf(tukang).state === "off";

export const availableNow = (list) => list.filter((x) => stateOf(x).state === "available");
