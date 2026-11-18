// Changeable constants. Values are UNDECIDED research proposals.
// null = not decided. Do not hard-code these numbers anywhere else,
// and do not show them as final text. Any screen that uses them must
// be labelled as a simulation on screen ("SIMULASI" / "SIMULATION").
export const FEES = {
  ticketRupiah: null,       // ticket fee (proposal, undecided)
  platformFeePercent: null, // platform fee (proposal, undecided)
  escrowHoldHours: null,    // how long funds are held (proposal, undecided)
  warrantyDays: null,       // warranty period (proposal, undecided)
};

export const APP_NAME = "MyTukang";
export const STORAGE_PREFIX = "mytukang:";
