# MyTukang — Design Mockup v4 (photo-led, references 02 + 04)

Design showcase for the MyTukang app. Mockup only: it is separate from the app code and nothing here is wired into the app.

## Open it

Open `mockup/index.html` in a browser from inside the repo. It is vanilla HTML/CSS/JS and works offline with no backend and no external requests. The fonts load from the repo's `fonts/` folder (`../fonts/…`, OFL) and fall back to the system sans-serif.

## What v4 changes (on top of v3)

- Bottom nav shows icon + text label on every tab (owner decision, v4.4), using the final icon files from `assets/icons/` (filled active / outlined inactive). Tukang mode gets its own nav: Beranda, Permintaan, Pesanan, Chat.
- Category tiles use the final filled category icons (Posting at 48 px, including the kapi for Plafon; Beranda at 32 px).
- Halloween uses the final SVG characters only (`*.svg`, including `ghost-peek.svg` for Chat). The cat eye pulse is now one overlay per eye at 41.9% / 34.8% and 58.1% / 34.8%.
- Deposit is 40% of the TOTAL job (labour + materials), max Rp1.500.000, no minimum (Keputusan Final v1.1 A-01). One formula feeds Estimasi, Booking, Pesanan, Bayar Deposit and the toast.
- New: "Tersedia Hari Ini" row on Beranda, 11 Penghasilan (earnings calendar, tukang mode), 12 Pengaturan (settings).

## What v3 changed

Every screen opens with a large local photo. Layout follows reference 02 (Handyman, green) and reference 04 (Best Handyman, yellow), drawn in Midnight Violet tokens only.

| Screen | Layout | Reference |
|---|---|---|
| 1 Beranda | Greeting, search pill, violet hero banner with a tukang photo in a rounded cut over a lavender blob, a 4-tile category row with a solid "3+ Lainnya" tile, "Tersedia Hari Ini" Stories row (up to 8 tukang whose status is Tersedia (Available) today, of the three JK-04 states Tersedia / Bekerja / Libur; violet ring), category tiles with the final icons, "Tukang di dekatmu" worker cards (big photo on a tint panel, white info plate overlapping it: name, verified check + trade, rating, price/hari), active-order card (Gojek "Status Pesanan"), "Layanan populer" rows (photo left, title, "Oleh …" in violet, 5 stars, price/hari) | 02 centre, 04 home, 05/06 |
| 2 Cari Tukang | Search + filter chips, count pill "3 bilang Saya bisa" (08), Budi as a full-width photo card, Agus and Rudi as 2-up photo cards. Trust lines from 08: rating with count, years, jobs done. Rate band and one tonal "Pilih" per card | 04 worker cards, 08 |
| 3 Login | Top half is a tukang photo, then a rounded white sheet with dots, "Tukang terbaik untuk rumahmu", +62 phone, OTP SIMULASI label, Masuk, and the two doors. The single ID/EN toggle sits on the photo | 04 onboarding, 07 |
| 4 Posting | Violet header with a curved bottom edge, "Apa yang perlu dikerjakan?", a 2-column grid of icon tiles overlapping the header (selected = 2 px ring + check badge), photo-of-the-problem strip | 02 left phone |
| 5 Estimasi | Job photo with size/days chips, 3 day-rate tiers each led by the tukang's photo, rate light (Blokir / Diskon / Wajar / Premium, with range labels), labour, materials, total, Deposit 40% | 03 tiers, 08 |
| 6 Booking | Full-bleed tukang photo with the content card sliding over it, 3 stat tiles, past-work gallery strip, Scope of Work 2/2 | 01 / 03 detail |
| 7 Pesanan | Order card led by a 200 px job photo with status chips, tukang row, steps, escrow SIMULASI card, Bayar Deposit (toast); Riwayat shows an empty state | 04 |
| 8 Chat BETA | Tukang photo header with job thumbnail, a photo message, composer above the nav | — |
| 9 Selesai + Ulasan | "After" photo with an inset "during" photo, Selesai band, double-blind review (tappable stars, tags) | 01 |
| 10 Akun | Drawer with a photo cover and the avatar overlapping it: Mode Tukang, language, dark mode, Halloween | — |
| 11 Penghasilan | Tukang mode. Month total on top (Rp1.330.000, 10 days worked, 4 jobs), ‹ November 2026 › + "Hari ini", Monday-first calendar of rounded tiles (paid day = tint + "133rb", today ringed), then the paid jobs that make up the total | 09, 10 |
| 12 Pengaturan | Theme tiles (Violet / Navy / Kontras Tinggi, static showcase), Mode tampilan (Terang / Gelap, switches the phone), one ID/EN toggle, Mode Halloween, Notifikasi, and account rows (Profil, Alamat, Bantuan, Tentang) | — |

### Bottom nav: floating pill, icon + label

A frosted violet pill, 64 px tall with 6 px padding (rgba(26,16,51,0.60); rgba(34,21,68,0.60) in dark mode; rgba(26,16,51,0.65) in Halloween; backdrop blur 18 px, saturate 1.4, 1 px white hairline at 7%), floats 16 px from the sides and 22 px above the bottom, with a soft shadow. It has 4 tabs. Each tab shows its icon with a text label under it: owner mode Beranda / Cari / Pesanan (badge 1) / Chat (badge 2), in English Home / Search / Orders / Chat; tukang mode Beranda / Permintaan / Pesanan (badge 1) / Chat (badge 2), in English Home / Requests / Orders / Chat. Labels are 12 px, 4 px under the indicator, 600 #E8DEF8 when active (8.56:1 on #46335E) and 500 #9CA3AF when inactive (the inactive icon colour), and never truncated. The `aria-label` keeps the full name in the current language (e.g. "Cari Tukang"). Active tab: filled `dark/<name>.svg` at 24 px inside the active indicator, a 56 × 32 px pill in tonal violet #46335E (the Material Design 3 secondary-container method); in Halloween #54331A; no ring; the rest of the tab stays transparent. Badges are a 16 px red pill #FF3B30 with a white number (Material 3 / Apple standard). Inactive: `dark/<name>-outline.svg`. Contrast is measured with `lib/contrast.js`, not assumed:

- Inactive outline #9CA3AF on #1A1033 = 7.09:1; on #221544 = 6.57:1.
- Active primary #DDD6FE on #46335E = 7.97:1. The active icon's body layer #7C3AED is 1.94:1 on the indicator, so the icon reads mainly by its primary layer.
- Halloween active `halloween/<name>.svg`: primary #F97316 on #54331A = 4.01:1.
- Badge: white on #FF3B30 = 3.54:1.

In Halloween mode the active indicator turns tonal pumpkin-brown #54331A (no ring) and the bat flies on a tab switch. Sticky action bars and the chat composer float above the pill.

### Kept from v2

Midnight Violet tokens, Halloween variant (6 assets, 8 animations, off under `prefers-reduced-motion`), avatar-only header with one DEMO badge, single ID/EN toggle. Lucide stays for small inline UI icons only; nav and trade icons come from `assets/icons/`.

## Try it

- Nav tabs: the active indicator moves; in Halloween mode the bat flies.
- Avatar: opens the Akun drawer (Mode Tukang, ID/EN, dark mode, Halloween).
- Cari Tukang: a filter chip re-runs the search (skeleton + cat eye pulse); "Pilih" chooses one tukang.
- Posting: tap a tile (ring + check badge; the bar shows the choice).
- Estimasi: tap a tier; labour, total, deposit, CTA, band and rate-light marker update.
- Pengaturan: Terang / Gelap switches that phone; the ID/EN and Halloween controls switch the whole page.
- Pesanan: "Bayar Deposit" (SIMULASI) shows a toast (pumpkin grins in Halloween); "Riwayat" shows the empty state (ghost floats).
- Chat: send shows a reply (ghost peeks in Halloween).
- Ulasan: tap the stars and tags.

## Numbers used

Only the verified rates: Budi 95% = Rp133.000/day, Agus 78% = Rp109.200/day, Rudi 100% = Rp140.000/day (median Rp140.000). Everything else is derived from them with the existing rules:

- Labour: 3 days × Rp133.000 = Rp399.000. Materials (cat + plamir): Rp351.000. Total: Rp750.000.
- Deposit 40% of the total = Rp300.000 (max Rp1.500.000, no minimum). The same Rp300.000 shows on Estimasi, Pesanan, the Bayar Deposit bar and the toast.
- Other tiers: Agus Rp327.600 + Rp351.000 = Rp678.600, deposit Rp271.440; Rudi Rp420.000 + Rp351.000 = Rp771.000, deposit Rp308.400.
- Penghasilan (Budi, November 2026): 10 paid days × Rp133.000 = Rp1.330.000 = Rp399.000 + Rp133.000 + Rp532.000 + Rp266.000.
- Platform fee: Rp0 on the first job.
- Rate bands: <70% blocked, 70–<80% discount, 80–120% fair, >120% premium.

## Assets (all local)

| File | Use |
|---|---|
| `assets/photos/tukang-3.jpg` | Budi, painter (Beranda hero, cards, Tersedia Hari Ini, Login, Estimasi Wajar tier, Booking, Pesanan, Chat, Ulasan, Penghasilan, drawer) |
| `assets/photos/tukang-2.jpg` | Agus |
| `assets/photos/tukang-4.jpg` | Rudi, mason laying bricks (cards, Tersedia Hari Ini, Batu service row) |
| `assets/photos/job-1.jpg` / `job-3.jpg` | Painting job / finished room |
| `assets/halloween/*.svg` | 6 final Halloween characters + `ghost-peek.svg` (spec in `assets/icons/SYSTEM.md`) |
| `assets/icons/` | Final Bold Hierarchical icons: nav (dark set) and trade tiles |
| `assets/mytukang-*.svg` | Logo (unchanged) |
| `assets/icons/LICENSE-lucide.txt` | Lucide v1.75.0, ISC; icons inlined from `components/lucide.js` |

## Verification (5 screenshot passes at 390 px)

Each pass took a screenshot of every phone at 390 px and compared Beranda and Cari Tukang side by side with `references/02-handyman-green.png` and `04-best-handyman-yellow.png`. (The reference images are now archived outside the repository; `references/DESIGN-REFERENCE.md` describes them.)

| Pass | Difference found | Fix |
|---|---|---|
| 1 | Beranda: the worker cards and their names sat under the nav; 04 shows names at first view | Tighter search gap, 72 px tiles, 124 px card photos; names now show above the pill |
| 1 | Login: a white strip between the photo and the sheet (04 has none) | Photo now runs under the sheet |
| 1 | Unrated stars looked empty and pale | Grey outline stars |
| 2 | Hero and card crops cut the faces | Moved the photo focus point down |
| 3 | Hero pager dots overlapped the button | Re-spaced the hero (160 px) |
| 3 | Estimasi tier avatars showed tools, not faces | Face-centred crops |
| 4 | Pesanan: the hidden Riwayat empty state showed under the order | `[hidden]` forced to `display:none` |
| 4 | Cari Tukang (Halloween): cobweb over the "Disarankan" chip | Chip moved to the top-right |
| 5 | The "✓" glyph rendered as "≡" in the button font | Removed the glyph from button labels |

Automated checks on the final render:

- No horizontal overflow.
- No broken images, no console errors, no requests outside the repo.
- No phone text under 12 px or below weight 500, and no card borders.
- At most one primary button per screen.
- In EN mode, no Indonesian UI text remains (names and places excepted).
- Halloween icon sizes: pumpkin 72–80 px, bat 56 px, cat 60–64 px, ghost 56–64 px, cobweb 52 px, moon 48 px.

Remaining differences from the references, kept on purpose:

- Our photos are rectangular, not cut-out figures as in 02/04. No cut-out assets exist.
- Our colours are violet tokens, not green or yellow.
- There is no hamburger, bell or map screen. Our steering rejects crowded headers, and the map is out of scope.
