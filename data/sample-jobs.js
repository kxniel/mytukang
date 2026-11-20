// Sample open jobs from sample homeowners (DEMO seed data, read-only).
// Tukang mode's job feed (Permintaan) lists these, never the account's own
// homeowner posts (spec .kiro/specs/role-clarity/ A7). Fictional people;
// place = data/places.js kecamatan id (job location, kecamatan level only).
// inDays: the job date is today + inDays, so the samples stay in the future.
// answers: the same shape as a posting draft (lib/posting.js sanitizeDraft).
export const SAMPLE_JOBS = [
  {
    id: "s1", owner: "Wulan Sari", place: "bojongloa_kaler", inDays: 3,
    answers: {
      package: "finishing", trade: "painting", job: "paint_interior", type: "install", room: "bedroom", floor: 1,
      size: { length: 3, width: 3 }, condition: "faded", materials: { p05: "standard" }, design: "white",
      pay: "daily", date: null, window: "w08", access: "motorbike", location: "home", meals: "owner", surveyOptIn: false,
    },
  },
  {
    id: "s2", owner: "Dewi Lestari", place: "bandung_kulon", inDays: 4,
    answers: {
      package: "repair", trade: "masonry", job: "wall_crack", type: "repair", room: "living", floor: 1,
      size: { length: 2, width: 2.5 }, condition: "cracks_small", materials: { p01: "standard" },
      pay: "daily", date: null, window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false,
    },
  },
  {
    id: "s3", owner: "Rahmat Hidayat", place: "astanaanyar", inDays: 5,
    answers: {
      package: "finishing", trade: "carpentry", job: "door_install", type: "install", room: "bedroom", floor: 1,
      size: { points: 1 }, condition: "new_area", materials: { door_set: "standard" }, design: "panel",
      pay: "daily", date: null, window: "w10", access: "car", location: "home", meals: "owner", surveyOptIn: false,
    },
  },
  {
    id: "s4", owner: "Siti Aminah", place: "east_jakarta", inDays: 6,
    answers: {
      package: "finishing", trade: "tiling", job: "floor_tiles", type: "install", room: "living", floor: 1,
      size: { length: 3, width: 4 }, condition: "new_area", materials: { p04: "standard", p01: "standard" }, design: "plain_40",
      pay: "daily", date: null, window: "w08", access: "car", location: "home", meals: "owner", surveyOptIn: false,
    },
  },
];
