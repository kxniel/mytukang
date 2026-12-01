// Sample paid jobs of the tukang profile for the Penghasilan screen (DEMO seed
// data, spec .kiro/specs/leaderboard-escrow/ D1-D6; mockup "11 · Penghasilan").
// Fictional homeowners. Days are in this month (offset 0) and the month before
// (offset -1); days after today are dropped (not paid yet). The day amount is
// the profile's own day rate. Penalties follow product.md (percent of that
// day's team wage); notice = given >= 2 h before the schedule (halved).
// title: i18n key earn.job.<id>; icon: Lucide name.
// Day 1 is always a paid day, so the current month never starts empty.
export const SAMPLE_EARNINGS = [
  { id: "e1", offset: 0, days: [1, 2, 3], icon: "paint-roller" },
  { id: "e2", offset: 0, days: [6], icon: "wrench" },
  { id: "e3", offset: 0, days: [9, 10, 11, 12], icon: "house" },
  { id: "e4", offset: 0, days: [16, 17], icon: "paint-roller" },
  { id: "e5", offset: -1, days: [6, 7], icon: "brick-wall" },
  { id: "e6", offset: -1, days: [14, 15, 16], icon: "paint-roller" },
  { id: "e7", offset: -1, days: [27], icon: "wrench" },
];

export const SAMPLE_PENALTIES = [
  { jobId: "e1", offset: 0, day: 1, kind: "late_1_2h", notice: false },
  { jobId: "e6", offset: -1, day: 15, kind: "late_2_4h", notice: true },
];
