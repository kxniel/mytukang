# MyTukang: Product

Mobile-first web app, "Gojek untuk tukang". Homeowners find daily freelance
builders. One account, two roles: homeowner (pemilik rumah) and tukang.
Languages: Bahasa Indonesia (default) and English, switchable in the
header and saved locally. Display: light and dark mode, also switchable.
Both are required for every feature. This is a DEMO.

## Platform role (must stay true in all copy)
- MyTukang is a technology company that connects homeowners and tukang.
- NOT a contractor, NOT an employer, NOT a materials store, NOT a bank.
- Tukang are independent partners, not employees.

## Demo limits
- All data is local (IndexedDB / localStorage). No backend.
- No real payment, no real OTP/SMS, no real KTP verification.
- Ticket, escrow, fee and warranty figures are undecided research
  proposals. Keep them as changeable constants in `lib/config.js`; never
  write them as final UI text.

## Tukang profile data model
- Role ladder (high to low): Mandor > Kepala Tukang > Tukang > Kenek/Laden.
- Team list: a tukang may list regular kenek/laden partners (`tim`).
- Pemula label: "Pemula — Terverifikasi" for new tukang whose identity or
  skill check passed but who have no job history yet.
- Verification path, one of:
  - SKK: formal skill certificate (Sertifikat Kompetensi Kerja).
  - Berpengalaman: experience path (references, past work).
- BPJS BPU status: `aktif` | `tidak_aktif` | `belum_diisi` (self-declared
  in demo; BPU = Bukan Penerima Upah).
- Offline portfolio: list of work entries (title, date, note) stored
  locally so it is viewable without signal. No heavy images.
- Also: skills, daily rate (tarif harian), domicile, rating, review count.

## Reference data (`data/`)
12 tukang, 3 building stores (information only, MyTukang does not sell
materials), price list with Hemat / Standar / Premium tiers and
`updatedAt`, national holidays 2026-2027.
