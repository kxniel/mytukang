// Everyday problems a homeowner can pick (guided posting). Ids are i18n keys:
// post.problem.<id>, post.problemHint.<id>, post.sizeLabel.<id>,
// post.pointsLabel.<id>, post.qty.<id>.
// Demo proposals, not engineering figures (the AHSP-based estimate is a later
// session). Every figure here is shown with the `sim` label.
//
// icon:      Lucide icon name (components/lucide.js)
// skills:    catalog ids (data/skills.js), used to match tukang
// fields:    which answers to ask, in order: rooms | size | floors | points
// second:    second side of `size`: "width" or "height" (a wall is length x height)
// basis:     how the work quantity is computed (lib/estimate.js quantity())
//            area = length x width, roomWalls = rooms x wall area,
//            roomArea = rooms x length x width, points = number of points
// perDay:    work units one tukang finishes in a day (m2 or points)
// defaults:  starting answers
// materials: price list items (data/prices.js) with units needed per work unit
// partial:   true when some materials are not in the price list
export const PROBLEMS = [
  {
    id: "leaking_roof", icon: "droplets",
    skills: ["roofing", "roof_tiles", "light_steel_truss", "waterproofing"],
    fields: ["size", "floors"], second: "width", basis: "area", perDay: 10,
    defaults: { length: 4, width: 3, floors: 1 },
    materials: [{ price: "p07", per: 0.12 }, { price: "p01", per: 0.04 }], partial: true,
  },
  {
    id: "wall_painting", icon: "paint-roller",
    skills: ["painting", "wall_putty"],
    fields: ["rooms", "size", "floors"], second: "width", basis: "roomWalls", perDay: 35,
    defaults: { rooms: 2, length: 4, width: 3, floors: 1 },
    materials: [{ price: "p05", per: 0.034 }], partial: false,
  },
  {
    id: "clogged_drain", icon: "bath",
    skills: ["water_pipes", "sanitation", "bathroom"],
    fields: ["points", "floors"], basis: "points", perDay: 3,
    defaults: { points: 2, floors: 1 },
    materials: [{ price: "p06", per: 0.5 }], partial: false,
  },
  {
    id: "broken_door", icon: "door-open",
    skills: ["carpentry", "door_frames"],
    fields: ["points"], basis: "points", perDay: 2,
    defaults: { points: 1 },
    materials: [{ price: "p01", per: 0.5 }], partial: true,
  },
  {
    id: "cracked_wall", icon: "brick-wall",
    skills: ["plastering", "walls", "bricklaying", "building"],
    fields: ["size", "floors"], second: "height", basis: "area", perDay: 6,
    defaults: { length: 3, width: 2.5, floors: 1 },
    materials: [{ price: "p01", per: 0.15 }], partial: false,
  },
  {
    id: "broken_tiles", icon: "grid-2x2",
    skills: ["tiling", "basic_tiling", "flooring"],
    fields: ["rooms", "size"], second: "width", basis: "roomArea", perDay: 6,
    defaults: { rooms: 1, length: 3, width: 3 },
    materials: [{ price: "p04", per: 0.4 }, { price: "p01", per: 0.05 }], partial: false,
  },
  {
    id: "ceiling_damaged", icon: "panel-top",
    skills: ["ceilings", "gypsum"],
    fields: ["rooms", "size"], second: "width", basis: "roomArea", perDay: 10,
    defaults: { rooms: 1, length: 4, width: 3 },
    materials: [{ price: "p07", per: 0.15 }], partial: true,
  },
  {
    id: "electrical_problem", icon: "zap",
    skills: ["electrical", "lighting", "installation"],
    fields: ["points", "floors"], basis: "points", perDay: 4,
    defaults: { points: 3, floors: 1 },
    materials: [{ price: "p08", per: 0.1 }], partial: false,
  },
];

export const problemById = (id) => PROBLEMS.find((p) => p.id === id) || null;

// Limits for every answer. quick: one-tap values next to a stepper.
export const FIELD_LIMITS = {
  rooms: { min: 1, max: 10, step: 1, quick: [1, 2, 3, 4] },
  length: { min: 0.5, max: 30, step: 0.5 },
  width: { min: 0.5, max: 30, step: 0.5 },
  floors: { min: 1, max: 3, step: 1, quick: [1, 2, 3] },
  points: { min: 1, max: 20, step: 1, quick: [1, 2, 3, 5] },
};

// One-tap sizes [length, second side] in metres.
export const SIZE_PRESETS = [[2, 2], [3, 3], [3, 4], [4, 5], [5, 6], [6, 8]];
