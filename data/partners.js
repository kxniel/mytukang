// Example partner directory (Keputusan Final §3.8; owner decision of 22 Nov
// 2026). Tier 3 electrical work (new installations, new panels, panel
// replacement, power upgrades) goes to licensed contractors through this
// directory. In this demo it holds 5 EXAMPLE partners, shown with the label
// "SIMULASI — contoh tampilan, bukan mitra sungguhan" (Indonesian UI string):
// a generic name and the trade are i18n keys (partner.name.<id>,
// partner.trade.<trade>), the city is Bandung, and the contact numbers are
// example numbers, not real numbers (an 022 Bandung area code with a
// subscriber number starting with 0000, which no real line has).
// In production the directory shows verified partners only; a region without
// one shows "Belum ada mitra di wilayah ini" (Indonesian UI string) and its
// opening date. The opening dates below are example values for the demo.
export const PARTNERS = [
  { id: "p1", trade: "new_install", city: "kota_bandung", phone: "(022) 0000-0101" },
  { id: "p2", trade: "panel", city: "kota_bandung", phone: "(022) 0000-0102" },
  { id: "p3", trade: "upgrade", city: "kota_bandung", phone: "(022) 0000-0103" },
  { id: "p4", trade: "new_house", city: "kota_bandung", phone: "(022) 0000-0104" },
  { id: "p5", trade: "rewire", city: "kota_bandung", phone: "(022) 0000-0105" },
];

// The regions the directory screen offers (plate D first, Final H-01).
export const DIRECTORY_CITIES = ["kota_bandung", "kab_bandung"];
export const DIRECTORY_OPENS = { kab_bandung: "2027-03-01" };

export const partnersIn = (city, list = PARTNERS) => list.filter((p) => p.city === city);
