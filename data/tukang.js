// Demo seed data. Fictional people and fake phone numbers. Rates are the
// tukang's own demo prices in rupiah (dailyRate per day, overtimeRate per hour).
// Every dailyRate and rateMax is at most Rp280.000, 200% of the Rp140.000 seed
// cell median (Keputusan D-04, D-05, AD-06). rateUpdatedAt is the SAMPLE date of
// the rate (spec direction-c-implementation R14).
// role: one of ROLE_LADDER (high to low)
// badge: always null (no invented labels: the Final defines "Tukang Baru" (E-25) and "Job Perdana" (E-18))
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
// jobs: completed platform jobs { date, rating }.
// seedStatus (optional): demo availability of OTHER tukang (lib/availability.js):
//   "working" = a demo job is in progress; "off" = this tukang chose a day off.

export const ROLE_LADDER = ["foreman", "head_builder", "builder", "semi_skilled", "helper"];

const H8 = { start: "08:00", end: "16:00" };

export const TUKANG = [
  {
    id: "t01", name: "Sugeng Raharjo", role: "foreman", seedStatus: "working",
    skills: ["full_renovation", "structure", "supervision"],
    dailyRate: 280000, rateUpdatedAt: "2026-11-20", overtimeRate: 70000, hours: H8,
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
    dailyRate: 279000, rateUpdatedAt: "2026-11-20", overtimeRate: 55000, hours: H8,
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
    dailyRate: 274000, rateUpdatedAt: "2026-11-20", overtimeRate: 45000, hours: { start: "08:00", end: "17:00" },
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
    dailyRate: 180000, rateUpdatedAt: "2026-11-20", overtimeRate: 25000, hours: { start: "08:00", end: "17:00" },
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
    dailyRate: 276000, rateUpdatedAt: "2026-11-20", overtimeRate: 50000, hours: H8,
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
    dailyRate: 274000, rateUpdatedAt: "2026-11-20", overtimeRate: 45000, hours: H8,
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
    dailyRate: 270000, rateUpdatedAt: "2026-11-20", overtimeRate: 40000, hours: H8,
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
    dailyRate: 278000, rateUpdatedAt: "2026-11-20", overtimeRate: 50000, hours: H8,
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
    dailyRate: 277000, rateUpdatedAt: "2026-11-20", overtimeRate: 50000, hours: H8,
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
    dailyRate: 275000, rateUpdatedAt: "2026-11-20", overtimeRate: 45000, hours: H8,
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
    dailyRate: 273000, rateUpdatedAt: "2026-11-20", overtimeRate: 40000, hours: H8,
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
    dailyRate: 220000, rateUpdatedAt: "2026-11-20", overtimeRate: 30000, hours: H8,
    city: "bekasi", areas: ["bekasi"], rating: null, reviewCount: 0,
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t12-1", date: "2026-09-20", photos: 2 }],
    references: [{ name: "Yuli Handayani", phone: "0812-0000-2201", portfolioId: "t12-1", confirmed: true }],
    jobs: [],
  },

  // ---- Bandung cluster (plate D), spec .kiro/specs/find-tukang/ F1-F3 ----
  // Raw facts only; every ranking input is computed in lib/matching/.
  // base: domicile kecamatan (data/places.js), never a home address.
  // radiusKm: service radius. rateMax: top of the day-rate range (dailyRate = bottom).
  // track: platform history per work class { offered, accepted, completed } and
  //   replies { total, fast } (fast = answered within 15 minutes).
  // competences: risky-work competences { id: height | structure | electrical, validUntil }.
  // homecomingUntil: return date of a homecoming trip (Libur until then, bookable after).
  // calendar: days already booked outside the app's bookings { date, days } (demo).
  {
    id: "t13", name: "Budi Santoso", role: "builder",
    skills: ["painting", "wall_putty", "waterproofing"],
    dailyRate: 230000, rateUpdatedAt: "2026-11-20", rateMax: 260000, overtimeRate: 35000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung"], base: "babakan_ciparay", radiusKm: 8,
    rating: 4.9, reviewCount: 68,
    track: { light: { offered: 30, accepted: 27, completed: 27 }, medium: { offered: 45, accepted: 39, completed: 38 }, heavy: { offered: 12, accepted: 9, completed: 9 }, replies: { total: 90, fast: 81 } },
    competences: [{ id: "height", validUntil: "2028-06-30" }],
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t13-1", date: "2026-10-04", photos: 4 }],
    references: [{ name: "Neneng Rahayu", phone: "0812-0000-2301", portfolioId: "t13-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t14", name: "Agus Wijaya", role: "builder",
    skills: ["carpentry", "door_frames"],
    dailyRate: 260000, rateUpdatedAt: "2026-11-20", rateMax: 280000, overtimeRate: 40000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung"], base: "bojongloa_kaler", radiusKm: 10,
    rating: 4.7, reviewCount: 19,
    track: { light: { offered: 10, accepted: 8, completed: 8 }, medium: { offered: 12, accepted: 10, completed: 9 }, heavy: { offered: 4, accepted: 3, completed: 3 }, replies: { total: 30, fast: 21 } },
    competences: [],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t14-1", date: "2026-08-21", photos: 3 }],
    references: [{ name: "Euis Sumarni", phone: "0812-0000-2401", portfolioId: "t14-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t15", name: "Asep Rudiana", role: "builder",
    skills: ["bricklaying", "plastering", "walls"],
    dailyRate: 260000, rateUpdatedAt: "2026-11-20", rateMax: 280000, overtimeRate: 35000, hours: H8,
    city: "kab_bandung", areas: ["kab_bandung", "kota_bandung"], base: "margahayu", radiusKm: 10,
    rating: 3.5, reviewCount: 4,
    track: { light: { offered: 4, accepted: 3, completed: 3 }, medium: { offered: 2, accepted: 1, completed: 1 }, replies: { total: 6, fast: 3 } },
    competences: [],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t15-1", date: "2026-09-12", photos: 2 }],
    references: [{ name: "Ujang Sutisna", phone: "0812-0000-2501", portfolioId: "t15-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t16", name: "Dadang Sunarya", role: "builder",
    skills: ["painting", "wall_putty"],
    dailyRate: 210000, rateUpdatedAt: "2026-11-20", rateMax: 240000, overtimeRate: 30000, hours: H8,
    city: "kab_bandung", areas: ["kab_bandung", "kota_bandung"], base: "margahayu", radiusKm: 12,
    rating: 4.6, reviewCount: 41,
    track: { light: { offered: 25, accepted: 20, completed: 20 }, medium: { offered: 30, accepted: 22, completed: 21 }, heavy: { offered: 5, accepted: 3, completed: 2 }, replies: { total: 55, fast: 30 } },
    competences: [],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t16-1", date: "2026-07-18", photos: 3 }],
    references: [{ name: "Iis Suryani", phone: "0812-0000-2601", portfolioId: "t16-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t17", name: "Ujang Permana", role: "builder",
    skills: ["painting", "waterproofing", "minor_repairs"],
    dailyRate: 250000, rateUpdatedAt: "2026-11-20", rateMax: 280000, overtimeRate: 40000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung"], base: "bandung_kulon", radiusKm: 10,
    rating: 4.4, reviewCount: 18,
    track: { light: { offered: 12, accepted: 9, completed: 9 }, medium: { offered: 14, accepted: 10, completed: 9 }, heavy: { offered: 3, accepted: 2, completed: 2 }, replies: { total: 28, fast: 20 } },
    competences: [{ id: "height", validUntil: "2027-03-31" }],
    calendar: [{ date: "2026-11-20", days: 3 }, { date: "2026-11-26", days: 2 }],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "inactive",
    portfolio: [{ id: "t17-1", date: "2026-09-30", photos: 2 }],
    references: [{ name: "Dede Kurniasih", phone: "0812-0000-2701", portfolioId: "t17-1", confirmed: true }],
    jobs: [],
  },
  {
    // New on the platform: no platform history yet (new-tukang priors).
    id: "t18", name: "Cecep Hidayat", role: "builder",
    skills: ["painting", "minor_repairs"],
    dailyRate: 170000, rateUpdatedAt: "2026-11-20", rateMax: 190000, overtimeRate: 25000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung"], base: "astanaanyar", radiusKm: 8,
    rating: null, reviewCount: 0,
    competences: [],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t18-1", date: "2026-10-25", photos: 2 }],
    references: [{ name: "Yati Mulyati", phone: "0812-0000-2801", portfolioId: "t18-1", confirmed: true }],
    jobs: [],
  },
  {
    // On homecoming (home-town trip) until the return date; bookable after it.
    id: "t19", name: "Iwan Setiadi", role: "builder",
    skills: ["painting", "wall_putty"],
    dailyRate: 240000, rateUpdatedAt: "2026-11-20", rateMax: 270000, overtimeRate: 35000, hours: H8,
    city: "kab_bandung", areas: ["kab_bandung", "kota_bandung"], base: "dayeuhkolot", radiusKm: 12,
    rating: 4.8, reviewCount: 57,
    track: { light: { offered: 20, accepted: 18, completed: 18 }, medium: { offered: 35, accepted: 30, completed: 30 }, heavy: { offered: 10, accepted: 8, completed: 8 }, replies: { total: 60, fast: 50 } },
    competences: [{ id: "height", validUntil: "2027-12-31" }],
    homecomingUntil: "2026-11-24",
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t19-1", date: "2026-06-14", photos: 3 }],
    references: [{ name: "Cucu Suhartini", phone: "0812-0000-2901", portfolioId: "t19-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t20", name: "Ade Kurnia", role: "builder",
    skills: ["bricklaying", "plastering", "walls", "building"],
    dailyRate: 270000, rateUpdatedAt: "2026-11-20", rateMax: 280000, overtimeRate: 50000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung", "kab_bandung"], base: "babakan_ciparay", radiusKm: 10,
    rating: 4.7, reviewCount: 33,
    track: { light: { offered: 10, accepted: 9, completed: 9 }, medium: { offered: 20, accepted: 17, completed: 17 }, heavy: { offered: 10, accepted: 8, completed: 8 }, replies: { total: 40, fast: 30 } },
    competences: [{ id: "structure", validUntil: "2028-01-31" }],
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t20-1", date: "2026-05-09", photos: 3 }],
    references: [{ name: "Entin Kartini", phone: "0812-0000-3001", portfolioId: "t20-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t21", name: "Yayan Sopyan", role: "builder",
    skills: ["tiling", "flooring", "bathroom"],
    dailyRate: 240000, rateUpdatedAt: "2026-11-20", rateMax: 270000, overtimeRate: 35000, hours: H8,
    city: "kab_bandung", areas: ["kab_bandung", "kota_bandung"], base: "margahayu", radiusKm: 10,
    rating: 4.5, reviewCount: 27,
    track: { light: { offered: 12, accepted: 10, completed: 10 }, medium: { offered: 15, accepted: 12, completed: 12 }, heavy: { offered: 6, accepted: 5, completed: 5 }, replies: { total: 35, fast: 22 } },
    competences: [],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t21-1", date: "2026-08-02", photos: 2 }],
    references: [{ name: "Lilis Suryani", phone: "0812-0000-3101", portfolioId: "t21-1", confirmed: true }],
    jobs: [],
  },
  {
    id: "t22", name: "Engkos Kosasih", role: "builder",
    skills: ["ceilings", "gypsum", "partitions"],
    dailyRate: 260000, rateUpdatedAt: "2026-11-20", rateMax: 280000, overtimeRate: 40000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung"], base: "bojongloa_kaler", radiusKm: 10,
    rating: 4.6, reviewCount: 22,
    track: { light: { offered: 8, accepted: 7, completed: 7 }, medium: { offered: 14, accepted: 12, completed: 12 }, heavy: { offered: 5, accepted: 4, completed: 4 }, replies: { total: 30, fast: 24 } },
    competences: [{ id: "height", validUntil: "2027-08-31" }],
    team: [], badge: null,
    verification: { path: "experience", status: "verified" }, bpjsBpu: "unset",
    portfolio: [{ id: "t22-1", date: "2026-10-11", photos: 2 }],
    references: [{ name: "Oom Komariah", phone: "0812-0000-3201", portfolioId: "t22-1", confirmed: true }],
    jobs: [],
  },
  {
    // Tier 2 "Listrik Bersertifikat" (Keputusan Final EL-01..EL-03, spec
    // p12-residuals R2): a verified Tier 2 certificate, checked by ops against
    // the official registry. Number, issuer and dates are fictional (DEMO).
    id: "t23", name: "Deden Supriatna", role: "builder",
    skills: ["electrical", "installation", "lighting"],
    dailyRate: 280000, rateUpdatedAt: "2026-11-20", rateMax: 280000, overtimeRate: 45000, hours: H8,
    city: "kota_bandung", areas: ["kota_bandung"], base: "bojongloa_kaler", radiusKm: 10,
    rating: 4.7, reviewCount: 21,
    track: { light: { offered: 14, accepted: 12, completed: 12 }, medium: { offered: 8, accepted: 7, completed: 7 }, replies: { total: 22, fast: 18 } },
    competences: [{ id: "electrical", validUntil: "2028-09-30" }],
    certificates: [{ kind: "electrical_tier2", status: "verified", scheme: "skttk_iptl_2", number: "DEMO-SKTTK-0001", validUntil: "2028-09-30", checkedAt: "2026-11-15" }],
    team: [], badge: null,
    verification: { path: "skk", status: "verified" }, bpjsBpu: "active",
    portfolio: [{ id: "t23-1", date: "2026-09-05", photos: 2 }],
    references: [{ name: "Tati Rohayati", phone: "0812-0000-3301", portfolioId: "t23-1", confirmed: true }],
    jobs: [],
  },
];

export const byId = (id) => TUKANG.find((t) => t.id === id) || null;
