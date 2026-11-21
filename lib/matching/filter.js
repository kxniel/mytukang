// Hard candidate filter (spec find-tukang A1-A7). Pure. The checks run in
// this order and the first failing one is the reason:
// skill -> radius -> availability (off, homecoming, working) -> competence -> booked,
// then "not_a_fit" (the tukang said "Tidak cocok" for this job).
//
// job: { id, skills, risks, location: { lat, lng }, date, days }
// ctx: { today, offIds, bookings, notAFit: [{ postId, tukangId }], places }
import { PLACES } from "../../data/places.js";
import { distanceKm, placeOf, radiusOf } from "./geo.js";
import { jobDays, availabilityOn, lockedOn } from "./calendar.js";
import { hasCompetence } from "./risk.js";

export const REASONS = ["skill", "radius", "off", "homecoming", "working", "competence", "booked", "not_a_fit"];

const fail = (reason, km = null) => ({ pass: false, reason, km });

export const checkTukang = (tukang, job, ctx = {}) => {
  if (!tukang || !job) return fail("skill");
  if (!(tukang.skills || []).some((s) => (job.skills || []).includes(s))) return fail("skill");
  const km = distanceKm(placeOf(tukang, ctx.places || PLACES), job.location);
  if (!(km <= radiusOf(tukang))) return fail("radius", km);
  const days = jobDays(job.date, job.days);
  if (!days.length) return fail("off", km);
  const states = days.map((d) => availabilityOn(tukang, d, ctx));
  for (const s of ["off", "homecoming", "working"]) if (states.includes(s)) return fail(s, km);
  if ((job.risks || []).some((r) => !hasCompetence(tukang, r, job.date))) return fail("competence", km);
  if (days.some((d) => lockedOn(tukang, d, ctx))) return fail("booked", km);
  if (job.id && (ctx.notAFit || []).some((f) => f && f.postId === job.id && f.tukangId === tukang.id)) return fail("not_a_fit", km);
  return { pass: true, reason: null, km };
};
