// Job catalog for guided posting (spec: .kiro/specs/guided-posting/).
// Every id is an i18n key under gp.* (see lib/i18n/*.js). Demo figures only:
// perDay and material amounts are rough demo proposals, NOT AHSP coefficients
// (AHSP pricing is a later session). Every figure is shown with the `sim` label.

// Screen 0: the 3 packages (Keputusan Final v1.1 §3.10, decided by the project
// owner). "Build from scratch" is not a package; it opens the referral screen
// (REDIRECTS.new_build).
export const PACKAGES = [
  { id: "renovation", icon: "hammer" },
  { id: "finishing", icon: "paint-roller" },
  { id: "repair", icon: "wrench" },
];

// Work types (A6.1). "unknown" is always allowed and makes a survey mandatory.
export const WORK_TYPES = ["install", "repair", "replace", "demolish"];

// basis: area = length x width; wall = length x height;
//        roomWalls = walls of one room (length x width x POSTING.wallHeight);
//        points = a count (doors, windows, spots).
// perDay: work units one tukang finishes in a day (demo proposal).
// materials: { price: <data/prices.js id>, per: <units per work unit> } or
//            { item: <gp.mat.<item>> } when the item is not in the example price list.
// design: null | paint | tile | ceiling | door.
// extras (optional): extra answers on the design step that pick the AHSP item
//   (EXTRAS below; spec .kiro/specs/ahsp-estimate/).
// common: shown first; the rest sit under "See all".
export const JOBS = [
  // Masonry (Batu)
  { id: "wall_crack", trade: "masonry", packages: ["repair"], common: true, skills: ["plastering", "walls", "bricklaying", "building"],
    types: ["repair"], basis: "wall", perDay: 6, design: null, defaults: { length: 3, width: 2.5, points: 1 },
    materials: [{ price: "p01", per: 0.15 }] },
  { id: "wall_plaster", trade: "masonry", packages: ["repair", "finishing"], common: true, skills: ["plastering", "walls", "building"],
    types: ["install", "repair", "replace"], basis: "wall", perDay: 8, design: null, defaults: { length: 3, width: 3, points: 1 },
    materials: [{ price: "p01", per: 0.2 }, { price: "p02", per: 0.02 }] },
  { id: "brick_wall", trade: "masonry", packages: ["renovation"], common: true, skills: ["bricklaying", "building", "walls"],
    types: ["install", "demolish"], basis: "wall", perDay: 4, design: null, defaults: { length: 3, width: 3, points: 1 },
    materials: [{ price: "p03", per: 0.07 }, { price: "p01", per: 0.25 }, { price: "p02", per: 0.04 }] },
  { id: "fence_wall", trade: "masonry", packages: ["renovation", "repair"], common: false, skills: ["bricklaying", "building"],
    types: ["install", "repair"], basis: "wall", perDay: 4, design: null, defaults: { length: 6, width: 1.5, points: 1 },
    materials: [{ price: "p03", per: 0.07 }, { price: "p01", per: 0.25 }] },
  { id: "floor_screed", trade: "masonry", packages: ["renovation", "finishing"], common: false, skills: ["building", "plastering", "flooring"],
    types: ["install", "repair"], basis: "area", perDay: 10, design: null, defaults: { length: 3, width: 3, points: 1 },
    materials: [{ price: "p01", per: 0.3 }, { price: "p02", per: 0.03 }] },
  // Carpentry (Kayu)
  { id: "door_repair", trade: "carpentry", packages: ["repair"], common: true, skills: ["carpentry", "door_frames"],
    types: ["repair", "replace"], basis: "points", perDay: 2, design: "door", defaults: { length: 1, width: 1, points: 1 },
    materials: [{ item: "door_hardware" }] },
  { id: "door_install", trade: "carpentry", packages: ["renovation", "finishing"], common: true, skills: ["carpentry", "door_frames"],
    types: ["install", "replace"], basis: "points", perDay: 1, design: "door", defaults: { length: 1, width: 1, points: 1 },
    materials: [{ item: "door_set" }] },
  { id: "window_repair", trade: "carpentry", packages: ["repair"], common: true, skills: ["carpentry", "window_grilles"],
    types: ["repair", "replace"], basis: "points", perDay: 3, design: null, defaults: { length: 1, width: 1, points: 1 },
    materials: [{ item: "window_hardware" }] },
  { id: "wall_shelf", trade: "carpentry", packages: ["finishing", "renovation"], common: false, skills: ["carpentry"],
    types: ["install"], basis: "points", perDay: 2, design: null, defaults: { length: 1, width: 1, points: 1 },
    materials: [{ item: "timber" }] },
  // Painting (Cat)
  { id: "paint_interior", trade: "painting", packages: ["finishing", "renovation", "repair"], common: true, skills: ["painting", "wall_putty"],
    types: ["install", "repair", "replace"], basis: "roomWalls", perDay: 35, design: "paint", defaults: { length: 4, width: 3, points: 1 },
    materials: [{ price: "p05", per: 0.034 }] },
  { id: "paint_exterior", trade: "painting", packages: ["finishing"], common: true, skills: ["painting", "waterproofing"],
    types: ["install", "repair", "replace"], basis: "wall", perDay: 25, design: "paint", defaults: { length: 8, width: 3, points: 1 },
    materials: [{ price: "p05", per: 0.04 }] },
  { id: "damp_wall", trade: "painting", packages: ["repair"], common: true, skills: ["waterproofing", "painting", "wall_putty"],
    types: ["repair"], basis: "wall", perDay: 10, design: null, defaults: { length: 3, width: 2, points: 1 },
    materials: [{ price: "p05", per: 0.04 }, { price: "p01", per: 0.1 }] },
  { id: "paint_wood_metal", trade: "painting", packages: ["finishing", "repair"], common: false, skills: ["painting"],
    types: ["repair", "replace"], basis: "points", perDay: 3, design: "paint", extras: ["surface"], defaults: { length: 1, width: 1, points: 2 },
    materials: [{ price: "p05", per: 0.2 }] },
  // Tiling (Keramik)
  { id: "broken_tiles", trade: "tiling", packages: ["repair"], common: true, skills: ["tiling", "basic_tiling", "flooring"],
    types: ["repair", "replace"], basis: "area", perDay: 6, design: "tile", defaults: { length: 2, width: 2, points: 1 },
    materials: [{ price: "p04", per: 1.1 }, { price: "p01", per: 0.15 }] },
  { id: "floor_tiles", trade: "tiling", packages: ["renovation", "finishing"], common: true, skills: ["tiling", "flooring"],
    types: ["install", "replace", "demolish"], basis: "area", perDay: 6, design: "tile", defaults: { length: 3, width: 3, points: 1 },
    materials: [{ price: "p04", per: 1.1 }, { price: "p01", per: 0.2 }] },
  { id: "bathroom_tiles", trade: "tiling", packages: ["renovation", "finishing"], common: true, skills: ["tiling", "bathroom"],
    types: ["install", "replace"], basis: "wall", perDay: 5, design: "tile", defaults: { length: 6, width: 2, points: 1 },
    materials: [{ price: "p04", per: 1.1 }, { price: "p01", per: 0.2 }] },
  { id: "tile_grout", trade: "tiling", packages: ["repair", "finishing"], common: false, skills: ["tiling", "basic_tiling"],
    types: ["repair"], basis: "area", perDay: 15, design: null, defaults: { length: 2, width: 2, points: 1 },
    materials: [{ price: "p01", per: 0.05 }] },
  // Ceiling (Plafon)
  { id: "ceiling_damaged", trade: "ceiling", packages: ["repair"], common: true, skills: ["ceilings", "gypsum"],
    types: ["repair", "replace"], basis: "area", perDay: 10, design: "ceiling", extras: ["cornice"], defaults: { length: 3, width: 3, points: 1 },
    materials: [{ item: "gypsum_board" }, { price: "p07", per: 0.15 }] },
  { id: "ceiling_new", trade: "ceiling", packages: ["renovation", "finishing"], common: true, skills: ["ceilings", "gypsum"],
    types: ["install", "replace", "demolish"], basis: "area", perDay: 8, design: "ceiling", extras: ["cornice"], defaults: { length: 4, width: 3, points: 1 },
    materials: [{ item: "gypsum_board" }, { price: "p07", per: 0.3 }] },
  { id: "ceiling_paint", trade: "ceiling", packages: ["finishing", "repair"], common: false, skills: ["ceilings", "painting"],
    types: ["install", "repair"], basis: "area", perDay: 30, design: "paint", defaults: { length: 4, width: 3, points: 1 },
    materials: [{ price: "p05", per: 0.03 }] },
  { id: "gypsum_partition", trade: "ceiling", packages: ["renovation"], common: false, skills: ["partitions", "gypsum"],
    types: ["install", "demolish"], basis: "wall", perDay: 6, design: null, defaults: { length: 3, width: 3, points: 1 },
    materials: [{ item: "gypsum_board" }, { price: "p07", per: 0.4 }] },
  // Handyman (Serabutan)
  { id: "small_repairs", trade: "handyman", packages: ["repair"], common: true, skills: ["minor_repairs"],
    types: ["repair", "install"], basis: "points", perDay: 6, design: null, defaults: { length: 1, width: 1, points: 3 },
    materials: [] },
  { id: "debris_hauling", trade: "handyman", packages: ["renovation", "finishing", "repair"], common: true, skills: ["material_hauling", "minor_repairs"],
    types: ["demolish"], basis: "points", perDay: 4, design: null, defaults: { length: 1, width: 1, points: 2 },
    materials: [] },
  { id: "furniture_assembly", trade: "handyman", packages: ["finishing"], common: false, skills: ["minor_repairs"],
    types: ["install"], basis: "points", perDay: 3, design: null, defaults: { length: 1, width: 1, points: 2 },
    materials: [] },
];

// Problems that are NOT Phase 1 jobs. They are shown only as redirects and can
// never become a draft or a post. target: gp.redirect.target.<target>.
// show: listed under "Not here?" on the job screen and found by job search.
// power_out is NOT a redirect (Keputusan Final v1.1 EL-01, §3.15): it is the
// in-app Tier 2 emergency job (href: its own screen, CERTIFIED_JOBS below);
// it is listed here only so the job screen and job search show it.
export const REDIRECTS = [
  { id: "leaking_roof", target: "phase2_roofing", icon: "droplets", show: true },
  { id: "clogged_drain", target: "phase2_plumbing", icon: "bath", show: true },
  { id: "power_out", target: "tier2_in_app", icon: "zap", show: true, href: "#/power-out" },
  { id: "new_build", target: "sbu_partners", icon: "house", show: false },
  { id: "large_reno", target: "sbu_partners", icon: "brick-wall", show: false },
];

// Tier 2 "Listrik Bersertifikat" jobs inside the app (EL-01): outside the
// Shopping List mapping gate (DB-01 exception). respondHours: EL-07 (2 hours
// to respond, not to arrive; provisional). points: EL-08 Bandung labour-only
// per-point medians with their ranges (provisional - field verification).
export const CERTIFIED_JOBS = [
  { id: "power_out", tier: 2, trade: "electrical", emergency: true, respondHours: 2,
    points: [
      { id: "light", price: 65000, range: [50000, 80000] },
      { id: "socket", price: 70000, range: [55000, 85000] },
      { id: "switch", price: 62500, range: [50000, 75000] },
      { id: "mcb_box", price: 125000, range: [100000, 150000] },
      { id: "fuse", price: 75000 },
    ] },
];

// v1 problem ids (old links) that were out of scope -> redirect id.
export const LEGACY_REDIRECTS = { leaking_roof: "leaking_roof", clogged_drain: "clogged_drain", electrical_problem: "power_out" };

// Current condition, specific to the trade (A6.5). Every trade also offers
// "new_area" (nothing there yet) and "unknown".
export const CONDITIONS = {
  masonry: ["dull", "cracks_small", "cracks_large"],
  carpentry: ["stuck", "loose", "rotten"],
  painting: ["faded", "peeling", "damp_mould"],
  tiling: ["few_broken", "hollow", "many_broken"],
  ceiling: ["stained", "sagging", "holes"],
  handyman: ["small", "several", "heavy"],
};
export const CONDITION_EXTRA = ["new_area", "unknown"];

// Design options per kind (A6.7); "unknown" = the tukang brings examples.
export const DESIGNS = {
  paint: ["white", "warm", "cool", "accent", "unknown"],
  tile: ["plain_40", "plain_60", "wood_look", "unknown"],
  ceiling: ["flat", "drop", "pvc", "unknown"],
  door: ["panel", "flush", "glass", "unknown"],
};

// Extra design-step answers (gp.extra.<key>.<value>).
// cornice: a ceiling list along the walls (AHSP 3.5.2.6); surface: wood or metal.
export const EXTRAS = {
  cornice: ["yes", "no"],
  surface: ["wood", "metal"],
};

export const ROOMS = ["living", "bedroom", "kitchen", "bathroom", "terrace", "yard", "other"];
export const FLOORS = [1, 2, 3];
export const MATERIAL_TIERS = ["economy", "standard", "premium", "unknown"];
export const PAY_SYSTEMS = ["daily", "borongan"];
export const TEAM_SIZES = [1, 2, 3];
export const WINDOWS = ["w08", "w10", "w13", "flex"];
export const ACCESS = ["car", "motorbike", "walk", "unknown"];
export const LOCATIONS = ["home", "other"];
export const MEALS = ["owner", "self", "unknown"];

export const jobById = (id) => JOBS.find((j) => j.id === id) || null;
export const redirectById = (id) => REDIRECTS.find((r) => r.id === id) || null;
export const packageById = (id) => PACKAGES.find((p) => p.id === id) || null;
export const jobsFor = (trade, pkg) => JOBS.filter((j) => j.trade === trade && (!pkg || j.packages.includes(pkg)));
// Material key: the price id or the item name (one tier answer per key).
export const materialKey = (m) => m.price || m.item;

// Limits for size answers. quick: one-tap counts.
export const FIELD_LIMITS = {
  length: { min: 0.5, max: 30, step: 0.5 },
  width: { min: 0.5, max: 30, step: 0.5 },
  points: { min: 1, max: 20, step: 1, quick: [1, 2, 3, 5] },
};
// One-tap sizes [length, second side] in metres.
export const SIZE_PRESETS = {
  area: [[2, 2], [3, 3], [3, 4], [4, 5], [5, 6]],
  roomWalls: [[3, 3], [3, 4], [4, 4], [4, 5], [5, 6]],
  wall: [[2, 2.5], [3, 3], [4, 3], [6, 2], [8, 3]],
};
