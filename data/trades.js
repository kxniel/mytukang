// The 6 core trades for Phase 1. Ids are i18n keys (`trade.<id>`); the
// Indonesian names are Batu, Kayu, Cat, Keramik, Plafon and Serabutan.
// icon: Lucide icon name (components/lucide.js). skills: catalog ids (data/skills.js).
// file: final trade icon in assets/icons/ (light ./, dark/, halloween/), used by the posting trade cards.
export const TRADES = [
  { id: "masonry", file: "batu", icon: "brick-wall", skills: ["building", "bricklaying", "plastering", "structure", "walls", "full_renovation"] },
  { id: "carpentry", file: "kayu", icon: "hammer", skills: ["carpentry", "door_frames", "canopy"] },
  { id: "painting", file: "cat", icon: "paint-roller", skills: ["painting", "wall_putty", "waterproofing"] },
  { id: "tiling", file: "keramik", icon: "grid-2x2", skills: ["tiling", "basic_tiling", "flooring", "tiling_helper"] },
  { id: "ceiling", file: "plafon", icon: "panel-top", skills: ["ceilings", "gypsum", "partitions"] },
  { id: "handyman", file: "serabutan", icon: "wrench", skills: ["minor_repairs", "material_hauling", "cement_mixing"] },
];

export const tradeById = (id) => TRADES.find((t) => t.id === id) || null;
