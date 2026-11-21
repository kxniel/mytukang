// Platform fee (Keputusan Final v1.1 A-05, A-06, A-07, K-1; binding):
// platformPct of the total team wage (tukang + kenek), paid by the homeowner
// on top of the wages (the tukang pays 0%); at most capRupiah per order;
// firstJobPct on a new homeowner's first job (once). Computed ONCE at booking
// (buyer_price = deal price + fee; seller_payout = deal price) and never
// recomputed (§2.1 point 4). Do not hard-code these numbers anywhere else.
export const FEES = {
  platformPct: 10,
  capRupiah: 500000,
  firstJobPct: 0,
};

export const APP_NAME = "MyTukang";
export const STORAGE_PREFIX = "mytukang:";

// Simulated login (no SMS is ever sent). The demo code is shown on screen
// next to the `sim` label.
export const AUTH = {
  demoOtpCode: "123456",
  otpTtlMinutes: 5,     // how long a code is valid
  maxWrongAttempts: 5,  // wrong codes before OTP entry is locked
  lockMinutes: 5,       // lock duration
  sessionMonths: 12,    // how long the user stays logged in
};

// Account sides (Keputusan §3.29). sideGate: a fresh number chooses its side
// after OTP; while false, every account keeps both sides active (spec
// direction-c-implementation R6.6). demoPhone: the drawn demo number, stored
// with both sides active and entering the homeowner side first.
export const ACCOUNT = { sideGate: true, demoPhone: "+6281200001234", demoProfile: "t03" };

// The worker side is anchored to one NIK, stored only as a keyed hash (HMAC,
// Keputusan §3.16 / §3.29). DEMO key: never a production secret.
export const IDENTITY = { demoKey: "mytukang-demo-hmac-key-2026", nikDigits: 16 };

// Add-side form (design §10.6, Q5): the daily rate is bounded by the D-01..D-04
// band (PRICING.traffic yellowFrom..premiumTo, 70%..200%) of the Rp140.000 seed
// cell median (Final D-05, AD-06): Rp98.000-Rp280.000.
export const SIDE_FORM = { seedMedian: 140000 };

// Booking defaults. The money of every booking is the order model below
// (lib/order.js); there is no second quote model.
export const BOOKING = {
  defaultDays: 1,
};

// Orders: booking, Scope gate, escrow simulation, change orders, cancellation
// (spec .kiro/specs/booking-chat/, leaderboard-escrow). Binding numbers from
// Keputusan Final v1.1 (docs/keputusan-final-mytukang-v1.1-en.md); nothing
// here moves real money (every money screen is SIMULASI).
// deposit (A-01, A-02, E-21): pct of the deposit base (team wages + materials
//   passing through escrow; NOT the platform fee, NOT transport, NOT Channel A
//   materials), at most max, cumulative over the active jobs at one address.
//   NO minimum. An address total up to fullEscrowMax goes into escrow in full (1 stage).
// approveHours: deadline per party from the booking; depositHours: window to
//   pay once both approved (else EXPIRED, F-07).
// changeOrders (D-09..D-12): cap = share of the deal price; de minimis = below
//   both limits; safetyPauseHours: a safety change order pauses work this
//   long without penalty.
// cancel (B-11..B-15, A-19): bands by hours before the start (> freeHours free;
//   > lateHours up to freeHours mid; lateHours or less late, so exactly 24 h is
//   late). EVERY band splits the forfeit: platformPct to the platform, at most
//   platformMax per incident, the rest to the team (proportional per person).
// offer (D-01..D-04, §3.4): a "Tawar harga" team wage as a share of the
//   MEDIAN team wage; below minPct is never accepted; at most maxPct.
// warrantyDays: per work class (C-05); warrantyByTrade (C-10, provisional):
//   per category; the LONGER of the two applies. electrical: Tier 2 (EL-04).
// inspectionHours: ONE inspection + auto-release timer per work class (C-01),
//   per stage: from the stage proof, and for the last stage from the handover.
// retentionPct (C-06): warranty retention as a share of each person's wage,
//   carved out at EVERY stage release, held until the warranty ends.
// negotiationDays (§3.13): direct settlement window before mediation.
// reviewHours: double-blind window from completion.
// text: character limits (note, homeowner review, Penilaian Pemilik).
// beforeMax: before photos per order. collusion: at most maxJobs jobs of the
//   same homeowner-tukang pair within windowDays count (E-17, E-22).
// leaderboardDays: window for the leaderboard inputs.
export const ORDER = {
  deposit: { pct: 40, max: 1500000, fullEscrowMax: 500000 },
  approveHours: { tukang: 24, owner: 48 },
  depositHours: 24,
  changeOrders: { capPct: 50, deMinimisRupiah: 50000, deMinimisMinutes: 15, safetyPauseHours: 72 },
  cancel: { freeHours: 48, lateHours: 24, midPct: 50, midMax: 100000, lateMax: 200000, platformPct: 10, platformMax: 50000 },
  offer: { minPct: 70, maxPct: 200 },
  warrantyDays: { light: 7, medium: 30, heavy: 30 },
  warrantyByTrade: { painting: 30, tiling: 90, masonry: 90, carpentry: 60, ceiling: 60, handyman: 7, leaks: 30, electrical: 30 },
  inspectionHours: { light: 24, medium: 48, heavy: 72 },
  // F-12: the mediator decides within these working days (by work class).
  mediationWorkingDays: { light: 3, medium: 3, heavy: 5 },
  retentionPct: 10,
  negotiationDays: 7,
  reviewHours: 48,
  text: { note: 500, review: 500, owner: 140 },
  beforeMax: 6,
  collusion: { maxJobs: 3, windowDays: 90 },
  leaderboardDays: 90,
  // Stage plan (proposal, needs approval; the Final fixes the rules, not the
  // count): an order held in full has 1 stage; otherwise 2 stages, or 3 from
  // threeFromDays work days on. Each stage carries its own share of every cost
  // component (Final §2.10: a stage is a termin with its own composition).
  stages: { threeFromDays: 3 },
};

// Leaderboard per kabupaten/kota and per skill (spec leaderboard-escrow A1-A8).
// weights, windowDays and startScore are binding (tech.md); priorJobs (each
// component is smoothed towards startScore by this many pseudo-jobs) and
// responseHours (the Scope approval deadline: 0 marks at it) are proposals.
export const LEADERBOARD = {
  weights: { quality: 0.30, punctuality: 0.20, honesty: 0.20, warranty: 0.15, response: 0.15 },
  windowDays: 90,
  startScore: 50,
  priorJobs: 3,
  responseHours: 24,
  // Keputusan Final v1.1 E-22 (binding): ranked only with at least minJobs
  // eligible jobs from at least minOwners different homeowners in the window,
  // counted after the pair cap (ORDER.collusion: 3 jobs per pair per 90 days).
  gate: { minJobs: 5, minOwners: 3 },
};

// Penalties (product.md "Penalties, strikes, warranty, guarantee"): percent of
// that day's team wage; noticeCut: reduction in percent with >= 2 h notice.
export const PENALTY = {
  pct: { late_1_2h: 2, late_2_4h: 5, late_4h: 10, no_show: 10 },
  noticeCut: 50,
};

// Guided posting (demo proposals, change here). Estimates built from these are
// shown with the `sim` label and never as a quote.
// wallHeight: metres of wall per room, for painting.
// perExtraFloor: extra labour for each floor above the first (0.15 = 15%).
// scale: a job up to this many person-days is small, then medium, else large.
// crew: tukang on site per scale (one lead plus helpers).
// photoMaxSide / photoQuality: the work-area photo is shrunk before it is
// stored on the device (pixels on the long side, JPEG quality 0 to 1).
export const POSTING = {
  wallHeight: 3,
  perExtraFloor: 0.15,
  scale: { smallMaxPersonDays: 1, mediumMaxPersonDays: 5 },
  crew: { small: 1, medium: 2, large: 3 },
  photoMaxSide: 640,
  photoQuality: 0.7,
  // Revised posting (P3). scheduleMaxDays: latest start date (today + n days);
  // dateChips: one-tap dates shown before the date picker.
  scheduleMaxDays: 60,
  dateChips: 14,
  // Survey before booking (product.md): fee is a proposal, paid by the owner in
  // advance and deducted from the job price if the job goes ahead.
  surveyFeeRupiah: 50000,
  // Renovasi Three-Question Test thresholds (shown as text in the question).
  reno: { maxRupiah: 200000000, maxWorkers: 25 },
};

// AHSP estimate (spec .kiro/specs/ahsp-estimate/). Coefficients come ONLY from
// data/ahsp-se47-2026.json; these are the rules around them.
// staleDays: a price older than this (from its updatedAt) is "not yet verified"
//   and left out of the total.
// kenekMin / kenekMax: kenek wage as a share of the tukang wage (floor 65%).
// transport (Keputusan Final D-07, provisional - field verification): perKm
//   rupiah per km per person per working day; the first freeKm km are free
//   (per person per day); at most maxPerPersonDay per person per day. Petrol
//   is included; tolls and parking are reimbursed separately (D-14). Counted
//   from the chosen tukang's distance, so the estimate shows the rule only.
// traffic: Keputusan Final D-03 bands in percent of the median.
export const PRICING = {
  staleDays: 30,
  kenekMin: 0.65,
  kenekMax: 0.85,
  transport: { perKm: 2000, freeKm: 2, maxPerPersonDay: 100000, provisional: true },
  traffic: { yellowFrom: 70, greenFrom: 80, greenTo: 120, premiumTo: 200 },
};

// Geometry used when a job is counted in points but its AHSP item is per m2 or
// per metre (proposal, needs approval; shown on screen with the estimate).
// One door: leaf doorWidth x doorHeight; frame = 2 sides + head.
// One wood item (paint_wood_metal): one door-sized leaf, painted on both sides.
export const AHSP_GEOMETRY = {
  doorWidth: 0.8,
  doorHeight: 2.1,
  woodItemSides: 2,
};

// Automatic work class (spec .kiro/specs/work-class/). Thresholds are from the
// P5 brief; the difficulty figures are proposals (need approval).
// hoursPerDay: labour hours in one working day.
// lightBelowHours: under this many hours = light.
// heavyAboveDays: more than this many working days = heavy (else medium).
// perExtraFloor: the posting factor per floor above the first (same figure).
// accessExtra: extra share of the duration per access answer (walk = carried on foot).
// heavyConditions: condition answers that make a job at least medium.
export const WORK_CLASS = {
  hoursPerDay: 7,
  lightBelowHours: 3,
  heavyAboveDays: 2,
  perExtraFloor: POSTING.perExtraFloor,
  accessExtra: { walk: 0.1 },
  heavyConditions: ["cracks_large", "rotten", "many_broken", "sagging", "heavy"],
};

// Find a tukang (spec .kiro/specs/find-tukang/). weights, priors, bayesReviews,
// idleBoost, busyPenalty, maxList, explorePosition and interestPerDay are
// binding (Keputusan Final E-11, E-07). Every other figure is a PROPOSAL
// (needs approval) and must not be hard-coded anywhere else.
// priorWeight: pseudo-counts that pull P(accept), P(complete) and Response
//   towards the prior (a tukang with no counts gets exactly the prior).
// loadWindowDays: booked days counted this many days before and after the job
//   date; 0 booked days = idle, busyFromDays or more = busy.
// exploreMaxJobs: a tukang with fewer completed jobs counts as newer for the
//   exploration slot.
// roadFactor / speedKmh / etaMaxMinutes: ETA from the straight-line distance;
//   Proximity = 1 - ETA / etaMaxMinutes (clamped to 0..1).
// FairPrice (E-11, AD-06) is continuous: min(1, total compensation / median)
//   (lib/matching/inputs.js); Quality = (Bayesian rating - 1) / 4.
// holidayPct / emergencyPct: provisional surcharges shown before booking.
// risks: risky work per catalog job (needs a valid competence);
//   riskByCondition: a condition answer that makes the job risky.
export const MATCHING = {
  weights: { accept: 0.30, complete: 0.25, quality: 0.15, proximity: 0.15, response: 0.10, fairPrice: 0.05 },
  priors: { accept: 0.5, complete: 0.5, stars: 3.5, response: 0.5 },
  bayesReviews: 5,
  priorWeight: 5,
  idleBoost: 0.10,
  busyPenalty: 0.05,
  loadWindowDays: 7,
  busyFromDays: 4,
  maxList: 5,
  explorePosition: 3,
  exploreMaxJobs: 10,
  defaultRadiusKm: 10,
  roadFactor: 1.4,
  speedKmh: 20,
  etaMaxMinutes: 60,
  interestPerDay: 10,
  holidayPct: 25,
  emergencyPct: 50,
  risks: { paint_exterior: ["height"], ceiling_new: ["height"], ceiling_damaged: ["height"] },
  riskByCondition: { wall_crack: { cracks_large: ["structure"] } },
};

// Borongan (Keputusan Final v1.1 G-11, K-7; binding): overrun penalty of
// pctPerDay of the borongan price per calendar day late, after graceDays;
// at most capPct of the borongan price; from the lead tukang's final payout.
export const BORONGAN = {
  overrun: { pctPerDay: 0.5, graceDays: 1, capPct: 5 },
};

// Materials approval (Keputusan Final v1.1 K-6, BH-08, BH-20; binding 12 h):
// a shopping list or a reimbursement receipt is approved automatically when
// the homeowner stays silent autoApproveHours. maxItems / itemChars are
// form limits (proposal).
export const MATERIALS = { autoApproveHours: 12, maxItems: 8, itemChars: 80 };

// Payout failure (Keputusan Final v1.1 F-18, binding): one automatic retry
// after the payout account is updated, within retryWithinWorkingDays; after
// that the funds stay held and the tukang is phoned (SIMULASI in the demo).
export const PAYOUT = { retryWithinWorkingDays: 3 };

// Strike ladder (Keputusan Final v1.1 B-18..B-20, B-27; binding): strikes
// count inside windowDays; the 2nd strike demotes the ranking by demotion for
// demotionDays and bars new jobs for barDays[2]; the 3rd bars for barDays[3]
// and starts a review (reviewWorkingDays SLA, B-19).
// recoverJobs: clean jobs that erase 1 strike (B-21 worker 5, S-05 homeowner 3);
// lightPerStrike: light strikes that count as 1 strike (B-28); ownerRestrictAt:
// homeowner strikes inside the window that restrict the account (S-02);
// noShowRestrictAt: homeowner no-shows that restrict it (B-17).
export const STRIKES = { windowDays: 90, demotion: 0.10, demotionDays: 30, barDays: { 2: 3, 3: 14 }, reviewWorkingDays: 3,
  recoverJobs: { tukang: 5, homeowner: 3 }, lightPerStrike: 2, ownerRestrictAt: 3, noShowRestrictAt: 2 };
