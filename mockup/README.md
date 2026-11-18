# MyTukang — Design Mockup

Design showcase for the MyTukang app. Mockup only — the app screens (P3-revisi, P4) come after the mockup is final and are NOT built here.

## Open it

Open `mockup/index.html` directly in a browser. Self-contained vanilla HTML/CSS/JS, offline, no backend, no external requests.

## What it shows

- Logo Concept A “Atap M” (used as-is): light, dark, Halloween variant (small bat), app icon at 96 / 48 / 32 / 16 px — files in `mockup/assets/`.
- 10 phone screens (390 px): Login (ID/EN, two doors, OTP SIMULASI 123456), Beranda homeowner, Posting Paket, Posting summary (AHSP 3 tiers, SYSTEM workload class, locked price), Cari Tukang (Bayesian rating, traffic-light bands, max 5 tukang/job), Pesanan (Scope of Work, escrow SIMULASI deposit 25%), Chat BETA (numbers hidden until deposit), Beranda tukang mode (job feed), Beranda dark mode (#060510), Akun drawer.
- Design tokens: Midnight Violet #5B21B6 (light) / #A78BFA (dark), dark background #060510, Plus Jakarta Sans headings + Inter body, 4 tabs (Beranda / Cari Tukang / Pesanan / Chat).
- Kaniel’s feedback, all five applied: minimal text in phones; 6 redrawn Halloween icons in deliberate places; header = logo + ONE avatar (avatar opens the Akun drawer); FOMO bottom nav (active = violet filled icon + bold violet label + dot); bold & solid type (headings/buttons/prices/names 700, body min 500, opacity 100%).
- Keputusan Final v1.0 numbers: median wage Rp140.000/day, deposit 25%, fee 10% cap Rp500.000, traffic light green 80–120% / yellow 70–80% / red below 70% blocked / premium above 120% max 200%.

## Try it

- Tap a bottom-nav tab: the active tab turns violet with a bold label and dot.
- Tap the avatar in any phone header: the Akun drawer opens.
- Tap “Saya bisa”: picks a tukang (max 5 per job). Tap an AHSP tier: the locked price updates.

## Self-check (done before PR)

- [x] No horizontal overflow at 390 px width.
- [x] All text bold and solid (no thin / faded text).
- [x] 6 Halloween icons recognizable at a glance.
- [x] Header has only logo + avatar.
- [x] Bottom-nav active state is obvious.
- [x] One DEMO marker per screen; all escrow/payment labeled SIMULASI.
