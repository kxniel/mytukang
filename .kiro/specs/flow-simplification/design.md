# Flow Simplification (P11): Design

## 1. One decision per screen (R1)

### Booking confirmation (`pages/book.js`)
- Default view: back link, title, the one question line, the holiday notice
  when it applies, the Scope card (summary + detail with the price rows),
  the fixed §3.7 block, the no-DP line, ONE SIMULASI line, the sticky
  "Ya, pesan" bar.
- "Tawar harga" becomes a tonal link to `#/book/<id>?…&step=offer` (same
  query, so the job / date stays). The offer screen (`offerView`) shows the
  title, one lead line (median, allowed range), the amount field and ONE
  primary button "Pakai harga ini"; it returns to the confirmation with the
  offer applied. Bounds and storage are unchanged (`offerBounds`, the
  module-level `offer`).

### Order screen (`pages/booking.js`)
- `decisionOf(o)` (pure, exported for tests) returns the one decision of the
  state: `ended` | `owner` (homeowner approval) | `tukang` (simulated tukang
  approval) | `deposit` | `change` (a change order that waits for the
  homeowner: noted, proposed by the tukang, or approved and not funded) |
  `work`.
- Default view: head, state tag, Scope summary card, the decision card.
- `moreLayer(o)`: one closed `<details>` "Pilihan lain" holding the money rows
  + money-screen link (after the deposit), the change-order card (list and the
  SIMULASI proposal form), and the cancel button + sheet. The chat link stays
  visible as tonal navigation. "Minta dijelaskan manusia" stays a text link on
  the approval card: it is the way out of that same decision (product.md
  "Scope of Work").
- Before both approvals the deposit card stays under the approval as the
  locked next step (button disabled, product.md / design.md screen 14); it is
  not a decision.
- Gate card, owner step: `quiz` state keeps the answers; the form shows the
  first unanswered question (`n of 3`). Choosing an option stores it and
  re-renders the next question. After the third answer the approve button
  shows with a "change answers" link. `approveOwnerNow` validates as before;
  a wrong answer clears that answer and shows that question with
  `gate.why.<id>`.
- Gate card, tukang step: the due line + the SIMULASI approve button.

### Money screen (`pages/escrow.js`)
- Default view: title + SIMULASI label + the escrow SIMULASI line, the success
  card when just paid, ONE decision card (deposit pay, or the next stage to
  fund), the chat link when there is no money decision.
- `<details>` "Rincian uang": status steps + money rows, stage list,
  ledger, audit log. The cash warning (A-04) stays its own closed layer under
  it, as before (it is the warning shown before the cash choice). The screen stays a detail screen
  (`detailScreen`): terms explained under the title.

### Chat (`pages/chat.js`)
- Thread: head card (name, skill, date, phone hidden line, state tag), the
  pinned Scope card (summary + one-tap detail), the fixed §3.7 block, the
  SIMULASI filter line, messages, the SIMULASI reply button, the composer.
  The repeated `chat.note` line is removed from the list view.

## 2. Scope summary (R2)
`scopeLines(s)` returns three lines: `sum.what` (the job and its size),
`sum.total` (total price), `sum.finish` (end date · number of work days; new
key, "Selesai" / "Done by"). Deposit, team and start time stay in the 11
parts and on the decision cards. `summaryCard` (posting) keeps its own 5-line
limit; it is not a Scope view.

## 3. Surface glossary (R3)
- `components/summary-card.js`: `DETAIL_TERMS` (the 5 role-clarity terms) and
  `SURFACE_TERMS` (the 7 ratified terms); `TERMS = { ...DETAIL_TERMS,
  ...SURFACE_TERMS }`. Patterns match the id and en wording:
  payout `payouts?`; strike `strikes?`; change order `change orders?`
  (the id title is "Perubahan resmi (change order)"); Job Perdana `job perdana`,
  `first job`; Penilaian Pemilik `penilaian pemilik`, `homeowner
  assessment`; Dana Darurat `dana darurat`, `emergency fund`; lampu tarif
  `lampu tarif`, `rate light`.
- `explainLayers(html)`: terms already explained on the screen
  (`data-plain="k"`) are skipped; then the default view is scanned: for each
  term whose first appearance is outside every `<details>`, the explanation
  is inserted right after the top-level block that contains it; then the
  detail layers as before. A small tag tokenizer (void and self-closing tags
  aware) finds the block end.
- i18n `plain.<key>` for the seven new keys (id text exactly as ratified; en
  a faithful translation). UI wording per R3.4.

## 4. Mockup alignment (R5)
- Material step: the screen opens with the job photo when one exists (the
  posting photo), like the mockup's Estimasi; each tier row leads with the
  mockup's neutral tier avatar (a 40 px round tint disc with the tier
  initial) instead of the drawn dot-square picture. Tokens unchanged.
- `mockup/README.md`: the Stories row is "up to 8 tukang whose status is
  Tersedia today" (JK-04 has three states; "active" reads as Bekerja).
- `mockup/assets/icons/SYSTEM.md` "Nav toggle" -> "Nav state" with the
  design.md wording (56 x 32 tonal indicator, 600 active label / 500 inactive,
  filled vs outline shape).
- Other divergences found in the walk are listed in STATUS.md; those that need
  a token change are reported, not fixed.

## 5. Lazy loading (R6)
- `lib/router.js`: `PAGES` maps a route to a loader `() => import(...)`;
  `loaded` caches modules. `render()` stays synchronous when the page and the
  active dictionary are loaded; otherwise it loads them and renders after
  (returns the promise). `preload()` loads every page and both dictionaries
  (tests and the service worker warm-up). The nav-badge helpers
  (`sweepOrders`, `activeBookingCount`, `unreadCount`, `getPosts`) move to
  `lib/session.js`, loaded only when a session exists, so the login screen
  does not download the order modules.
- `lib/i18n.js`: dictionaries load with `import()`; the active one is loaded
  by top-level await, so `t()` stays synchronous for every importer.
  `ensureLang(l)` loads another one; `setLang` returns that promise. `t()`
  falls back to the key only if the dictionary is missing (never in
  practice: the router awaits it).
- `sw.js`: precache list keeps every module (now also `lib/session.js`);
  cache version bump. Offline: all modules are in the cache after the first
  visit.
- Tests: the suites that import the router call `await R.preload()` once
  after import (no assertion changes).
- `lib/app.js` registers the service worker at once when the window has
  already loaded: the module graph (top-level await) can finish after the
  "load" event, and the listener would never fire.

## 6. Tests
- Units (`tests/flow-simplification.test.mjs`): `decisionOf` order; one
  primary button per booking / chat screen (id + en, every order state); the
  quiz shows one question at a time; the Scope summary has 3 lines and the
  detail one tap away on book, order and chat; every glossary term on a
  surface is explained on the same screen (id + en, both roles); the seven
  ratified id texts are exact; lazy router: `parseHash` unchanged, `preload`
  loads every route.
- Gate RC-1 keeps the 5 role-clarity terms out of default views and checks
  the explanation of all 12.
- Browser check: the new screens join the 360 / 390 / 412 matrix and the
  role-switch walk; JS bytes per route are measured.
