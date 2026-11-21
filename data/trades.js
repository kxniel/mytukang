// The 6 core trades for Phase 1. Ids are i18n keys (`trade.<id>`); the
// Indonesian names are Batu, Kayu, Cat, Keramik, Plafon and Serabutan.
// icon: Lucide icon name (components/lucide.js). skills: catalog ids (data/skills.js).
// file: final trade icon in assets/icons/ (light ./, dark/, halloween/), used by the posting trade cards.
// No photos: Direction C removed the stock photos (brief §5.6); faces are initials.
export const TRADES = [
  { id: "masonry", file: "batu", icon: "brick-wall", skills: ["building", "bricklaying", "plastering", "structure", "walls", "full_renovation"] },
  { id: "carpentry", file: "kayu", icon: "hammer", skills: ["carpentry", "door_frames", "canopy"] },
  { id: "painting", file: "cat", icon: "paint-roller", skills: ["painting", "wall_putty", "waterproofing"] },
  { id: "tiling", file: "keramik", icon: "grid-2x2", skills: ["tiling", "basic_tiling", "flooring", "tiling_helper"] },
  { id: "ceiling", file: "plafon", icon: "panel-top", skills: ["ceilings", "gypsum", "partitions"] },
  { id: "handyman", file: "serabutan", icon: "wrench", skills: ["minor_repairs", "material_hauling", "cement_mixing"] },
];

export const tradeById = (id) => TRADES.find((t) => t.id === id) || null;

// Trade -> pin position in the 358 x 360 drawing (mockup PINS), in the order
// of the plain list (the brief's tab-order rule; the mockup array differs).
export const HOUSE_PINS = [
  ["ceiling", 137, 136],
  ["carpentry", 118, 252],
  ["handyman", 196, 206],
  ["painting", 48, 244],
  ["masonry", 222, 262],
  ["tiling", 122, 308], // mockup x 131: 9px left so "Keramik" clears the "Batu" pin corner
];

