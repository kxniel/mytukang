# MyTukang — Design Mockup v3 (photo-led)

Design showcase for the MyTukang app. Mockup only: it is separate from the app code and nothing here is wired into the app.

## Open it

Open `mockup/index.html` directly in a browser. Self-contained vanilla HTML/CSS/JS, offline, no backend, no external requests. Fonts are referenced by name (Plus Jakarta Sans, Inter) and fall back to the system sans-serif.

## What changed in v3 (photo-led, copies references 02 and 04)

Every phone now leads with a real photo from `assets/photos/`. Tokens, Halloween variant, numbers, header, single ID/EN toggle and nav rules are unchanged from v2.

| Screen | Change | Reference |
|---|---|---|
| Beranda | hero-1.jpg fills the top 300 px (greeting, location, Posting Paket on the photo); search bar overlaps the photo edge; category grid of 2 columns of white tiles, icon over label; "Rekomendasi" cards with the photo on the left, then name, "Oleh …" in violet, stars, price | 04 hero, 02 grid + cards |
| Cari Tukang | job photo next to the title; "Pilihan terbaik" Budi (tukang-1.jpg) as a full-width photo card; the other four as 2-up cards (photo on top, white plate overlapping it with name, verified check, trade, rating, price, rate band, Pilih). Dewi uses tukang-2.jpg; Agus, Rudi and Joko have initials avatars | 04 worker cards |
| Bottom nav | dark rounded floating bar, 4 icons + labels; active tab keeps violet icon, 700 label, pill and 3 px indicator (orange in Halloween) | 04 |
| Login | 380 px tukang-2.jpg photo, white sheet with rounded top overlapping it, page dots, "Tukang terbaik untuk rumahmu", phone, OTP, Masuk with round arrow | 04 onboarding |
| Posting Paket | full-width photo package cards (job-3, job-1, job-2); trade grid uses the 2-column tiles, selected = violet ring + check badge | 02 |
| Ringkasan | job-2.jpg hero with title and locked-price chip, then tiers and summary | 02 / 04 |
| Pesanan | job-2.jpg hero with the tukang photo avatar, then Scope, Team, escrow | 04 |
| Chat BETA | tukang-1.jpg photo header with name and hidden-number line | 04 |
| Beranda tukang | tukang-1.jpg hero holding the "Saya bisa" 3/10 counter, large photo job cards (5 slots per job), Kenek 65–85% chip | 04 / 02 |
| Beranda dark | same layout as Beranda in #060510 with the gold moon | 02 |
| Akun drawer | photo cover with the tukang-1.jpg avatar, Mode Tukang on, language, dark, Halloween, cat | 04 |

On photo headers the logo sits on a dark frosted pill so it stays readable (the logo SVG itself is unchanged). Cobwebs get a faint light glow so the thin black web shows on dark surfaces.

Verification: every `article.phone` was screenshotted at 390 px (light, Halloween, EN, plus full-length captures) and compared with `references/02-handyman-green.png` and `04-best-handyman-yellow.png`. Automated checks on the same render: no horizontal overflow, no broken images, no external URLs, no phone text under 12 px / weight 500 / opacity 1, no card borders, one DEMO badge per phone, no visible Indonesian text left in EN mode except names, places and product terms (Tukang, Kenek, Escrow, Scope of Work). Interactions re-tested: Pilih, filter chips, AHSP tiers (Premium deposit capped at Rp1.000.000), Borongan, Bayar Deposit toast, chat send, "Saya bisa" counters, avatar drawer, nav tabs; no script errors.

Known differences from the references: no map screen (ref 02, optional); the roof-leak job card has no photo because none exists in `assets/photos/`, so it shows the tinted Lucide placeholder.

## What changed in v2 (from v1, PR #7)

- Cards: tinted surface (#F5F0FF light / #1A1033 dark) + soft violet shadow, 16–20 px radius, no borders. One raised hero card per screen.
- Bottom nav: 4 tabs, Lucide icons + labels; the active tab has a violet icon, a 700 label, a tinted pill behind the icon and a 3 px indicator under the label. Rounded top corners, soft upward shadow.
- Header: logo + DEMO badge left, ONE avatar right (opens the Akun drawer). No hamburger.
- Language: ONE ID/EN toggle button that switches every phone.
- Sticky action bar (amount + one primary button) on Posting Paket, Ringkasan and Pesanan.
- Halloween is a theme variant: murky violet/orange background, orange nav indicator, large icons from the six asset files, eight function-tied animations, all off under `prefers-reduced-motion`.
- Design rules written to `.kiro/steering/design.md`.

## Screens (390 × 844)

Pilot: 2 Beranda (homeowner), 5 Cari Tukang. Then: 1 Login, 3 Posting Paket, 4 Ringkasan Posting, 6 Pesanan, 7 Chat BETA, 8 Beranda tukang, 9 Beranda dark, 10 Akun drawer.

## Try it

- Bottom-nav tab: the active state moves (in Halloween mode the bat flies across the header).
- Avatar: opens the Akun drawer (Mode Tukang, language, dark mode, Halloween switches).
- “Halloween: OFF/ON” at the top of the page, or the Halloween switch in any Akun drawer.
- Cari Tukang: a filter chip re-runs the search (skeleton + cat eye pulse); “Pilih” chooses one of the up to 5 tukang who said “Saya bisa”; the red-band tukang (65% = Rp91.000) is blocked.
- Ringkasan: an AHSP tier updates the locked price and the 25% deposit (Premium Rp4.200.000 shows the Rp1.000.000 cap); Borongan shows the 0.5%/day penalty (cap 5%) and 12 h material-advance auto-approve.
- Pesanan: “Bayar Deposit” (SIMULASI) shows a confirmation toast; in Halloween mode the pumpkin grins.
- Chat: send shows a reply; in Halloween mode the ghost peeks.
- Beranda tukang: “Saya bisa” fills one of 5 slots per job and one of 10 per day.

## Numbers used

Median Rp140.000/day. Rate bands: Green 80–120% (95% = Rp133.000, 100% = Rp140.000), Yellow 70–<80% (78% = Rp109.200), Red <70% blocked (65% = Rp91.000), Premium >120% max 200% (150% = Rp210.000). Deposit 25%, min Rp50.000, max Rp1.000.000. Fee 10% of team wage, cap Rp500.000, first job 0%. Kenek 65–85% (70% = Rp98.000).

## Assets

| File | Source | Status |
|---|---|---|
| `assets/mytukang-*.svg` | Concept A logo (unchanged) | present |
| `assets/icons/LICENSE-lucide.txt` | Lucide v1.75.0, ISC (icons inlined from `components/lucide.js`) | present |
| `assets/halloween/cat-redeye.svg` | SVG Repo “Sitting Cat” + red eye, verbatim from the brief | present |
| `assets/halloween/pumpkin-colored.png` | https://illustcenter.com/wp-content/uploads/2024/08/rdesign_17800.png | present |
| `assets/halloween/ghost-colored.png` | https://illustcenter.com/wp-content/uploads/2024/08/rdesign_17811.png | present |
| `assets/halloween/bat-filled.png` | https://illustcenter.com/wp-content/uploads/2024/08/rdesign_17801.png | present |
| `assets/halloween/cobweb-colored.png` | https://illustcenter.com/wp-content/uploads/2024/08/rdesign_17793.png | present |
| `assets/halloween/moon-crescent-gold.svg` | https://www.svgrepo.com/show/370363/moon-waxing-crescent.svg, fill #000000 → #FACC15 | present |
| `assets/photos/tukang-1.jpg`, `tukang-2.jpg` | Unsplash worker portraits (square, ≤100 KB) | present |
| `assets/photos/job-1.jpg` (paint roller), `job-2.jpg` (construction site) | Unsplash home-repair photos (≤100 KB) | present |
| `assets/photos/hero-1.jpg` (construction crew), `job-3.jpg` (finished interior) | added for the photo-led redesign | present |

All photos listed above are present in the repo. The mockup already references them by these exact paths: drop a file in and it appears with no code change. Until then, avatars show initials on a gradient, job photos show a tinted tile with a Lucide icon, and a missing Halloween icon is hidden (the Halloween legend on the page marks it “File missing”). The browser console logs one “file not found” line per missing file; that is expected.

## References

`references/ref-1.txt` … `ref-5.txt` (Gojek, Grab, Airbnb, Thumbtack, Dribbble). None could be captured in this sandbox (no external network); each note says what to copy and where to save the screenshot. No reference image was invented.
