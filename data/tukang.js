// Demo seed data. Fictional people. Rates are demo values in rupiah per day.
// role: "foreman" > "head_builder" > "builder" > "helper"
// badge: null | "beginner_verified"
// verification.path: "skk" (formal skill certificate) | "experience" (experience path)
// bpjsBpu: "active" | "inactive" | "unset" (self-declared in the demo)
// role, skills, badge, city and portfolio ids are i18n keys (see lib/i18n/*.js);
// team lists regular helper ids. Portfolio text: portfolio.title.<id> / portfolio.note.<id>.

export const TUKANG = [
  {
    id: "t01", name: "Sugeng Raharjo", role: "foreman",
    skills: ["full_renovation", "structure", "supervision"],
    dailyRate: 450000, city: "bekasi", rating: 4.9, reviewCount: 87,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t01-1", date: "2026-03-10" }],
  },
  {
    id: "t02", name: "Hendra Wijaya", role: "head_builder",
    skills: ["building", "bricklaying", "plastering"],
    dailyRate: 350000, city: "depok", rating: 4.8, reviewCount: 64,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t02-1", date: "2026-05-02" }],
  },
  {
    id: "t03", name: "Joko Santoso", role: "builder",
    skills: ["tiling", "flooring", "walls"],
    dailyRate: 300000, city: "east_jakarta", rating: 4.8, reviewCount: 52,
    team: ["t04"], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t03-1", date: "2026-06-18" }],
  },
  {
    id: "t04", name: "Eko Prasetyo", role: "helper",
    skills: ["tiling_helper", "material_hauling", "cement_mixing"],
    dailyRate: 180000, city: "east_jakarta", rating: 4.7, reviewCount: 31,
    team: [], teamWith: "t03", badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t04-1", date: "2026-06-18" }],
  },
  {
    id: "t05", name: "Agus Setiawan", role: "builder",
    skills: ["electrical", "installation", "lighting"],
    dailyRate: 320000, city: "tangerang", rating: 4.6, reviewCount: 40,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{ id: "t05-1", date: "2026-04-22" }],
  },
  {
    id: "t06", name: "Dedi Kurniawan", role: "builder",
    skills: ["water_pipes", "sanitation", "bathroom"],
    dailyRate: 300000, city: "bogor", rating: 4.7, reviewCount: 45,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t06-1", date: "2026-07-05" }],
  },
  {
    id: "t07", name: "Slamet Riyadi", role: "builder",
    skills: ["painting", "wall_putty", "waterproofing"],
    dailyRate: 270000, city: "bekasi", rating: 4.5, reviewCount: 38,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t07-1", date: "2026-08-12" }],
  },
  {
    id: "t08", name: "Yanto Hidayat", role: "head_builder",
    skills: ["carpentry", "door_frames", "canopy"],
    dailyRate: 340000, city: "depok", rating: 4.7, reviewCount: 29,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t08-1", date: "2026-02-27" }],
  },
  {
    id: "t09", name: "Bambang Susilo", role: "builder",
    skills: ["roofing", "roof_tiles", "light_steel_truss"],
    dailyRate: 330000, city: "south_tangerang", rating: 4.6, reviewCount: 33,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t09-1", date: "2026-09-09" }],
  },
  {
    id: "t10", name: "Rudi Hartono", role: "builder",
    skills: ["welding", "iron_fences", "window_grilles"],
    dailyRate: 310000, city: "west_jakarta", rating: 4.4, reviewCount: 22,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{ id: "t10-1", date: "2026-10-01" }],
  },
  {
    id: "t11", name: "Mulyono", role: "builder",
    skills: ["ceilings", "gypsum", "partitions"],
    dailyRate: 290000, city: "south_jakarta", rating: 4.5, reviewCount: 26,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t11-1", date: "2026-07-30" }],
  },
  {
    id: "t12", name: "Fajar Nugroho", role: "builder",
    skills: ["painting", "basic_tiling", "minor_repairs"],
    dailyRate: 220000, city: "bekasi", rating: null, reviewCount: 0,
    team: [], badge: "beginner_verified",
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [],
  },
];

export const byId = (id) => TUKANG.find((t) => t.id === id) || null;
