// Job -> AHSP item plan (spec .kiro/specs/ahsp-estimate/, A1-A3, B1-B4).
// Pure. Item codes refer to data/ahsp-se47-2026.json; no coefficient lives here.
import { AHSP_GEOMETRY } from "../config.js";
import { normalizeSize, quantity } from "../estimate.js";

export const AHSP_SOURCE = "SE 47/SE/Dk/2026 Lampiran VI";

// AHSP material (name + unit) -> example price id in data/prices.js.
// Every other material has no example price ("not in the example price list").
export const MATERIAL_PRICES = {
  "Semen Portland|kg": "p01",
  "Pasir Pasang|m3": "p02",
  "Bata Merah|buah": "p03",
  "Cat Tembok Interior|kg": "p05",
};

const OLD_PAINT = ["faded", "peeling", "damp_mould"];
const OUTSIDE = ["terrace", "yard"];
const FIXED = {
  brick_wall: ["3.6.1.8"],
  fence_wall: ["3.6.1.8"],
  wall_plaster: ["3.7.4", "3.7.8"],
  wall_crack: ["3.7.4", "3.7.8"],
  bathroom_tiles: ["3.10.1.4"],
};
const r6 = (n) => Math.round(n * 1e6) / 1e6;

// Jobs that can get an AHSP plan (some only for certain answers).
export const MAPPED_JOBS = [...Object.keys(FIXED), "paint_interior", "paint_exterior", "ceiling_paint",
  "paint_wood_metal", "floor_tiles", "broken_tiles", "ceiling_new", "ceiling_damaged", "door_install"];

const wallCodes = (cond, newCode, oldCode, wash) => {
  if (cond === "new_area") return [newCode];
  return wash && OLD_PAINT.includes(cond) ? [oldCode, "3.8.2"] : [oldCode];
};

// answers: { size, condition, room, design, cornice, surface }.
// Returns { parts: [{ code, volume, basis }], assumption } or null (demo estimate).
export const ahspPlan = (job, answers = {}) => {
  if (!job) return null;
  const a = answers && typeof answers === "object" ? answers : {};
  const size = normalizeSize(job, a.size);
  const s = size.unknown ? normalizeSize(job, {}) : size;
  const main = quantity(job, size);
  const g = AHSP_GEOMETRY;
  const leaf = r6(g.doorWidth * g.doorHeight);
  const each = (codes) => codes.map((code) => ({ code, volume: main, basis: job.basis }));
  let parts = null;
  let assumption = null;
  switch (job.id) {
    case "paint_interior": parts = each(wallCodes(a.condition, "3.8.10.1", "3.8.11.1", true)); break;
    case "paint_exterior": parts = each(wallCodes(a.condition, "3.8.10.2", "3.8.11.2", false)); break;
    case "ceiling_paint": parts = each([OUTSIDE.includes(a.room) ? "3.8.20.2" : "3.8.20.1"]); break;
    case "floor_tiles":
    case "broken_tiles": parts = each([a.design === "plain_40" ? "3.9.8.6" : "3.9.8.4"]); break;
    case "ceiling_new":
    case "ceiling_damaged":
      parts = each(["3.5.2.2.1"]);
      if (a.cornice === "yes") parts.push({ code: "3.5.2.6", volume: r6(2 * (s.length + s.width)), basis: "perimeter" });
      break;
    case "door_install":
      parts = [
        { code: "3.11.1.11", volume: r6(main * leaf), basis: "door_leaf" },
        { code: "3.11.3.4", volume: r6(main * (2 * g.doorHeight + g.doorWidth)), basis: "door_frame" },
      ];
      assumption = "door";
      break;
    case "paint_wood_metal":
      if (a.surface !== "wood") return null; // metal (or not answered): demo estimate
      parts = [{ code: "3.8.4", volume: r6(main * leaf * g.woodItemSides), basis: "wood_item" }];
      assumption = "wood";
      break;
    default:
      if (FIXED[job.id]) parts = each(FIXED[job.id]);
  }
  return parts ? { parts, assumption } : null;
};
