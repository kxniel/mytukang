# Role Clarity (combined fix session): Requirements (Feature Spec, Requirements-First)

Sources: the owner's direct orders after testing the live app, `.kiro/steering/`
(design.md "Navigation", "Component recipes", "Accessibility", "Imagery and
copy"; product.md "Scope of Work (contract)"; structure.md "Rules"; tech.md
"Tests"), STATUS.md, `lib/store.js` and every module that stores per-user state
(`lib/posting.js`, `lib/booking.js`, `lib/order.js`, `lib/chat.js`,
`lib/interest.js`, `lib/availability.js`, `lib/notify.js`), `lib/router.js`,
`pages/post.js`, `pages/book.js`, `pages/booking.js`, `components/scope-card.js`,
`components/ahsp-card.js`, `css/app.css`.

Notes:
- There is no `AGENTS.md` in the repo, and no file in the repo has a section
  called "Standar ukuran mobile" (searched the whole tree and all git history).
  The sizing numbers in section D come from the owner's order itself; they
  agree with design.md "Accessibility" and "Navigation".
- The repo is English only. Words in quotes are UI strings and live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- This is a bug-fix and simplification session. No new feature, no new money
  rule, no new route. Nothing on screen is deleted: detail moves one tap deeper.

## A. Role isolation (bug fix, highest priority)

The bug: one phone has one account with two roles (homeowner, tukang). Today all
per-user state lives in one shared store, so tukang mode lists the homeowner's
own bookings in Pesanan, the homeowner's own job posts in Permintaan, the
homeowner's chats in Chat, and the nav badges count the homeowner's items.

- A1. Every per-user state collection is scoped by the active role:
  job posts (`jobPosts`), the posting draft (`postDraft`), orders and bookings
  (`bookings`), chats (`chats`), interest lists ("Saya bisa", `interest`),
  not-a-fit marks ("Tidak cocok", `notAFit`), availability status (the Libur
  switch, `availability`) and in-app notifications (`notifications`, the
  source of the Pesanan notices).
- A2. An item created while role A is active is never returned by any list
  or lookup of role B (for every collection in A1).
- A3. Badge counts: the Pesanan badge counts only the active role's open
  orders (plus, for the homeowner, the active role's published jobs); the Chat
  badge counts only unread messages in the active role's threads, read from
  that role's side. Switching roles never shows the other role's count.
- A4. Switching roles back and forth (any number of times) never loses or
  changes either role's items.
- A5. Shared by design (one value for both roles, named here so nobody scopes
  them by mistake): account identity (`accounts`, `session`, `otp`, the role
  itself, and the account's tukang profile with its reputation: `profileTukang`,
  `demoJobs`), language (`lang`), theme (`theme`, `palette`), Halloween toggle
  (`halloween`).
- A6. Migration: data stored before this change (unscoped keys) is moved, once,
  to the role that created it, without losing any item:
  - `jobPosts`, `postDraft`, `bookings`, `chats`, `notifications`: homeowner
    (only the homeowner posts and books; chats and notifications belong to an
    order, and every order was booked by the homeowner).
  - `notAFit`, `availability`: tukang (only set on tukang-mode screens).
  - `interest`: an entry is tukang-made when it is the only entry for its job
    with that exact time and its tukang is the account's tukang profile (a tap
    on "Saya bisa" in Permintaan); every other entry is homeowner-side (the
    SIMULASI "simulate tukang answers" button writes one batch with one time).
  - The migration runs once (a version flag), never overwrites scoped data
    that already exists (scoped items win, legacy items are appended), and
    removes the legacy keys only after the scoped copies are written.
- A7. Tukang mode needs open jobs to answer. Its job feed (Permintaan) lists
  sample jobs from sample homeowners (seed data, read-only, shown with the one
  DEMO badge), never the account's own homeowner posts. "Saya bisa" and
  "Tidak cocok" work on those sample jobs and are stored in the tukang scope.

## B. Simpler ordering (posting and booking)

- B1. One decision per screen in the posting flow. Screens that asked two
  things are split: room / floor, date / arrival time, access / location,
  meals / survey. The Three-Question Test stays one screen (one decision: is
  the job inside the limits).
- B2. Repeated explanations are deleted: each thing is said once, where it is
  decided. Examples: the "saved" line appears once (first screen), the deposit
  rule only in the Scope price part, the cancellation rules only in the Scope
  cancellation part, the approval gate only on the order screen where it is
  decided, the survey rules only on the survey screen.
- B3. Layered Scope of Work. Default view: a plain-language summary card of at
  most 5 short lines (what work, total price, deposit due, dates, who) with
  "Lihat rincian lengkap" (Indonesian UI string; English UI: "See full details")
  expanding the full 10-part document. Used on the booking confirmation, the
  order screen, Pesanan and pinned above the chat.
- B4. The posting summary step uses the same layering: the 5-line summary card
  (what work, estimated total, deposit due, dates, who) first; "Lihat rincian
  lengkap" expands the 12 checkable lines, the work class card, the price
  breakdown and the survey card.
- B5. The AHSP estimate card shows totals by default; the per-line detail
  (items, labour lines, roles, materials, bands) collapses behind
  "Rincian hitungan" (Indonesian UI string; English UI: "Calculation details").
- B6. Nothing is removed: every fact shown before is still reachable in at most
  one extra tap on the same screen, or on the screen a list card opens (the
  AHSP item codes left the Pesanan job card; they are in the job page's detail).

## C. Plain language

- C1. Default views (everything not inside an expandable detail layer) use
  everyday Indonesian and plain English only. The technical terms AHSP, OH,
  escrow, coefficient (koefisien) and Bayesian do not appear in default views,
  buttons or labels.
- C2. These terms appear only inside expandable detail layers (and on the
  money-detail screen `#/escrow`, which is itself the detail layer of the
  deposit). At the first appearance on a screen, each term carries a one-line
  plain explanation.
- C3. The SIMULASI escrow label required by design.md ("SIMULASI — bukan escrow
  bank sungguhan") stays on the money-detail screen, the one simulation screen
  where money moves; other screens say "SIMULASI — tidak ada uang sungguhan"
  (Indonesian UI string; English UI: "SIMULATION — no real money") in plain words.
- C4. English mode stays 100% English; both dictionaries keep the same keys.

## D. Mobile sizing standard

- D1. Every tappable element (links, buttons, summaries, labels of inputs,
  chips, tabs) has a hit area of at least 48 x 48 dp.
- D2. Spacing (margin, padding, gap) is on the 4/8 dp grid: every value is a
  multiple of 4 px (0 allowed).
- D3. Layout is stable at 360, 390 and 412 px wide: no horizontal scrolling.
- D4. Content is never hidden behind the floating nav: the bottom clearance is
  at least 64 + 22 + 16 = 102 px, and screens with a sticky action bar keep the
  last content above the bar.
- D5. Text containers grow with their content at 200% font scale: no fixed
  height clips text.
- D6. Card photos share one locked aspect ratio per card type (big tukang card,
  2-up tukang card, job photo preview, thumbnails).

## E. Tests and done criteria

- E1. Property tests (seeded fast-check-style harness, at least 100 iterations
  each), tagged `// Feature: role-clarity, Property N: <title>`:
  1. an item created under role A is never returned by role B's list queries,
     for every state collection;
  2. badge counts in each role equal only that role's unread / open items;
  3. switching roles back and forth never loses either role's items.
- E2. Units: the migration rules of A6; the shared keys of A5 stay shared.
- E3. Existing suites stay green. Assertions that encoded the old behaviour
  (shared lists across roles, two-question screens, the long default views) are
  updated to the new rule and listed in STATUS.md.
- E4. Smoke: walks the posting flow reading the summary card only (the 5 lines
  are enough to publish); gates: no technical term in default views (id + en),
  spacing on the 4 px grid.
- E5. Browser: layout check at 360 / 390 / 412 px with no horizontal scroll;
  48 px hit areas; 200% text check; role switch end to end both directions at
  390 px in id and en; zero console errors.
- E6. Done when `node --test` and the smoke suite pass, `node --check` is clean,
  STATUS.md is updated, and a pull request is open against main (not merged).
