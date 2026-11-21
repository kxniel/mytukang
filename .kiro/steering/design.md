# Design — MyTukang (Direction C "Rumah")

Sources: the drawn mockups in `mockup/directions/c-full/`, `docs/direction-c-feature-map.md`
(placement §4, tokens and contrast §8, writing §11), and the owner decisions of 21 Nov 2026
(spec `.kiro/specs/direction-c-implementation/`). Precedence when sources conflict: Keputusan
Final > the accessibility floors below > the drawn mockups > the feature map prose. Where an
exact string differs between this file and a drawn mockup, the mockup string wins.

## Identity
- Cream and terracotta, flat and solid. No gradients, no glass or frosted surfaces, no stock
  photos, no decoration without a job.
- Three elements only MyTukang has: the house as the owner's menu (labelled pins plus the plain
  2x3 trade list under it), the mini-house glyph on job surfaces (which part of the house the job
  is), and the resident characters (the ginger house cat by day; the same house haunted in Kostum
  Halloween).
- Renovasi is reached from "Posting Paket" only, never from a part of the house.

## Tokens
- Source of truth is code: `lib/tokens.js`, mirrored in `css/app.css`, test-enforced
  (design-audit R5). This file lists the same values (token table, added with the tokens) but is
  not itself test-enforced.
- Appearance has six states: Terang, Gelap and Kostum Halloween, each with Kontras tinggi on or
  off. Kontras tinggi has three token sets, one per appearance. A first run with no saved choice
  selects Kostum Halloween; picking Terang or Gelap turns Halloween off. Every new pair is
  measured with `lib/contrast.js` and recorded here and in the PR.
- Radius: 999 (pills: buttons, chips, tags, nav items, pins) / 24 (surfaces) / 12 (items inside a
  surface) / 50% (people and round icons only).
- Type: 28 / 20 / 17 / 16 / 15 / 14 / 12 px. Body 16px/1.5 weight 500. Headings, buttons, prices
  and names Plus Jakarta Sans 700; body Inter 500.
- Spacing: 4 / 8 / 12 / 16 / 24.

## Token table (mirrors `lib/tokens.js`; measured with `lib/contrast.js`, 21 Nov 2026)

| Token | Terang | Terang + Kontras tinggi | Gelap | Gelap + Kontras tinggi | Kostum Halloween | Kostum Halloween + Kontras tinggi |
|---|---|---|---|---|---|---|
| `--bg` | #F6EEE1 | #FBF6EE | #17120F | #000000 | #130E0C | #0A0706 |
| `--sheet` | #FFFFFF | #FFFFFF | #211A16 | #120E0C | #1E1714 | #15100E |
| `--sunk` | #EDE2D1 | #F1E8DA | #2A221D | #1C1613 | #271E1A | #1E1714 |
| `--line` | #D3C2A9 | #6B5B47 | #3D322A | #8F7D69 | #3A2E26 | #8A7866 |
| `--edge` | #927E62 | #5A4A38 | #8A7764 | #B8A58F | #7A6858 | #A8957F |
| `--text` | #1F1A17 | #000000 | #F6EEE1 | #FFFFFF | #F8F1E7 | #FFFFFF |
| `--meta` | #4E4741 | #2B2520 | #D5C9BA | #EDE4D8 | #CFC3B4 | #E9E0D4 |
| `--brand` | #A3461F | #8A3A18 | #E8875A | #F4A37C | #F97316 | #FB923C |
| `--brand-text` | #8A3A18 | #6E2E12 | #EE9A70 | #F7B796 | #FB923C | #FDBA74 |
| `--on-brand` | #FFFFFF | #FFFFFF | #1F1A17 | #000000 | #1A0D03 | #000000 |
| `--brand-soft` | #F6E3D6 | #F6E3D6 | #3A2519 | #3A2519 | #3A2414 | #3A2414 |
| `--ok` | #14532D | #0B3B1F | #86EFAC | #A7F3C0 | #86EFAC | #A7F3C0 |
| `--ok-bg` | #DCFCE7 | #DCFCE7 | #0F2E1C | #0F2E1C | #0F2E1C | #0F2E1C |
| `--warn` | #78350F | #5C2808 | #FCD34D | #FDE68A | #FCD34D | #FDE68A |
| `--warn-bg` | #FEF3C7 | #FEF3C7 | #3A2A06 | #3A2A06 | #3A2A06 | #3A2A06 |
| `--bad` | #7F1D1D | #5F1414 | #FCA5A5 | #FECACA | #FCA5A5 | #FECACA |
| `--bad-bg` | #FEE2E2 | #FEE2E2 | #3B1111 | #3B1111 | #3B1111 | #3B1111 |
| `--focus` | #A3461F | #6E2E12 | #EE9A70 | #F7B796 | #FB923C | #FDBA74 |
| `--ic-1` | #E9A47E | #E9A47E | #5A3A28 | #5A3A28 | #FED7AA | #FED7AA |
| `--ic-2` | #A3461F | #8A3A18 | #E8875A | #F4A37C | #F97316 | #FB923C |

Lowest measured ratio per text class (floor in brackets):

| State | body [7] | meta [7] | link [4.5] | tag / avatar [4.5] | button [4.5] | control edge [3] |
|---|---|---|---|---|---|---|
| Terang | 13.46 | 7.13 | 6.76 | 6.25 | 6.08 | 3.05 |
| Terang + Kontras tinggi | 17.30 | 12.46 | 9.46 | 8.18 | 7.78 | 7.00 |
| Gelap | 13.56 | 9.59 | 7.75 | 6.51 | 6.60 | 3.65 |
| Gelap + Kontras tinggi | 17.89 | 14.22 | 11.12 | 8.34 | 10.38 | 7.51 |
| Kostum Halloween | 14.55 | 9.42 | 7.81 | 6.43 | 6.79 | 3.07 |
| Kostum Halloween + Kontras tinggi | 17.68 | 13.53 | 11.19 | 8.63 | 9.28 | 6.12 |

Nav and order badges: white on `#B91C1C` (6.47:1) in every state. Terang and Kostum Halloween are the mockup values (no token needed deepening); Gelap and the three Kontras tinggi sets are new.

## Shell
- Header on tab roots: the mark, one DEMO marker, the avatar (48px) to Akun. Pushed screens: back
  (48px), title, DEMO. Before login: the mark, DEMO and the "ID" language chip. No character in
  the header.
- The DEMO marker is one per screen. After login it is a real button (hit area at least 48x48 on
  a real padded box) that opens the demo panel. The panel carries SIMULASI and holds every demo
  control (mediator actions, payout-failure toggle, simulated replies, the demo tukang picker,
  ledger, idempotency keys, audit log, sanction simulators). No user screen renders a demo control.
- Navigation is docked at the bottom, solid, shown on tab roots only.
  - Owner: 3 tabs, Rumah / Pesanan / Chat (en: Home / Orders / Chat).
  - Worker (Keputusan §3.5): 4 tabs, Beranda / Permintaan / Pesanan / Chat (en: Home / Requests /
    Orders / Chat).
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

## Accessibility (numbers to meet, in all six appearance states)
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
- Screenshot every changed screen at 360, 390 and 412px in the six appearance states, Indonesian
  and English, and compare with the matching mockup in `mockup/directions/shots-c/`. Fix
  differences before presenting a screen; never present a screen that was not checked.
- Measurable checks (`tests/c-check.mjs`): no horizontal overflow; zero console errors; no text
  under 12px or weight 500; per-class contrast; one DEMO per screen; 48x48 targets; no resident
  overlapping a control.
