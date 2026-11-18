# Midnight Violet rebuild — design

Tokens, type, layout and Halloween rules: `.kiro/steering/design.md`.

## Modules
- `lib/tokens.js` mirrors the CSS variables; `lib/contrast.js` computes WCAG
  ratios; `tests/gates.test.mjs` asserts CSS and tokens agree and every pair
  meets its target.
- `lib/theme.js`: mode, palette, Halloween toggle → `data-theme`,
  `data-palette`, `data-halloween` on `<html>` (also set pre-paint in `index.html`).
- `lib/search.js` (pure): `searchTukang`, `rankNearby`, `mainTrade`, `inTrade`.
  `data/trades.js`: the 6 core trades mapped to catalog skills.
- `lib/booking.js`: pure `quote`, `nextWorkDay`, `makeBooking`; localStorage
  helpers `saveBooking`, `getBookings`, `activeBookingCount`.
  Escrow invariant: held + released = deposit, never negative.
- `components/icons.js` + `lucide.js`: Lucide v1.75.0 inner SVG, hand-made
  filled variants for the nav icons.
- `components/halloween.js`: the six details, peeking variants, the empty
  stage and rating pumpkins; each returns "" when Halloween is off.
- `components/sheet.js`: confirmation bottom sheet.

## Routes
`#/home #/search #/orders #/chat #/account #/settings #/worker/<id>
#/book/<id> #/booking/<id>`; `#/profile` → `#/account`. Detail routes map to
a nav tab for the active state. Pages export `render(route)`, optional
`mount(root, rerender, route)` and `hasCta` (sticky bottom action).

## Decisions
- Dark Violet button label `#030712` (7.40:1) instead of `#111827` (6.52:1).
- Navy/High contrast tints (not in the brief) chosen for ≥7:1 primary-on-tint
  in light mode.
- Meta text 15px where the brief lists 14 and 15.
- Booking date defaults to the next working day; the date and slot picker is
  a later screen. Held amount = 100% of the agreed total (`BOOKING` in
  `lib/config.js`, demo proposal).
- The search placeholder is an overlay label so it can wrap at 320px.
- Worker mode keeps the customer nav this session (worker nav is Step 4).
