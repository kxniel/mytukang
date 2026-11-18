# MyTukang: Product

Mobile-first web app, "Gojek for tukang". Homeowners find daily freelance
builders. One account, two roles: homeowner and tukang. "Tukang" is the
Indonesian word for builder/craftsman and is kept as the domain term.
UI languages: Bahasa Indonesia (default) and English, switchable in
Settings and saved locally. Display: light and dark mode and 3 themes
(Violet, Navy, High contrast), also in Settings. Design: design.md.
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
- Role ladder (high to low): foreman > head builder > builder >
  semi-skilled builder > helper. Ids: `foreman`, `head_builder`,
  `builder`, `semi_skilled`, `helper` (`ROLE_LADDER` in `data/tukang.js`).
- Team list: a tukang may list regular helpers (`team`), each either
  registered (`{ tukangId }`) or not (`{ name, registered: false }`); a
  registered helper points back with `teamWith`.
- Beginner badge: "Beginner — Verified", id `beginner_verified`, for new
  tukang who passed the check but have no job history yet. Derived, never
  stored as removed: it disappears after `BEGINNER.graduateJobs` jobs rated
  at least `BEGINNER.goodRating` (`lib/config.js`, `lib/profile.js`).
- Verification path, one of (SKK is never mandatory):
  - `skk`: formal construction skill certificate (SKK).
  - `experience`: the experienced path, based on references and past work.
- BPJS BPU status: `active` | `inactive` | `unset` (self-declared in the
  demo; BPU is the BPJS scheme for non-wage workers).
- Offline portfolio: work entries (title, date, note) stored locally so
  they can be viewed without signal. No heavy images.
- Also: skills (several, from `data/skills.js`), `dailyRate`,
  `overtimeRate`, `hours`, `city`, `areas`, `rating`, `reviewCount`,
  confirmed `references`, platform `jobs`.
- Reputation is separate per role (homeowner vs tukang).

## Reference data (`data/`)
12 tukang, 3 building stores (information only, MyTukang does not sell
materials), a price list with economy / standard / premium tiers and
`updatedAt`, national holidays 2026-2027.
