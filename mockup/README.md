# MyTukang — Design Mockup v2

Design showcase for the MyTukang app. Mockup only: it is separate from the app code and nothing here is wired into the app.

## Open it

Open `mockup/index.html` directly in a browser. Self-contained vanilla HTML/CSS/JS, offline, no backend, no external requests. Fonts are referenced by name (Plus Jakarta Sans, Inter) and fall back to the system sans-serif.

## What changed from v1 (PR #7)

- Cards: tinted surface (#F5F0FF light / #1A1033 dark) + soft violet shadow, 16–20 px radius, no borders. One raised hero card per screen.
- Bottom nav: 4 tabs, Lucide icons + labels; the active tab has a violet icon, a 700 label, a tinted pill behind the icon and a 3 px indicator under the label. Rounded top corners, soft upward shadow.
- Header: logo + DEMO badge left, ONE avatar right (opens the Akun drawer). No hamburger.
- Language: ONE ID/EN toggle button that switches every phone.
- Sticky action bar (amount + one primary button) on Posting Paket, Ringkasan and Pesanan.
- Halloween is a theme variant: murky violet/orange background, orange nav indicator, the six Halloween characters (one drawn SVG family in `assets/halloween/`) at 40–80 px, eight function-tied animations, all off under `prefers-reduced-motion`.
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
| `assets/mytukang-icon.svg`, `mytukang-logo-light.svg`, `mytukang-logo-dark.svg`, `mytukang-logo-halloween.svg` | Concept A "Atap M" logo, 4 master files (unchanged) | present |
| `assets/icons/` | Icon set v3 "Bold Hierarchical" (revision): 183 SVGs. 147 generated (3 themes Violet, Navy, High Contrast x 49: 13 + 5 outline light, 13 + 5 outline dark, 13 Halloween), 18 role templates in `src/`, 18 Phase 1 sketches. Built by `build-icons.mjs` from `icon-tokens.mjs`; see `assets/icons/SYSTEM.md` | present |
| `assets/icons/preview.html`, `preview-mandiri.html` | Review page (relative references) and the same page fully inlined as data URIs (opens alone); built by `build-preview.mjs` | present |
| `assets/icons/LICENSE-lucide.txt` | Lucide v1.75.0, ISC (icons inlined from `components/lucide.js`) | present |
| `assets/halloween/pumpkin-colored.svg`, `ghost-colored.svg`, `cat-redeye.svg`, `bat-filled.svg`, `cobweb-colored.svg`, `moon-crescent-gold.svg` | Six Halloween characters drawn in-repo as one SVG family (64 grid, flat fills, one hue in opacity tiers, palette #F97316 / #C4B5FD / #FACC15 / #EF4444). Replace the earlier Illust Center PNGs and SVG Repo files, which are deleted | present |
| `assets/photos/tukang-1.jpg`, `tukang-2.jpg` | Unsplash worker portraits (square, ≤100 KB) | present |
| `assets/photos/job-1.jpg` (painting), `job-2.jpg` (tiling/kitchen) | Unsplash home-repair photos (≤100 KB) | present |

The build sandbox had no external network, so the files marked missing could not be downloaded. The mockup already references them by these exact paths: drop a file in and it appears with no code change. Until then, avatars show initials on a gradient, job photos show a tinted tile with a Lucide icon, and a missing Halloween character is hidden (the Halloween legend on the page marks it “File missing”). The browser console logs one “file not found” line per missing file; that is expected.

## References

`references/ref-1.txt` … `ref-5.txt` (Gojek, Grab, Airbnb, Thumbtack, Dribbble). None could be captured in this sandbox (no external network); each note says what to copy and where to save the screenshot. No reference image was invented.
