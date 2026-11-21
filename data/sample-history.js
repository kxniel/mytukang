// Sample job history of the seed tukang for the leaderboard (DEMO seed data,
// spec .kiro/specs/leaderboard-escrow/ A3-A8, E-22, D6). Built on the fly from
// the seed facts so the board stays in its 90-day window on any demo date:
// doneAt = now - daysAgo. Fictional homeowners (ownerId).
// - Every tukang with seed reviews gets 5-8 completed, PAID jobs in their main
//   skill from 3-4 different homeowners, so the top tukang of every seeded
//   board passes the E-22 gate (>= 5 jobs from >= 3 homeowners).
// - BELOW_GATE tukang get 3 paid jobs from 2 homeowners: they are not on the
//   board and their profile shows their progress toward it.
// - PAIR_GAMING tukang get 2 extra jobs from their first homeowner: that pair
//   goes over the cap of 3 per 90 days, so the extra jobs count for nothing.
// - Some tukang also get a completed but UNPAID job, a job still OPEN and an
//   old one outside the window, which never count either.
// Tukang without reviews (t12, t18) get nothing: they are "Tukang Baru".
// The pattern numbers below are demo values.
import { TUKANG } from "./tukang.js";

const DAY = 24 * 3600000;

export const BELOW_GATE = ["t19"];
export const PAIR_GAMING = ["t13", "t20", "t03"];

const clampStars = (n) => Math.max(1, Math.min(5, Math.round(n)));
// Small spread around the seed rating: most jobs at the rating, some one lower.
const SPREAD = [0, 0.4, 0, -1, 0.2];

export const sampleHistory = (now = Date.now()) => {
  const out = [];
  TUKANG.forEach((t, idx) => {
    if (!t.reviewCount || !Number.isFinite(t.rating)) return;
    const below = BELOW_GATE.includes(t.id);
    const n = below ? 3 : Math.max(5, Math.min(8, Math.round(t.reviewCount / 10)));
    const owners = below ? 2 : 3 + (idx % 2);
    const skill = t.skills[0];
    const fact = (j, daysAgo, status, owner = j % owners) => ({
      id: `h-${t.id}-${j}`,
      tukangId: t.id,
      ownerId: `ho-${t.id}-${owner}`,
      skill,
      doneAt: status === "open" ? null : now - daysAgo * DAY,
      completed: status === "paid" || status === "unpaid",
      paid: status === "paid",
      stars: status === "paid" ? clampStars(t.rating + SPREAD[(j * 7 + idx) % SPREAD.length]) : null,
      onTime: (j + idx) % 6 !== 5,
      honest: (j * 3 + idx) % 9 !== 8,
      clean: (j * 5 + idx) % 11 !== 10,
      responseHours: ((j * 7 + idx * 3) % 10) / 2,
      sample: true,
    });
    for (let j = 0; j < n; j++) out.push(fact(j, 3 + j * 11, "paid"));
    if (PAIR_GAMING.includes(t.id)) {
      out.push(fact(n + 3, 5, "paid", 0));
      out.push(fact(n + 4, 8, "paid", 0));
    }
    if (idx % 3 === 0) {
      out.push(fact(n, 2, "unpaid"));
      out.push(fact(n + 1, 0, "open"));
      out.push(fact(n + 2, 120, "paid"));
    }
  });
  return out;
};
