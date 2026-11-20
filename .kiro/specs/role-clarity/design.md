# Role Clarity: Design

## 1. Role-scoped storage (A1-A6)

`lib/store.js` is the only module that touches `localStorage`, so the scope is
enforced there, once, for every caller.

- `SCOPED_KEYS` = `jobPosts`, `postDraft`, `bookings`, `chats`, `interest`,
  `notAFit`, `availability`, `notifications`.
- `SHARED_KEYS` = `accounts`, `session`, `otp`, `role`, `profileTukang`,
  `demoJobs`, `lang`, `theme`, `palette`, `halloween` (documented, and checked
  by a unit test: they are never scoped).
- `get` / `set` / `del` map a scoped key to the physical key
  `mytukang:<role>:<key>` of the active role (`getRole()` reads the shared
  `role`). Every existing caller (`getPosts`, `getBookings`, `getThread`,
  `getInterest`, `offIds`, `getNotifications`, ...) is therefore role-scoped
  without a code change, and a new caller cannot forget the scope.
- `getAs(role, key)` / `setAs(role, key, value)` read or write one role's scope
  explicitly (migration and tests only).
- The memory fallback (storage blocked) uses the same physical keys, so the
  scope holds there too.

Migration (`migrateKey(key)`, run lazily on every scoped access whenever a
legacy unscoped value exists, so data written by an old cached app version is
moved too; `migrateScopes()` runs it for every key):

| legacy key | goes to |
|---|---|
| jobPosts, postDraft, bookings, chats, notifications | homeowner |
| notAFit, availability | tukang |
| interest | per entry: tukang when it is alone at its (postId, at) and its tukangId is the account's tukang profile; else homeowner |

Arrays are merged (scoped items first, legacy items whose id/key is not already
there appended); objects (`chats`, `availability`) are merged key by key; the
draft is moved only when the scope has none. The legacy key is removed after
the write.

Callers that hard-coded the homeowner side are fixed:
- `lib/router.js` badges: `navBadges(role)` = `{ orders: activeBookingCount() +
  (homeowner ? getPosts().length : 0), chat: unreadCount(readerOf(role)) }`,
  exported for tests. `readerOf("tukang") = "tukang"`, else `"owner"`.
- `pages/chat.js` reads and marks messages as the active role's reader.

Sample jobs for tukang mode (A7): `data/sample-jobs.js` holds a few answer sets
from sample homeowners in the first cluster. `lib/posting.js`
`samplePosts(now)` builds them with the same pure pipeline as `publish`
(`buildPost`, extracted from `publish`: estimate, AHSP snapshot, work class,
survey), dated relative to today so they stay in the future. Permintaan
(`feedFor`) reads `samplePosts()` only. They are never stored.

## 2. Posting flow (B1, B2, B4)

`ALL_STEPS` becomes `package, reno, trade, job, type, photo, room, floor, size,
condition, material, design, pay, team, schedule, time, access, location,
meals, survey, review`. New steps reuse the existing answers (`floor`,
`window`, `location`, `surveyOptIn`), so stored drafts stay valid; a draft
saved on a removed combined step is still on a valid step name. `stepError`
splits accordingly. `meals` and `survey` are shown for Sedang / Berat jobs
(the existing rule).

Repeated notes are removed from the step bodies; the h1 + lead say what is
asked; the group legend is dropped when it repeats the h1.

Summary step: `summaryCard(lines)` (new, `components/summary-card.js`) renders
at most 5 rows (label + value) + a `<details class="more-layer">` with the
summary "Lihat rincian lengkap" containing the old content (12 lines, work
class card, AHSP card, survey card, demo note).

## 3. Scope of Work layers (B3, B5)

`components/scope-card.js` `scopeCard(scope, opts)` renders:
1. the summary card: what work (first task line), total price, deposit due,
   dates (start - end), who (lead tukang + team size);
2. `<details>` "Lihat rincian lengkap" with the 10 parts (unchanged content).

The booking confirmation (`pages/book.js`) becomes: title, one question line,
the scope summary card, the holiday notice when it applies, the sticky
"Ya, pesan" bar. The old price card, money card and rules card are removed
from the default view; their facts are in the 10 parts (price part 7,
cancellation part 10) or on the order screen where they are decided (gate).

The order screen (`pages/booking.js`) shows the scope summary card first (it
replaces the separate head card rows), then the one card for the current
decision (gate, then deposit, then work), then chat and cancel.

`components/ahsp-card.js` `ahspBreakdown` keeps the title, tier chips and the
two totals visible; everything else moves inside `<details>`
"Rincian hitungan".

## 4. Plain language (C1-C4)

- New plain copy for every default-view string that used a term (state tags,
  deposit card, Pesanan rows, job page, chat warning, work class reasons).
- Terms stay only in detail layers. `explainLayers(html)` (components/summary-card.js),
  run by the router on every screen, inserts the one-line explanation
  (`plain.ahsp`, `plain.oh`, `plain.escrow`, `plain.coefficient`,
  `plain.bayesian`) right after the summary of the first layer that contains the
  term, once per screen; on the money screen (`detailScreen`) under its title.
- Gate test: every route (both roles, id + en) is rendered; `<details>` blocks
  are cut out; the rest must not contain the terms (word match, case
  insensitive, `OH` case sensitive); each detail block that contains a term must
  contain its explanation somewhere on the screen.

## 5. Mobile sizing (D1-D6)

- CSS: every margin / padding / gap value moved to the 4 px grid (gate test
  parses `css/app.css`); `summary`, `.link`, `.tag` used as links, `label.opt`
  and every `button` get `min-height: 48px`; fixed `height` on text containers
  (`.band`, `.wk-flag`, `.dotn`, nav bar) becomes `min-height`; card photos use
  `aspect-ratio` per card type (`.wk.big .wk-ph` 5 / 3, `.wk-ph` 6 / 5,
  `.photo-preview` 4 / 3, `.thumb` / `.tk-sample` 1 / 1).
- Bottom clearance: `--nav-clear` 102 px (64 + 22 + 16) on the body; sticky bar
  screens add the bar height.
- Exception: the nav pill keeps its owner-locked `padding:6px` (64 = 6 + 52 + 6);
  the grid gate names it; STATUS.md asks for the decision.
- Browser check (`tests/browser-check.mjs`, Playwright, headless Chromium, serves the repo itself): widths 360 / 390 / 412; for each
  route: `scrollWidth <= clientWidth`; every visible tappable element >= 48 x 48;
  last content element bottom <= nav top; with every font size doubled, no text
  element is clipped by an ancestor with `overflow` other than visible and no
  text overflows a fixed-height box.

## 6. Tests

`tests/role-clarity.test.mjs`: Properties 1-3 (200 iterations, seeded,
`SEED=<n>`), migration units, shared-key unit, router badge unit, sample feed
unit. Smoke additions: summary-only posting walk; role switch both ways through
the router. Gates: plain-language scan, 4 px grid.
