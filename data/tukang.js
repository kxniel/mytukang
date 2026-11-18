// Demo seed data. Fictional people. Rates are demo values in Rupiah per day.
// peran: Mandor > Kepala Tukang > Tukang > Kenek/Laden
// verifikasi.jalur: "SKK" | "Berpengalaman"
// bpjsBpu: "aktif" | "tidak_aktif" | "belum_diisi" (self-declared in demo)

const p = (judul, tanggal, catatan) => ({ judul, tanggal, catatan });

export const TUKANG = [
  {
    id: "t01", nama: "Pak Sugeng Raharjo", peran: "Mandor",
    keahlian: ["Renovasi total", "Struktur", "Pengawasan"],
    tarifHarian: 450000, domisili: "Bekasi", rating: 4.9, ulasan: 87,
    tim: [], label: null,
    verifikasi: { jalur: "SKK", status: "terverifikasi" }, bpjsBpu: "aktif",
    portofolio: [p("Renovasi rumah 2 lantai", "2026-03-10", "Tipe 60, 6 minggu")],
  },
  {
    id: "t02", nama: "Pak Hendra Wijaya", peran: "Kepala Tukang",
    keahlian: ["Bangunan", "Pasang bata", "Plesteran"],
    tarifHarian: 350000, domisili: "Depok", rating: 4.8, ulasan: 64,
    tim: [], label: null,
    verifikasi: { jalur: "SKK", status: "terverifikasi" }, bpjsBpu: "aktif",
    portofolio: [p("Pagar dan carport", "2026-05-02", "Bata merah, 12 m")],
  },
  {
    id: "t03", nama: "Pak Joko Santoso", peran: "Tukang",
    keahlian: ["Keramik", "Lantai", "Dinding"],
    tarifHarian: 300000, domisili: "Jakarta Timur", rating: 4.8, ulasan: 52,
    tim: ["t04"], label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "aktif",
    portofolio: [p("Keramik 2 kamar mandi", "2026-06-18", "Bersama Eko, 3 hari")],
  },
  {
    id: "t04", nama: "Eko Prasetyo", peran: "Kenek/Laden",
    keahlian: ["Bantu keramik", "Angkut material", "Adukan semen"],
    tarifHarian: 180000, domisili: "Jakarta Timur", rating: 4.7, ulasan: 31,
    tim: [], timDengan: "t03", label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "belum_diisi",
    portofolio: [p("Kenek tetap Pak Joko", "2026-06-18", "Rutin sejak 2025")],
  },
  {
    id: "t05", nama: "Pak Agus Setiawan", peran: "Tukang",
    keahlian: ["Listrik", "Instalasi", "Lampu"],
    tarifHarian: 320000, domisili: "Tangerang", rating: 4.6, ulasan: 40,
    tim: [], label: null,
    verifikasi: { jalur: "SKK", status: "terverifikasi" }, bpjsBpu: "tidak_aktif",
    portofolio: [p("Instalasi listrik rumah baru", "2026-04-22", "Tipe 45")],
  },
  {
    id: "t06", nama: "Pak Dedi Kurniawan", peran: "Tukang",
    keahlian: ["Pipa air", "Sanitasi", "Kamar mandi"],
    tarifHarian: 300000, domisili: "Bogor", rating: 4.7, ulasan: 45,
    tim: [], label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "aktif",
    portofolio: [p("Perbaikan pipa bocor", "2026-07-05", "1 hari")],
  },
  {
    id: "t07", nama: "Pak Slamet Riyadi", peran: "Tukang",
    keahlian: ["Cat", "Plamir", "Waterproofing"],
    tarifHarian: 270000, domisili: "Bekasi", rating: 4.5, ulasan: 38,
    tim: [], label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "belum_diisi",
    portofolio: [p("Cat rumah tipe 36", "2026-08-12", "2 hari")],
  },
  {
    id: "t08", nama: "Pak Yanto Hidayat", peran: "Kepala Tukang",
    keahlian: ["Kayu", "Kusen", "Kanopi"],
    tarifHarian: 340000, domisili: "Depok", rating: 4.7, ulasan: 29,
    tim: [], label: null,
    verifikasi: { jalur: "SKK", status: "terverifikasi" }, bpjsBpu: "aktif",
    portofolio: [p("Kusen dan pintu", "2026-02-27", "5 unit")],
  },
  {
    id: "t09", nama: "Pak Bambang Susilo", peran: "Tukang",
    keahlian: ["Atap", "Genteng", "Rangka baja ringan"],
    tarifHarian: 330000, domisili: "Tangerang Selatan", rating: 4.6, ulasan: 33,
    tim: [], label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "aktif",
    portofolio: [p("Ganti atap baja ringan", "2026-09-09", "Tipe 70")],
  },
  {
    id: "t10", nama: "Pak Rudi Hartono", peran: "Tukang",
    keahlian: ["Las", "Pagar besi", "Teralis"],
    tarifHarian: 310000, domisili: "Jakarta Barat", rating: 4.4, ulasan: 22,
    tim: [], label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "tidak_aktif",
    portofolio: [p("Pagar besi minimalis", "2026-10-01", "8 m")],
  },
  {
    id: "t11", nama: "Pak Mulyono", peran: "Tukang",
    keahlian: ["Plafon", "Gypsum", "Partisi"],
    tarifHarian: 290000, domisili: "Jakarta Selatan", rating: 4.5, ulasan: 26,
    tim: [], label: null,
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "belum_diisi",
    portofolio: [p("Plafon gypsum ruang tamu", "2026-07-30", "20 m2")],
  },
  {
    id: "t12", nama: "Fajar Nugroho", peran: "Tukang",
    keahlian: ["Cat", "Keramik dasar", "Perbaikan ringan"],
    tarifHarian: 220000, domisili: "Bekasi", rating: null, ulasan: 0,
    tim: [], label: "Pemula — Terverifikasi",
    verifikasi: { jalur: "Berpengalaman", status: "terverifikasi" }, bpjsBpu: "belum_diisi",
    portofolio: [],
  },
];

export const byId = (id) => TUKANG.find((t) => t.id === id) || null;
