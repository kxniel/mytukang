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
