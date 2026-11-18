// The 6 core trades for Phase 1. Ids are i18n keys (`trade.<id>`); the
// Indonesian names are Batu, Kayu, Cat, Keramik, Plafon and Serabutan.
// icon: Lucide icon name (components/lucide.js). skills: catalog ids (data/skills.js).
export const TRADES = [
  { id: "masonry", icon: "brick-wall", skills: ["building", "bricklaying", "plastering", "structure", "walls", "full_renovation"] },
  { id: "carpentry", icon: "hammer", skills: ["carpentry", "door_frames", "canopy"] },
  { id: "painting", icon: "paint-roller", skills: ["painting", "wall_putty", "waterproofing"] },
  { id: "tiling", icon: "grid-2x2", skills: ["tiling", "basic_tiling", "flooring", "tiling_helper"] },
  { id: "ceiling", icon: "panel-top", skills: ["ceilings", "gypsum", "partitions"] },
  { id: "handyman", icon: "wrench", skills: ["minor_repairs", "material_hauling", "cement_mixing"] },
];

export const tradeById = (id) => TRADES.find((t) => t.id === id) || null;
