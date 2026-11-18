# MyTukang: Product

Mobile-first web app, "Gojek for tukang". Homeowners find daily freelance
builders. One account, two roles: homeowner and tukang. "Tukang" is the
Indonesian word for builder/craftsman and is kept as the domain term.
UI languages: Bahasa Indonesia (default) and English, switchable in the
header and saved locally. Display: light and dark mode, also switchable.
Both are required for every feature. This is a DEMO.

## Platform role (must stay true in all copy)
- MyTukang is a technology company that connects homeowners and tukang.
- NOT a contractor, NOT an employer, NOT a materials store, NOT a bank.
- Tukang are independent partners, not employees.

## Demo limits
- All data is local (IndexedDB / localStorage). No backend.
- No real payment, no real OTP/SMS, no real KTP (national ID) check.
- Ticket, escrow, fee and warranty figures are undecided research
  proposals. Keep them as changeable constants in `lib/config.js`; never
  write them as final UI text.

## Tukang profile data model
- Role ladder (high to low): Mandor (foreman) > Kepala Tukang (head
  builder) > Tukang (builder) > Kenek/Laden (helper). Ids: `foreman`,
  `head_builder`, `builder`, `helper`.
- Team list: a tukang may list regular helpers (`team`); a helper points
  back with `teamWith`.
- Beginner badge: "Pemula — Terverifikasi" (en: "Beginner — Verified"),
  id `beginner_verified`, for new tukang who passed the check but have no
  job history yet.
- Verification path, one of:
  - `skk`: formal skill certificate (Sertifikat Kompetensi Kerja).
  - `experience` ("Berpengalaman"): references and past work.
- BPJS BPU status: `active` | `inactive` | `unset` (self-declared in the
  demo; BPU = Bukan Penerima Upah, non-wage worker scheme).
- Offline portfolio: work entries (title, date, note) stored locally so
  they can be viewed without signal. No heavy images.
- Also: skills, daily rate (`dailyRate`), `city`, `rating`, `reviewCount`.

## Reference data (`data/`)
12 tukang, 3 building stores (information only, MyTukang does not sell
materials), a price list with economy / standard / premium tiers (Hemat /
Standar / Premium) and `updatedAt`, national holidays 2026-2027.
