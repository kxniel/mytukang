# Design Audit: Design

## A. Account index (`pages/account.js`)

Routes: the existing `account` route takes a section id, so no new route name is
needed (`parseHash` already splits `#/account/<id>`).

| Row (order) | Route | Sub-page content (moved, unchanged) | Row summary |
|---|---|---|---|
| Pengaturan | `#/settings` | the existing Settings screen | active palette · mode · language |
| Penghasilan (tukang) | `#/earnings` | existing screen | existing `earn.summary` |
| Peringkat tukang | `#/leaderboard` | existing separate board (E-25) | existing `lb.summary` (no score) |
| Riwayat pekerjaan | `#/account/history` | homeowner: `hp.jobsTitle` card; tukang: portfolio + references card | "6 pekerjaan selesai" / "3 pekerjaan · 2 referensi" |
| Rating yang saya berikan (homeowner) | `#/account/ratings` | `hp.ratingsTitle` card | "rata-rata 4,7 dari 6 rating" |
| Reputasi saya | `#/account/reputation` | the two-role reputation card (SIMULASI) | active role: "4,8 · 6 ulasan" |
| Profil kerja (tukang) | `#/account/work` | demo picker, work, role ladder, team, verification | "4 keahlian · Rp300.000/hari" |
| Tentang MyTukang | `#/account/about` | `profile.aboutText` | one-line description |
| Akun & keamanan | `#/account/security` | phone + session rows | masked phone |
| Keluar | button, opens `logout-sheet` | — | phone of the account |

- Identity card: homeowner = the existing homeowner head card; tukang = the
  existing tukang head card (avatar, name, verified + leaderboard badge, role,
  city, rating, rate) unchanged, so E-25 (badge + rating) still holds on the
  profile.
- The homeowner/tukang profile components are split into exported parts
  (`homeownerHead`, `homeownerJobs`, `homeownerRatings`, `tukangHead`,
  `tukangWork`, `tukangPortfolio`) that return exactly the old HTML; the old
  `homeownerProfile()` / `tukangProfile()` still return the concatenation.
- "Rating yang saya berikan" in tukang mode: the app has no ratings given by the
  tukang role (the tukang gives a fact-based Penilaian Pemilik per order, AD-12,
  shown on the order). The row is not shown in tukang mode rather than inventing a
  screen (recorded in STATUS.md).
- Row recipe: `.menu` list in one card, rows 64 px min, icon 24 in primary,
  title 17/700, description 15/500 on one line (wraps instead of being cut when
  it does not fit), chevron. Keluar uses the danger colour for icon and title
  (a problem/exit action, red only for it; it opens a confirmation).
- Router: `titleKey` may be a function of the route, so each sub-page has its own
  document title.

## B. Semantic tokens

`lib/tokens.js` moves every palette-dependent value into `PALETTE[p][mode]`:
`primary, onPrimary, tint, surface, surface2, bg, border, shadowRgb, heroA, heroB,
heroBlob, heroSub, brandInk, ic1, ic2`, plus `NAV[p]` (mode-independent because
the pill is always dark): `pill, pillDark (rgb triplets), indicator, onIndicator,
ic1, ic2`. `SHARED[mode]` keeps text, status and amber values. CSS mirrors them
as variables in the `:root[data-palette][data-theme]` blocks; gate 6 checks both
files agree and every pair's contrast.

Values (Violet is the old value set, unchanged):

| palette/mode | surface | raised | bg | border | tint | hero A→B | blob | ic1/ic2 |
|---|---|---|---|---|---|---|---|---|
| violet light | #F5F0FF | #FFFFFF | #FFFFFF | #E5E7EB | #EDE9FE | #5B21B6→#2E1065 | #A78BFA | #A78BFA/#5B21B6 |
| violet dark | #1A1033 | #221544 | #060510 | #3B2F5C | #2A1B4E | same | same | #7C3AED/#DDD6FE |
| navy light | #F0F6FF | #FFFFFF | #FFFFFF | #E5E7EB | #DBEAFE | #1E3A5F→#0F1F35 | #93C5FD | #93C5FD/#1E3A5F |
| navy dark | #0F1A2E | #16243D | #050A14 | #2A3A55 | #172554 | same | same | #2563EB/#DBEAFE |
| contrast light | #F3F4F6 | #FFFFFF | #FFFFFF | #E5E7EB | #E5E7EB | #111827→#000000 | #6B7280 | #9CA3AF/#111827 |
| contrast dark | #111827 | #1F2937 | #030712 | #4B5563 | #374151 | #1F2937→#030712 | #6B7280 | #6B7280/#F9FAFB |

Nav: violet pill 26,16,51 / dark 34,21,68, indicator #46335E, label #E8DEF8
(8.56:1); navy 15,26,46 / 22,36,61, #1E3A5F, #DBEAFE (9.43:1); contrast
17,24,39 / 31,41,55, #374151, #F9FAFB (9.86:1). Halloween keeps its seasonal
indicator #54331A and the pill alpha 0.65 over the palette's pill colour.

Icons: `components/icon-shapes.js` holds the geometry of the final files
(`assets/icons/<name>.svg` and `halloween/<name>.svg`) with a slot per shape. The
light and dark files share one geometry with two slots; Halloween adds a third.
`components/trade-icon.js` and the nav draw inline SVG with `fill="var(--ic-1)"`
etc. A unit test re-reads every asset file and checks the module carries exactly
its geometry and that each file's colours map onto the Violet token values, so the
files stay the source and the Violet look is pixel-identical. Halloween slot 1 =
the palette's light tint (#EDE9FE in Violet, as in the file), slots 2/3 = the
seasonal #F97316 / #FEF08A. Inactive nav icons stay the grey outline files (no
brand colour in them).

Swatches on Settings read their colour from `PALETTE` (inline style), not CSS.

## C. Halloween hero

- `:root[data-halloween="on"] .home-hero`: background = a night gradient from the
  palette's hero B colour to near-black with a pumpkin-orange radial glow at the
  bottom-left; the blob becomes an orange "harvest moon" glow (radial gradient of
  `--hw-glow-a` #F97316 / `--hw-glow-b` #FACC15). Text stays white (contrast
  measured on the darkest and lightest point of the gradient under the text).
- Characters in the hero: the existing cobweb (top-left) + one bat flock under
  the CTA on the left (`bat()`), never over the h2, the CTA or the photo.
  `[data-halloween="off"]` removes the treatment (CSS selector only applies when
  on; nothing seasonal is rendered when off).
- The empty-state stage (`stage()`) drew all six characters in one region; it
  now draws two (ghost + cobweb, the empty-state and main-card homes in
  design.md). The other characters keep their own homes.
- A browser check walks every route with Halloween on: each `.hw` element must
  not intersect any visible text node box, button, link, price, `.warn*` or the
  hero photo; its top must be >= 1 px below the viewport top (scrolled to 0);
  at most 2 `.hw` per region. With Halloween off: zero `.hw`, zero `halloween/`
  icon, no seasonal hero background.

## D. Density walk

The browser walk measures each main route (both roles) at 390 x 844: page height,
number of top-level blocks, filled buttons, DEMO badges. Screens over ~2 screens
with several unrelated content blocks are candidates; the decision per screen is
written in STATUS.md together with the 17-mistake assessment.

## Verification

- New `tests/design-audit.test.mjs` (node --test): index order and rows, sub-page
  content equals the old component output, summaries, tokens/contrast per
  palette, icon geometry = asset files, no violet literal outside token blocks,
  Halloween off = no seasonal node.
- `tests/browser-check.mjs`: account sub-pages in the route matrix; a new section
  for palettes x modes (computed colours of hero, tile icon, nav indicator differ
  per palette and equal the tokens), Account height before/after, Halloween
  placement and the off check, 360 / 390 / 412 x id / en x light / dark.
