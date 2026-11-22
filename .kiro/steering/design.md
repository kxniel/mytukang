# Design — MyTukang (Direction C "Rumah")

Sources: the drawn mockups in `mockup/directions/c-full/`, `docs/direction-c-feature-map.md`
(placement §4, tokens and contrast §8, writing §11), and the owner decisions of 21 Nov 2026
(spec `.kiro/specs/direction-c-implementation/`). Precedence when sources conflict: Keputusan
Final > the accessibility floors below > the drawn mockups > the feature map prose. Where an
exact string differs between this file and a drawn mockup, the mockup string wins.

## Identity
- Four appearances (palette brief, 22 Nov 2026): Biru (light, the standard brand colour, listed
  first), Hijau (light), Gelap (dark, blue-based) and Kostum Halloween (dark violet). Flat and
  solid. No gradients except the welcome face's brand field (one per appearance, `--field-1` to
  `--field-2`), no glass or frosted surfaces, no stock photos, no decoration without a job.
  Pumpkin orange #F97316 lives only in the house and costume artwork, never as UI brand.
- Three elements only MyTukang has: the house as the owner's menu (labelled pins plus the plain
  2x3 trade list under it), the mini-house glyph on job surfaces (which part of the house the job
  is), and the resident characters (the ginger house cat by day; the same house haunted in Kostum
  Halloween).
- Renovasi is reached from "Posting Paket" only, never from a part of the house.

## Tokens
- Source of truth is code: `lib/tokens.js`, mirrored in `css/app.css`, test-enforced
  (design-audit R5). This file lists the same values (token table, added with the tokens) but is
  not itself test-enforced.
- Appearance has eight states: Biru, Hijau, Gelap and Kostum Halloween, each with Kontras tinggi
  on or off. Kontras tinggi has four token sets, one per appearance. A first run with no saved
  choice selects Kostum Halloween; picking Biru, Hijau or Gelap turns Halloween off. A saved
  "terang" (the retired cream/terracotta) reads and is rewritten as "biru". Every new pair is
  measured with `lib/contrast.js` and recorded here and in the PR.
- Radius: 999 (pills: buttons, chips, tags, nav items, pins) / 24 (surfaces) / 12 (items inside a
  surface) / 50% (people and round icons only).
- Type: 28 / 20 / 17 / 16 / 15 / 14 / 12 px. Body 16px/1.5 weight 500. Headings, buttons, prices
  and names Plus Jakarta Sans 700; body Inter 500.
- Spacing: 4 / 8 / 12 / 16 / 24.

## Token table (mirrors `lib/tokens.js`; measured with `lib/contrast.js`, palette brief 22 Nov 2026)

| Token | Biru | Biru + Kontras tinggi | Hijau | Hijau + Kontras tinggi | Gelap | Gelap + Kontras tinggi | Kostum Halloween | Kostum Halloween + Kontras tinggi |
|---|---|---|---|---|---|---|---|---|
| `--bg` | #F2F7FC | #F7FBFE | #F3FAF3 | #F8FCF8 | #0D1622 | #060B12 | #120E1C | #0A0714 |
| `--sheet` | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #152232 | #0D1622 | #1E1833 | #150F24 |
| `--sunk` | #E3EEF7 | #EAF2F9 | #E2F2E2 | #EAF4EA | #1C2C40 | #152232 | #292040 | #1E1833 |
| `--line` | #C3D5E6 | #54687C | #BFDDBF | #4E6853 | #2C405A | #64809E | #3E3160 | #7E6CA8 |
| `--edge` | #708BA2 | #43586C | #6F9174 | #3D5542 | #64809E | #8FA9C4 | #7E6CA8 | #A08CC4 |
| `--text` | #0F2233 | #000000 | #14231A | #000000 | #EAF3FB | #FFFFFF | #F4F1FA | #FFFFFF |
| `--meta` | #3E4E5E | #22303E | #425349 | #1E2B21 | #B9CCDE | #DCE9F5 | #CFC6E6 | #E6DFF5 |
| `--brand` | #005BAA | #00509A | #00850E | #00770D | #5EB1EF | #8CC6F5 | #8B5CF6 | #A78BFA |
| `--brand-text` | #00509A | #003E78 | #00680B | #005C0A | #8CC6F5 | #A9D4F8 | #C4B5FD | #C4B5FD |
| `--on-brand` | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #0A141F | #000000 | #13092A | #000000 |
| `--brand-soft` | #DCEBF7 | #DCEBF7 | #DFF5E2 | #DFF5E2 | #17344E | #17344E | #2E2450 | #2E2450 |
| `--ok` | #14532D | #0B3B1F | #14532D | #0B3B1F | #86EFAC | #A7F3C0 | #86EFAC | #A7F3C0 |
| `--ok-bg` | #DCFCE7 | #DCFCE7 | #DCFCE7 | #DCFCE7 | #0F2E1C | #0F2E1C | #0F2E1C | #0F2E1C |
| `--warn` | #78350F | #5C2808 | #78350F | #5C2808 | #FCD34D | #FDE68A | #FCD34D | #FDE68A |
| `--warn-bg` | #FEF3C7 | #FEF3C7 | #FEF3C7 | #FEF3C7 | #3A2A06 | #3A2A06 | #3A2A06 | #3A2A06 |
| `--bad` | #7F1D1D | #5F1414 | #7F1D1D | #5F1414 | #FCA5A5 | #FECACA | #FCA5A5 | #FECACA |
| `--bad-bg` | #FEE2E2 | #FEE2E2 | #FEE2E2 | #FEE2E2 | #3B1111 | #3B1111 | #3B1111 | #3B1111 |
| `--focus` | #005BAA | #003E78 | #00680B | #005C0A | #8CC6F5 | #A9D4F8 | #C4B5FD | #C4B5FD |
| `--ic-1` | #9CC8EC | #9CC8EC | #8FD694 | #8FD694 | #2A4A6B | #2A4A6B | #DDD0FA | #DDD0FA |
| `--ic-2` | #005BAA | #00509A | #00AA13 | #00770D | #5EB1EF | #8CC6F5 | #8B5CF6 | #A78BFA |

Lowest measured ratio per text class (floor in brackets):

| State | body [7] | meta [7] | link [4.5] | tag / avatar [4.5] | button [4.5] | control edge [3] |
|---|---|---|---|---|---|---|
| Biru | 13.75 | 7.26 | 7.45 | 6.60 | 6.82 | 3.02 |
| Biru + Kontras tinggi | 18.56 | 11.89 | 10.29 | 8.80 | 8.03 | 6.51 |
| Hijau | 14.03 | 7.02 | 6.62 | 6.12 | 4.81 | 3.01 |
| Hijau + Kontras tinggi | 18.62 | 13.09 | 7.99 | 7.21 | 5.76 | 7.22 |
| Gelap | 12.61 | 8.59 | 8.80 | 7.02 | 7.95 | 3.45 |
| Gelap + Kontras tinggi | 16.07 | 13.02 | 11.65 | 8.21 | 11.51 | 6.61 |
| Kostum Halloween | 13.68 | 9.36 | 9.22 | 7.66 | 4.50 | 3.34 |
| Kostum Halloween + Kontras tinggi | 17.02 | 13.16 | 10.10 | 7.66 | 7.71 | 5.70 |

Nav and order badges: white on `#B91C1C` (6.47:1) in every state. The sets are the palette brief's values except six floor nudges (recorded in `lib/tokens.js`): Biru `--meta` #46586A -> #3E4E5E and `--edge` #7A97B0 -> #708BA2; Hijau `--meta` #43544A -> #425349, `--edge` #75997A -> #6F9174, `--brand-text`/`--focus` #00700C -> #00680B; Kostum Halloween `--on-brand` #170B33 -> #13092A. The night Kontras tinggi `--warn-bg`/`--bad-bg` keep the dark washes (#3A2A06 / #3B1111): the brief's #FEF3C7 / #FEE2E2 under #FDE68A / #FECACA text measure 1.11 / 1.18.

Welcome field (white text on the gradient, measured at the wordmark and headline, 360 / 390 px): Biru 6.23, Hijau 3.07 (large text only), Gelap 14.28, Kostum Halloween 8.46.

## Shell
- Header on tab roots: the mark, one DEMO marker, the avatar (48px) to Akun. Pushed screens: back
  (48px), title, DEMO. Before login, on the phone and OTP steps: the mark, DEMO and the "ID" language chip. The welcome face has no header: its own top row (language pill left, Bantuan right, nothing in the top centre) and its one DEMO marker in the small print. No character in
  the header.
- The DEMO marker is one per screen. After login it is a real button (hit area at least 48x48 on
  a real padded box) that opens the demo panel. The panel carries SIMULASI and holds every demo
  control (mediator actions, payout-failure toggle, simulated replies, the demo tukang picker,
  ledger, idempotency keys, audit log, sanction simulators). No user screen renders a demo control.
- Navigation is docked at the bottom, solid, shown on tab roots only.
  - Owner: 3 tabs, Rumah / Pesanan / Chat (en: Home / Orders / Chat).
  - Worker: 3 tabs, Beranda / Pesanan / Chat (en: Home / Orders / Chat). Owner decision K-13
    (22 Nov 2026) merged Permintaan (direct bookings and the sent "Saya bisa" with their status)
    into the top of Beranda; it replaces the 4-tab line of Keputusan §3.5. `#/requests` opens Beranda.
  - Icon + text label on every tab; the active tab is a brand pill with on-brand text. Each tab
    keeps its full name in `aria-label` in the current language, with the badge count (e.g.
    "Pesanan, 1 baru" / "Orders, 1 new"). Badges only for active orders and unread messages.
- Akun (Account) opens from the header avatar. Earnings ("Penghasilan") and the leaderboard live
  in Akun.

## Language
- The app is bilingual, Indonesian and English. Every UI string exists in both `lib/i18n/id.js`
  and `lib/i18n/en.js` (labels, buttons, errors, status, placeholders, notifications). English
  mode shows no Indonesian text. Untranslated text is a blocking bug.
- Banned words (Keputusan §4.8): "terbaik", "dijamin 100%", "nomor satu", and "daftar sebagai"
  (one account holds both sides; never say "register as").

## DEMO and SIMULASI markers
- "DEMO": one marker per screen, in the header. Cards do not carry their own sample-data labels.
- "SIMULASI": every simulated flow (OTP, money held, KTP verification, payment, payout, the chat
  filter, the survey fee, the demo panel) carries a visible SIMULASI tag. Exact strings follow the
  drawn mockups, e.g. OTP "SIMULASI" with "kode OTP demo: 123456" and money held "Bukan escrow
  bank sungguhan. Di demo tidak ada uang yang berpindah."

## Halloween (Kostum Halloween)
- The same house, haunted: the residents each have one home on the drawn house (moon, bats over
  the chimney, ghost in the attic window, black cat on the roof, cobweb at the eave, pumpkin on
  the ground). In empty states they gather at the door. No resident appears anywhere the house is
  not drawn.
- Placement: never on (or overlapping) buttons, prices, warnings, text or faces; never touching
  the top edge; nothing in the header. Ratings stay functional stars. Functional colours (red
  problem, green success) never change into Halloween colours.

## Animation
- Exactly two, both disabled under `prefers-reduced-motion`:
  1. house pin press feedback;
  2. the ghost peeking from the attic of the drawn house, Kostum Halloween only, one slow cycle
     with a long pause.

## Accessibility (numbers to meet, in all eight appearance states)
- Contrast per text class: body text at least 7:1; meta text at least 7:1; link, tag and
  avatar-initial text at least 4.5:1; button labels at least 4.5:1; control edges at least 3:1.
- No text under 12px or under weight 500; opacity never below 100%.
- Every touch target at least 48x48px. Keyboard focus visible (2px outline in `--focus`).
- No horizontal overflow at 360 / 390 / 412px. Layout intact at 200% text: on the house, the pins
  hide and the plain list remains whenever text is large or pins would collide.
- The house pins are native links whose accessible name equals their plain-list item; tab order
  follows the list.
- Decorative images use empty alt; error messages use text, not colour alone.

## Verification loop (every design change)
- Screenshot every changed screen at 360, 390 and 412px in the eight appearance states, Indonesian
  and English, and compare with the matching mockup in `mockup/directions/shots-c/`. Fix
  differences before presenting a screen; never present a screen that was not checked.
- Measurable checks (`tests/c-check.mjs`): no horizontal overflow; zero console errors; no text
  under 12px or weight 500; per-class contrast; one DEMO per screen; 48x48 targets; no resident
  overlapping a control.
