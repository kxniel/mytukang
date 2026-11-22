// Readers for the leaderboard and the earnings screen (spec
// .kiro/specs/leaderboard-escrow/ A1, A8, D6). The rules are pure in
// lib/leaderboard.js and lib/earnings.js; this file only gathers inputs.
import { TUKANG } from "../data/tukang.js";
import { sampleHistory } from "../data/sample-history.js";
import { SAMPLE_EARNINGS, SAMPLE_PENALTIES } from "../data/sample-earnings.js";
import { getAs } from "./store.js";
import { getBookings, isoDay, addDays } from "./booking.js";
import { factOf, board, rankOf, cities, skillsIn, standingOf } from "./leaderboard.js";
import { countedEntries, entriesOf } from "./review.js";
import { penaltyAmount, spread, isoOf, daysInMonth, monthView } from "./earnings.js";
import { isDone } from "./completion.js";
import { ORDER } from "./config.js";
import { ORDER_VERSION } from "./order-version.js";
import { paidTo } from "./escrow/index.js";

const isOrderRow = (b) => Boolean(b) && b.v === ORDER_VERSION && Boolean(b.escrow?.state);

// Public reputation (the server's view in the real product). In the demo the
// orders live on the homeowner side of this device, so both roles read the
// same facts from there (aggregate only, no item is listed). Sample history = DEMO.
export const allFacts = (now = Date.now()) => {
  const raw = getAs("homeowner", "bookings", []);
  const orders = (Array.isArray(raw) ? raw : []).filter(isOrderRow);
  const counted = new Set(countedEntries(entriesOf(orders), ORDER.collusion).map((e) => e.id));
  return [...sampleHistory(now), ...orders.map((o) => factOf(o, { counted })).filter(Boolean)];
};

export const leaderboardFor = (city, skill, now = Date.now()) => board({ city, skill, tukang: TUKANG, facts: allFacts(now), now });

export const domicileRank = (t, now = Date.now()) => rankOf(t, { tukang: TUKANG, facts: allFacts(now), now });

// One tukang's standing on one board (score, gate progress, Tukang Baru), ranked or not.
export const standingOn = (t, skill, now = Date.now()) => standingOf(t, skill, allFacts(now), now);

export const boardCities = () => cities(TUKANG);
export const boardSkills = (city) => skillsIn(city, TUKANG);

// ---- Earnings sources ---------------------------------------------------------
// month: { year, month } with month 1-12; offset from the current month.
export const monthAt = (now, offset = 0) => {
  const d = new Date(now);
  const x = new Date(d.getFullYear(), d.getMonth() + offset, 1);
  return { year: x.getFullYear(), month: x.getMonth() + 1 };
};

// The tukang's own PAID orders (tukang scope) + the DEMO sample at the
// profile's day rate. Only days up to today are paid.
export const earningsInput = (tukang, now = Date.now()) => {
  const today = isoDay(now);
  const rate = tukang.dailyRate;
  const jobs = [];
  const penalties = [];
  for (const offset of [0, -1]) {
    const { year, month } = monthAt(now, offset);
    const last = daysInMonth(year, month);
    for (const j of SAMPLE_EARNINGS.filter((x) => x.offset === offset)) {
      const days = j.days.filter((d) => d <= last).map((d) => isoOf(year, month, d)).filter((d) => d <= today);
      if (!days.length) continue;
      jobs.push({ id: j.id, title: { key: "earn.job." + j.id }, icon: j.icon, amounts: Object.fromEntries(days.map((d) => [d, rate])), sample: true });
      for (const p of SAMPLE_PENALTIES.filter((x) => x.jobId === j.id && x.offset === offset)) {
        const day = isoOf(year, month, p.day);
        if (days.includes(day)) penalties.push({ jobId: j.id, day, kind: p.kind, amount: penaltyAmount({ kind: p.kind, dayWage: rate, notice: p.notice }) });
      }
    }
  }
  for (const o of getBookings().filter((b) => isOrderRow(b) && b.tukangId === tukang.id && isDone(b))) {
    // Only the tukang's own rows (the kenek is paid to their own account, F-03).
    const me = (o.deal?.persons || []).find((p) => p.ref === tukang.id)?.id || "tk1";
    const paid = paidTo(o.escrow, me);
    const days = Array.from({ length: Math.max(1, o.days || 1) }, (_, i) => addDays(o.date, i));
    jobs.push({ id: o.id, title: { skill: o.skill }, icon: "hammer", amounts: spread(paid, days) });
  }
  return { jobs, penalties, today };
};

// This month's total so far, from the same list as the Penghasilan screen, so
// the Akun row and the screen always show one number.
export const monthTotal = (x, now = Date.now()) => monthView({ ...earningsInput(x, now), ...monthAt(now, 0) }).total;
