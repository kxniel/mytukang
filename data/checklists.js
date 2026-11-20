// Result checklist per trade (spec completion-review B2): Scope part 8
// "Completion criteria". Ids are i18n keys (`cl.<id>`). The tukang ticks every
// item at the handover and the homeowner ticks the same list to confirm.
// Proposals (need approval): the item wording lives in lib/i18n/*.js.
export const COMMON = ["tasks_done", "site_clean", "no_damage"];

export const BY_TRADE = {
  painting: ["paint_even", "paint_edges", "paint_drips"],
  tiling: ["tile_level", "tile_grout", "tile_edges"],
  masonry: ["wall_plumb", "wall_smooth", "wall_cracks"],
  carpentry: ["wood_fit", "wood_hardware", "wood_finish"],
  ceiling: ["ceil_level", "ceil_joints", "ceil_fixed"],
  handyman: ["fix_works", "fix_tested"],
};

// Trade items first, then the common items.
export const checklistForTrade = (trade) => [...(BY_TRADE[trade] || BY_TRADE.handyman), ...COMMON];
