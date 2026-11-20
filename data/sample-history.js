// Sample job history of the seed tukang for the leaderboard (DEMO seed data,
// spec .kiro/specs/leaderboard-escrow/ A3-A8, D6). Built on the fly from the
// seed facts so the board stays in its 90-day window on any demo date:
// doneAt = now - daysAgo. Every tukang with seed reviews gets 2-8 completed,
// PAID jobs in their first two skills; some also get a completed but UNPAID
// job, a job still OPEN and an old one outside the window, so the leaderboard
// filter is visible in the data. Tukang without reviews (t12, t18) get
// nothing: they are "Tukang Baru". The pattern numbers below are demo values.
import { TUKANG } from "./tukang.js";

const DAY = 24 * 3600000;

const clampStars = (n) => Math.max(1, Math.min(5, Math.round(n)));
// Small spread around the seed rating: most jobs at the rating, some one lower.
const SPREAD = [0, 0.4, 0, -1, 0.2];

export const sampleHistory = (now = Date.now()) => {
  const out = [];
  TUKANG.forEach((t, idx) => {
    if (!t.reviewCount || !Number.isFinite(t.rating)) return;
    const n = Math.max(2, Math.min(8, Math.round(t.reviewCount / 10)));
    const skills = t.skills.slice(0, 2);
    const fact = (j, daysAgo, status) => ({
      id: `h-${t.id}-${j}`,
      tukangId: t.id,
      skill: skills[j % skills.length],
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
    if (idx % 3 === 0) {
      out.push(fact(n, 2, "unpaid"));
      out.push(fact(n + 1, 0, "open"));
      out.push(fact(n + 2, 120, "paid"));
    }
  });
  return out;
};
