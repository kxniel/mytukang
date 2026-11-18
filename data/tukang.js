// Demo seed data. Fictional people. Rates are demo values in rupiah per day.
// role: "foreman" > "head_builder" > "builder" > "helper" (Mandor > Kepala Tukang > Tukang > Kenek/Laden)
// badge: null | "beginner_verified"
// verification.path: "skk" (formal skill certificate) | "experience" (experience path)
// bpjsBpu: "active" | "inactive" | "unset" (self-declared in the demo)
// skills and role are i18n keys (see lib/i18n/*.js); team lists regular helper ids.

export const TUKANG = [
  {
    id: "t01", name: "Pak Sugeng Raharjo", role: "foreman",
    skills: ["full_renovation", "structure", "supervision"],
    dailyRate: 450000, city: "Bekasi", rating: 4.9, reviewCount: 87,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{"title": "Two-storey house renovation", "date": "2026-03-10", "note": "Type 60, 6 weeks"}],
  },
  {
    id: "t02", name: "Pak Hendra Wijaya", role: "head_builder",
    skills: ["building", "bricklaying", "plastering"],
    dailyRate: 350000, city: "Depok", rating: 4.8, reviewCount: 64,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{"title": "Fence and carport", "date": "2026-05-02", "note": "Red brick, 12 m"}],
  },
  {
    id: "t03", name: "Pak Joko Santoso", role: "builder",
    skills: ["tiling", "flooring", "walls"],
    dailyRate: 300000, city: "East Jakarta", rating: 4.8, reviewCount: 52,
    team: ["t04"], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{"title": "Tiling for 2 bathrooms", "date": "2026-06-18", "note": "With Eko, 3 days"}],
  },
  {
    id: "t04", name: "Eko Prasetyo", role: "helper",
    skills: ["tiling_helper", "material_hauling", "cement_mixing"],
    dailyRate: 180000, city: "East Jakarta", rating: 4.7, reviewCount: 31,
    team: [], teamWith: "t03", badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{"title": "Regular helper for Pak Joko", "date": "2026-06-18", "note": "Steady since 2025"}],
  },
  {
    id: "t05", name: "Pak Agus Setiawan", role: "builder",
    skills: ["electrical", "installation", "lighting"],
    dailyRate: 320000, city: "Tangerang", rating: 4.6, reviewCount: 40,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{"title": "Wiring for a new house", "date": "2026-04-22", "note": "Type 45"}],
  },
  {
    id: "t06", name: "Pak Dedi Kurniawan", role: "builder",
    skills: ["water_pipes", "sanitation", "bathroom"],
    dailyRate: 300000, city: "Bogor", rating: 4.7, reviewCount: 45,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{"title": "Leaking pipe repair", "date": "2026-07-05", "note": "1 day"}],
  },
  {
    id: "t07", name: "Pak Slamet Riyadi", role: "builder",
    skills: ["painting", "wall_putty", "waterproofing"],
    dailyRate: 270000, city: "Bekasi", rating: 4.5, reviewCount: 38,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{"title": "Painting a type 36 house", "date": "2026-08-12", "note": "2 days"}],
  },
  {
    id: "t08", name: "Pak Yanto Hidayat", role: "head_builder",
    skills: ["carpentry", "door_frames", "canopy"],
    dailyRate: 340000, city: "Depok", rating: 4.7, reviewCount: 29,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{"title": "Door frames and doors", "date": "2026-02-27", "note": "5 units"}],
  },
  {
    id: "t09", name: "Pak Bambang Susilo", role: "builder",
    skills: ["roofing", "roof_tiles", "light_steel_truss"],
    dailyRate: 330000, city: "South Tangerang", rating: 4.6, reviewCount: 33,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{"title": "Light steel roof replacement", "date": "2026-09-09", "note": "Type 70"}],
  },
  {
    id: "t10", name: "Pak Rudi Hartono", role: "builder",
    skills: ["welding", "iron_fences", "window_grilles"],
    dailyRate: 310000, city: "West Jakarta", rating: 4.4, reviewCount: 22,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{"title": "Minimalist iron fence", "date": "2026-10-01", "note": "8 m"}],
  },
  {
    id: "t11", name: "Pak Mulyono", role: "builder",
    skills: ["ceilings", "gypsum", "partitions"],
    dailyRate: 290000, city: "South Jakarta", rating: 4.5, reviewCount: 26,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{"title": "Gypsum ceiling for a living room", "date": "2026-07-30", "note": "20 m2"}],
  },
  {
    id: "t12", name: "Fajar Nugroho", role: "builder",
    skills: ["painting", "basic_tiling", "minor_repairs"],
    dailyRate: 220000, city: "Bekasi", rating: null, reviewCount: 0,
    team: [], badge: "beginner_verified",
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [],
  },
];

export const byId = (id) => TUKANG.find((t) => t.id === id) || null;
