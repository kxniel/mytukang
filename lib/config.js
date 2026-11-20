// Changeable constants. Values are UNDECIDED research proposals.
// null = not decided. Do not hard-code these numbers anywhere else,
// and do not show them as final text. Any screen that uses them must
// be labelled as a simulation on screen (i18n key `sim`).
export const FEES = {
  ticketRupiah: null,       // ticket fee (proposal, undecided)
  platformFeePercent: null, // platform fee (proposal, undecided)
  escrowHoldHours: null,    // how long funds are held (proposal, undecided)
  warrantyDays: null,       // warranty period (proposal, undecided)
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

// "Beginner — Verified" label: shown for a new verified tukang until they have
// completed `graduateJobs` jobs rated at least `goodRating` stars (out of 5).
// graduateJobs comes from the product requirement; goodRating is a demo
// proposal that can be changed here.
export const BEGINNER = {
  graduateJobs: 3,
  goodRating: 4,
};

// Booking simulation (demo proposal, change here). The held amount is shown
// with the `sim` label as a simulated escrow, never as a real bank escrow.
// heldPercent: share of the agreed total held until the owner confirms the work.
// fullRefundHours: cancelling more than this many hours before the start refunds in full.
export const BOOKING = {
  defaultDays: 1,
  heldPercent: 100,
  fullRefundHours: 24,
};

// Orders: booking, Scope gate, escrow simulation, change orders, cancellation
// (spec .kiro/specs/booking-chat/). Binding numbers from the P7 brief and
// Keputusan Final; nothing here moves real money (every screen is SIMULASI).
// deposit: share of the deal total, clamped; totals up to fullEscrowMax are
//   held in full (1 stage).
// approveHours: deadline per party from the booking; depositHours: window to
//   pay once both approved (else EXPIRED).
// changeOrders: cap = share of the deal price; de minimis = below both limits.
// cancel: bands by hours before the start. Mid band (lateHours..freeHours):
//   100% to the team, platform 0 (B-12). Late band (< lateHours) and
//   ghosting / arrival forfeits (B-13, B-15): platform dues platformPct,
//   capped at platformMax per incident, the rest to the team (A-19).
// offer: a "Tawar harga" amount as a share of the booked price (rate light).
// warrantyDays: per work class.
// Completion and review (spec .kiro/specs/completion-review/):
// inspectionHours: ONE inspection + auto-release timer per work class
//   (Keputusan Final C-01), from the digital handover: homeowner silent this
//   long -> the escrow releases by itself.
// retentionPct: warranty retention as a share of the team wage, held until the
//   warranty ends. reviewHours: double-blind window from completion.
// text: character limits (note, homeowner review, Penilaian Pemilik).
// beforeMax: before photos per order. collusion: at most maxJobs jobs of the
//   same homeowner-tukang pair within windowDays count toward the rating.
// leaderboardDays: window for the P9 leaderboard inputs.
export const ORDER = {
  deposit: { pct: 40, min: 150000, max: 1500000, fullEscrowMax: 500000 },
  approveHours: { tukang: 24, owner: 48 },
  depositHours: 24,
  changeOrders: { capPct: 50, deMinimisRupiah: 50000, deMinimisMinutes: 15 },
  cancel: { freeHours: 48, lateHours: 24, midPct: 50, midMax: 100000, lateMax: 200000, platformPct: 10, platformMax: 50000 },
  offer: { minPct: 70, maxPct: 200 },
  warrantyDays: { ringan: 7, sedang: 30, berat: 30 },
  inspectionHours: { ringan: 24, sedang: 48, berat: 72 },
  retentionPct: 10,
  reviewHours: 48,
  text: { note: 500, review: 500, owner: 140 },
  beforeMax: 6,
  collusion: { maxJobs: 3, windowDays: 90 },
  leaderboardDays: 90,
  // Stage funding (spec leaderboard-escrow B1, proposal - needs approval):
  // stage 1 = the deposit; the rest of the price is 1 stage, or 2 stages from
  // threeFromDays work days on. Orders held in full have 1 stage.
  stages: { maxStages: 3, threeFromDays: 3 },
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
// transportPerPersonDay: transport per person per working day in rupiah.
//   null = not decided (no seed figure exists); the line shows "not set yet".
// traffic: Keputusan Final D-03 bands in percent of the median.
export const PRICING = {
  staleDays: 30,
  kenekMin: 0.65,
  kenekMax: 0.85,
  transportPerPersonDay: null,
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
// ringanBelowHours: under this many hours = ringan.
// beratAboveDays: more than this many working days = berat (else sedang).
// perExtraFloor: the posting factor per floor above the first (same figure).
// accessExtra: extra share of the duration per access answer (walk = carried on foot).
// heavyConditions: condition answers that make a job at least sedang.
export const WORK_CLASS = {
  hoursPerDay: 7,
  ringanBelowHours: 3,
  beratAboveDays: 2,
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
// fairPrice: FairPrice input per P4 traffic-light band (unknown = no median).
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
  fairPrice: { green: 1, yellow: 0.5, premium: 0.5, red: 0, over: 0, unknown: 0.5 },
  interestPerDay: 10,
  holidayPct: 25,
  emergencyPct: 50,
  risks: { paint_exterior: ["height"], ceiling_new: ["height"], ceiling_damaged: ["height"] },
  riskByCondition: { wall_crack: { cracks_large: ["structure"] } },
};
