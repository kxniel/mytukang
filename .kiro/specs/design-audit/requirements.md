# Design Audit: Requirements (Feature Spec, Requirements-First)

Sources: the project owner's design-audit brief (Tasks A-D), the owner's added
assessment criteria sent during the session (the 24-screen / one-main-action
principle, the 17 known design mistakes, the design.md measurable checks, the
surface glossary and the §4.8 banned words), `.kiro/steering/` (design.md,
product.md, structure.md, tech.md, testing.md), STATUS.md and
`docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, the governing
source).

Benchmark named in the brief: Android settings guidelines (frequent settings at
the top, one screen must not overwhelm, overflow on its own screen), super-app
profile teardowns (Gojek / Grab: the profile is an index of labelled rows, the
long tail one tap away) and Gojek's Asphalt design system (semantic tokens: when
the palette changes every surface follows; a component that keeps a hardcoded
brand colour is a defect). Density is acceptable only when structured and grouped.

Notes:
- The repo is English only. Words in quotes are UI strings; they live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- No Keputusan Final number or rule changes. No content is deleted: content only
  MOVES behind labelled rows and stays unchanged on its sub-page.
- Final constraint kept: E-25 "the leaderboard is SEPARATE from the profile: the
  profile shows only the badge + review rating". The "Peringkat tukang" row is a
  link to the separate board and shows no score.
- Where this brief and design.md differ, the brief is the newer owner decision
  for this session and design.md is updated to match (design.md is steering, not
  the Final): the nav active indicator, its label colour and the nav pill tint
  now follow the palette (the Violet values stay exactly the old fixed values).

## Task A — Account page becomes an index

### R1. Top of the Account page
1. THE SYSTEM SHALL keep at the top of `#/account`, in this order, the identity
   card (avatar, name, role, city) and the role-switch card.
2. The role-switch card and its confirmation sheet SHALL behave exactly as before
   (the role-switch regression stays green).

### R2. One menu index of labelled rows
1. Below the role-switch card THE SYSTEM SHALL show ONE menu index; each row has
   an icon, a title, a one-line description and a chevron, and is at least 48 px
   tall.
2. Row order: Pengaturan FIRST, then Peringkat tukang, Riwayat pekerjaan, Rating
   yang saya berikan, Reputasi saya, Tentang MyTukang, Akun & keamanan (phone
   number, session), and Keluar LAST.
3. Rows that exist only in tukang mode (Penghasilan, already in Akun; the tukang's
   work profile) keep the relative order of R2.2: Penghasilan right after
   Pengaturan, the work profile after Reputasi saya.
4. Keluar opens the existing logout confirmation sheet naming the account.

### R3. Long tail on sub-pages, summaries on the rows
1. Riwayat pekerjaan, Rating yang saya berikan and the Reputasi detail SHALL move
   to their own sub-pages reached from those rows. Tentang MyTukang and Akun &
   keamanan also get their own sub-page (one row recipe for every row).
2. Each row SHALL show a one-line summary computed from the same data as its
   sub-page (for example "6 pekerjaan selesai", "rata-rata 4,7").
3. The full content SHALL remain reachable and unchanged on the sub-pages (same
   components, same text, same SIMULASI labels). Each sub-page has a back link to
   Akun.
4. In tukang mode, the tukang's own content (demo profile picker, work, role
   ladder, team, verification, portfolio and references) moves to sub-pages too.

### R4. Size target
1. At 390 x 844 the index page SHALL be about 1.5 screens (1,300 px or less), with
   the Pengaturan row fully visible in the first viewport.
2. The page height before and after SHALL be measured in a browser and reported
   (both roles).

## Task B — Theme consistency (semantic tokens)

### R5. Every accent surface follows the palette
1. The Beranda hero banner, the category tiles (including the trade icon fills),
   the bottom-nav active indicator (indicator, active icon, active label, pill
   tint) and every accent surface (cards' tint, shadows, Penghasilan hero, photo
   flags, palette swatches) SHALL consume palette tokens.
2. Switching palette (violet / navy / high-contrast) SHALL recolour them in BOTH
   light and dark mode.
3. No hardcoded violet value SHALL remain in app CSS/JS/HTML outside the token
   definitions and the logo image assets. The final icon SVG files stay as the
   source of the geometry; the app draws their shapes inline with token fills.
4. Every new token pair SHALL be measured with `lib/contrast.js`: main text on
   every surface >= 7:1, button labels >= 7:1, muted >= 4.5:1, nav active label
   >= 7:1 on its indicator.

## Task C — Halloween presence

### R6. Seasonal Home, plain otherwise
1. WHEN Halloween is ON THE SYSTEM SHALL give the Beranda hero a seasonal
   treatment (night colours + a pumpkin-orange moon glow, from tokens) in addition
   to the existing decorations, so Home reads as seasonal at a glance.
2. Placement rules on every screen: a Halloween element never covers text,
   buttons, prices, warnings or faces (the hero photo); never touches the top edge
   of the screen or the status bar; at most 2 characters per screen region (a
   region = the header or one top-level block of the screen).
3. WHEN Halloween is OFF THE SYSTEM SHALL render zero seasonal elements anywhere
   (no `.hw` node, no Halloween icon variant, no seasonal hero treatment).

## Task D — Whole-app density walk

### R7. Walk every main route
1. Every main route SHALL be walked once (both roles). Any other screen that is
   still a multi-block content dump gets the index treatment, or is recorded in
   STATUS.md with the written reason it stays as it is.
2. The walk SHALL also assess each screen against the project's own principles:
   24 screens with ONE main action per screen, and the 17 known design mistakes:
   (1) too many accent colours on one screen; (2) primary button not
   distinguishable from secondary; (3) bottom navigation with more than 4 items;
   (4) nav icons without a clear active state; (5) English left on Indonesian
   screens or Indonesian leaking into English mode; (6) prices without date and
   source; (7) unlabelled simulations; (8) long typing-heavy forms; (9)
   uncompressed photos; (10) heavy animations that lag cheap phones; (11)
   pop-ups/banners covering main content; (12) red used for neutral things; (13)
   ratings without the completed-job count; (14) distance not shown, only city;
   (15) cancel and confirm buttons side by side in the same colour; (16) thin type
   below weight 500 or faded text; (17) amber over a large area.
3. STATUS.md SHALL list which of the 17 mistakes, if any, this session still found
   in the app.

## Cross-cutting

### R8. Copy
1. New copy for index rows and sub-pages SHALL exist in id and en, use the surface
   glossary (`components/summary-card.js`, explained by `explainLayers()`), and
   SHALL NOT contain the §4.8 banned words ("terbaik", "dijamin 100%", "nomor
   satu") or "best" as a label.

### R9. Measurable checks on everything touched (design.md)
1. One primary (filled) button per screen; one DEMO badge per screen; no visible
   text under 12 px or under weight 500; no Halloween element over a button,
   price or warning; no horizontal overflow at 360 / 390 / 412 px; zero console
   errors.
2. Verified at 360, 390 and 412 px, in Indonesian and English, light and dark,
   across all three palettes.
3. The role-switch regression, `node --test` and `node tests/smoke.mjs` stay
   green. Tests that encoded the old layout are pointed at the new location of
   the same content, and the change is recorded in STATUS.md.
4. STATUS.md updated; one commit set on a new branch; a PR opened, not merged.
