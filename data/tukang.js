// Demo seed data. Fictional people and fake phone numbers. Rates are the
// tukang's own demo prices in rupiah (dailyRate per day, overtimeRate per hour).
// role: one of ROLE_LADDER (high to low)
// badge: null | "beginner_verified" (derived display: see lib/profile.js isBeginner)
// verification.path: "skk" (formal skill certificate) | "experience" (references + past work).
//   SKK is optional: both paths verify a tukang.
// bpjsBpu: BPJS Ketenagakerjaan BPU (JKK+JKM) "active" | "inactive" | "unset" (self-declared)
// role, skills (see data/skills.js), badge, city and areas are i18n keys (see lib/i18n/*.js).
// areas: work area (city keys); hours: usual working hours.
// team: regular kenek team, { tukangId } when registered on the platform,
//   { name, registered: false } when not; a registered helper points back with teamWith.
// portfolio: offline past work { id, date, photos } (photos = count saved on device);
//   text: portfolio.title.<id> / portfolio.note.<id>.
// references: confirmed offline references { name, phone, portfolioId, confirmed }.
// jobs: completed platform jobs { date, rating } (used for the beginner rule).
// seedStatus (optional): demo availability of OTHER tukang (lib/availability.js):
//   "working" = a demo job is in progress; "off" = this tukang chose a day off.

export const ROLE_LADDER = ["foreman", "head_builder", "builder", "semi_skilled", "helper"];

const H8 = { start: "08:00", end: "16:00" };

export const TUKANG = [
  {
    id: "t01", name: "Sugeng Raharjo", role: "foreman", seedStatus: "working",
    skills: ["full_renovation", "structure", "supervision"],
    dailyRate: 450000, overtimeRate: 70000, hours: H8,
    city: "bekasi", areas: ["bekasi", "east_jakarta"], rating: 4.9, reviewCount: 87,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t01-1", date: "2026-03-10", photos: 4 }],
    references: [{ name: "Ratna Dewi", phone: "0812-0000-1101", portfolioId: "t01-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t02", name: "Hendra Wijaya", role: "head_builder",
    skills: ["building", "bricklaying", "plastering"],
    dailyRate: 350000, overtimeRate: 55000, hours: H8,
    city: "depok", areas: ["depok", "south_jakarta"], rating: 4.8, reviewCount: 64,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t02-1", date: "2026-05-02", photos: 3 }],
    references: [{ name: "Arif Hidayat", phone: "0812-0000-1201", portfolioId: "t02-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t03", name: "Joko Santoso", role: "builder",
    skills: ["tiling", "flooring", "walls", "waterproofing"],
    dailyRate: 300000, overtimeRate: 45000, hours: { start: "08:00", end: "17:00" },
    city: "east_jakarta", areas: ["east_jakarta", "bekasi"], rating: 4.8, reviewCount: 52,
    team: [{ tukangId: "t04" }, { name: "Wawan Saputra", registered: false }], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [
      { id: "t03-1", date: "2026-06-18", photos: 3 },
      { id: "t03-2", date: "2025-11-04", photos: 2 },
    ],
    references: [
      { name: "Sari Lestari", phone: "0812-0000-1301", portfolioId: "t03-1", confirmed: true },
      { name: "Teguh Wibowo", phone: "0812-0000-1302", portfolioId: "t03-2", confirmed: true },
    ],
    jobs: [],
  },
  {
    id: "t04", name: "Eko Prasetyo", role: "helper",
    skills: ["tiling_helper", "material_hauling", "cement_mixing"],
    dailyRate: 180000, overtimeRate: 25000, hours: { start: "08:00", end: "17:00" },
    city: "east_jakarta", areas: ["east_jakarta"], rating: 4.7, reviewCount: 31,
    team: [], teamWith: "t03", badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t04-1", date: "2026-06-18", photos: 1 }],
    references: [{ name: "Sari Lestari", phone: "0812-0000-1301", portfolioId: "t04-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t05", name: "Agus Setiawan", role: "builder",
    skills: ["electrical", "installation", "lighting"],
    dailyRate: 320000, overtimeRate: 50000, hours: H8,
    city: "tangerang", areas: ["tangerang", "south_tangerang"], rating: 4.6, reviewCount: 40,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{ id: "t05-1", date: "2026-04-22", photos: 2 }],
    references: [{ name: "Yusuf Halim", phone: "0812-0000-1501", portfolioId: "t05-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t06", name: "Dedi Kurniawan", role: "builder",
    skills: ["water_pipes", "sanitation", "bathroom"],
    dailyRate: 300000, overtimeRate: 45000, hours: H8,
    city: "bogor", areas: ["bogor", "depok"], rating: 4.7, reviewCount: 45,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t06-1", date: "2026-07-05", photos: 2 }],
    references: [{ name: "Nina Marlina", phone: "0812-0000-1601", portfolioId: "t06-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t07", name: "Slamet Riyadi", role: "builder",
    skills: ["painting", "wall_putty", "waterproofing"],
    dailyRate: 270000, overtimeRate: 40000, hours: H8,
    city: "bekasi", areas: ["bekasi"], rating: 4.5, reviewCount: 38,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t07-1", date: "2026-08-12", photos: 2 }],
    references: [{ name: "Hadi Susanto", phone: "0812-0000-1701", portfolioId: "t07-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t08", name: "Yanto Hidayat", role: "head_builder",
    skills: ["carpentry", "door_frames", "canopy"],
    dailyRate: 340000, overtimeRate: 50000, hours: H8,
    city: "depok", areas: ["depok", "bogor"], rating: 4.7, reviewCount: 29,
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t08-1", date: "2026-02-27", photos: 3 }],
    references: [{ name: "Wulan Sari", phone: "0812-0000-1801", portfolioId: "t08-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t09", name: "Bambang Susilo", role: "builder", seedStatus: "off",
    skills: ["roofing", "roof_tiles", "light_steel_truss"],
    dailyRate: 330000, overtimeRate: 50000, hours: H8,
    city: "south_tangerang", areas: ["south_tangerang", "tangerang"], rating: 4.6, reviewCount: 33,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t09-1", date: "2026-09-09", photos: 3 }],
    references: [{ name: "Rahmat Fauzi", phone: "0812-0000-1901", portfolioId: "t09-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t10", name: "Rudi Hartono", role: "builder",
    skills: ["welding", "iron_fences", "window_grilles"],
    dailyRate: 310000, overtimeRate: 45000, hours: H8,
    city: "west_jakarta", areas: ["west_jakarta"], rating: 4.4, reviewCount: 22,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{ id: "t10-1", date: "2026-10-01", photos: 2 }],
    references: [{ name: "Dian Puspita", phone: "0812-0000-2001", portfolioId: "t10-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t11", name: "Mulyono", role: "builder",
    skills: ["ceilings", "gypsum", "partitions"],
    dailyRate: 290000, overtimeRate: 40000, hours: H8,
    city: "south_jakarta", areas: ["south_jakarta", "depok"], rating: 4.5, reviewCount: 26,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t11-1", date: "2026-07-30", photos: 2 }],
    references: [{ name: "Andi Saputro", phone: "0812-0000-2101", portfolioId: "t11-1", confirmed: true }],
    jobs: [],
  },
  {
    // New on the platform: verified through the experienced path (no SKK),
    // one confirmed offline reference, no platform jobs yet.
    id: "t12", name: "Fajar Nugroho", role: "builder",
    skills: ["painting", "basic_tiling", "minor_repairs"],
    dailyRate: 220000, overtimeRate: 30000, hours: H8,
    city: "bekasi", areas: ["bekasi"], rating: null, reviewCount: 0,
    team: [], badge: "beginner_verified",
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t12-1", date: "2026-09-20", photos: 2 }],
    references: [{ name: "Yuli Handayani", phone: "0812-0000-2201", portfolioId: "t12-1", confirmed: true }],
    jobs: [],
  },
];

export const byId = (id) => TUKANG.find((t) => t.id === id) || null;
