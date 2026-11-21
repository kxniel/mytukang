# Direction C Implementation: Design

Spec: `direction-c-implementation`. Requirements: `requirements.md` (R1–R28, approved
21 Nov 2026). Sources read for this design: the brief (requirements Appendix A),
`docs/direction-c-feature-map.md` (FM), `docs/keputusan-final-mytukang-v1.1-en.md`
(the Final), every file in `mockup/directions/c-full/`, and the current app code
(`lib/`, `pages/`, `components/`, `css/app.css`, `tests/`). File:line references are
to `main` at 2d0112c.

Owner guidance at the requirements gate, applied here: B-21 is my choice (§9);
merged-route mechanics are my choice inside fixed destinations (§5); house technique
is open with research (§6, §15); the Final §3.5 "drawer" finding is recorded under
"Decisions I had to make" with no change (earnings stay in Akun).

---

## 1. Approach in one paragraph

The work is a reskin plus a small number of logic changes, done in place in the
existing vanilla modules. No framework, no build step, no new route module. Tokens
move to the C names and six appearance token sets in `lib/tokens.js`, mirrored in
`css/app.css`. The shell (header, DEMO button, docked nav, demo panel) is rebuilt in
P3. Drawn screens are rebuilt from the mockup markup in P4, using a small set of C
components ported from `mockup/directions/c-full/c.css` and `c.js`. Undrawn screens
in P5 reuse only those components. Logic changes (account sides, sanctions, chat
sender, strikes, rate data) land in P2 behind the current look, and their UI lands
with the screen that shows them.

## 2. Current state that the design depends on

- **Theme.** `lib/theme.js` holds 3 palettes × 2 modes plus a Halloween layer.
  `isHalloween = () => get("halloween") !== false` (L26) means a missing key is ON.
  `index.html` L2 and L7 pre-paint `data-theme`, `data-palette` and `data-halloween`.
  Keys: `mytukang:theme`, `mytukang:palette`, `mytukang:halloween` (JSON values).
- **Tokens.** `lib/tokens.js` exports `MODES`, `PALETTES`, `PALETTE[p][m]`, `NAV[p]`
  and `HALLOWEEN`. design-audit R5 (`tests/design-audit.test.mjs:111-140`) slices
  `css/app.css` by literal selector (`:root{`, `:root[data-theme="dark"]{`, …) and
  requires `name:value` with no spaces.
- **Roles.** `lib/store.js:13-16`: `ROLES`, `SCOPED_KEYS` (per role),
  `SHARED_KEYS` (device). `getRole()` defaults to `"homeowner"`. No sessionStorage, no
  schema version.
- **Accounts.** `lib/auth.js:100-107` `startSession` creates
  `accounts[phone] = {phone, createdAt, reputation}`. No sides, no NIK, no hashing
  helper, no blocklist anywhere in the code.
- **Tukang identity.** `lib/profile.js:7-11`: `DEFAULT_TUKANG = "t03"`, and
  `getProfileTukangId()` falls back to t03. `lib/store.js:96` also uses `|| "t03"`.
  Every tukang page reads `getProfileTukang()`.
- **Login.** Not a route. `lib/router.js:109-113` renders `pages/login.js` for every
  hash while logged out. After OTP, `location.hash = "#/home"`.
- **Strikes.** `lib/strikes.js` (38 lines) implements the B-27 ladder only, keyed by
  `tukangId`. There are no light strikes, recovery, appeals or homeowner strikes.
  Callers: `lib/matching/filter.js:31`, `lib/matching/inputs.js:103`,
  `lib/order.js:172`, `pages/booking.js:231`, `pages/worker.js:36`.
- **Demo controls on user routes.**
  - `pages/escrow.js`: mediator card (89-101), ledger and keys (181-184), audit log
    (186-189), payout-failure toggle (192, from `components/payout.js:33-39`).
  - `pages/booking.js:99-104`: the SIMULASI "tukang approves" button.
  - `pages/chat.js:89,144-148`: simulated reply.
  - `pages/posted.js:157,170`: simulated replies.
  - `components/tukang-profile.js:15-21`: the demo tukang picker.
- **Chat sender.** `pages/chat.js:128,137` hardcode `from: "owner"`.
  `components/chat-message.js:184` defaults `me = "owner"`. `lib/chat.js simulateReply`
  always replies as the tukang.
- **Routes.** 20 lazy page modules (`lib/router.js:11-32`). Test
  `flow-simplification R6` asserts exactly 20 and that sw.js precaches each.

## 3. Architecture: what changes where

| Layer | Files | Phase |
|---|---|---|
| Final, steering, docs | `docs/keputusan-final-…md` (§3.29 + Status line), `.kiro/steering/design.md`, `structure.md`, `testing.md`, `README.md`, `STATUS.md`, `docs/baseline.md` | P0, P1, P3 (token table), P6 |
| Data | `data/tukang.js` (rates, `rateUpdatedAt`), `data/account.js` (demo account), `data/trades.js` (photos out, P5) | P2, P5 |
| Logic | `lib/store.js` (keys, migration), `lib/auth.js` (sides), `lib/profile.js` (own profile, no t03 fallback), `lib/identity.js` **new** (NIK HMAC + blocklist), `lib/strikes.js` (sanctions), `lib/chat.js` + `pages/chat.js` (sender), `lib/config.js` (demo key, gate flag) | P2 |
| Shell | `lib/tokens.js`, `lib/theme.js` (appearance model), `css/app.css`, `index.html` (pre-paint), `components/header.js`, `components/bottom-nav.js`, `components/demo-panel.js` **new**, `components/radio-option.js` **new**, `lib/router.js` (nav on tab roots, side gate, panel wiring), `pages/settings.js` | P3 |
| Screens | `components/house.js` **new** (house SVG, pins, residents, mini house), `components/worker-card.js` (rename of the current card helpers, one component for both profile views), every `pages/*.js` | P4, P5 |
| Checks | `tests/c-check.mjs` **new**, `tests/route-sizes.mjs` **new**, rewritten tests per §13 | P0, P6, and with each phase |

Three new modules are components and one is a library. No new page module: the
router keeps exactly 20 lazy imports.

## 4. Data models

### 4.1 Account with sides (R6–R10)

```
accounts[phone] = {
  phone, createdAt, reputation,                 // unchanged
  sides: {
    homeowner: { active: bool, since: ms|null },
    tukang:    { active: bool, since: ms|null,
                 profileId: string|null,        // the account's own TukangProfile id
                 status: "draft"|"complete"|null }
  },
  schema: 2
}
```

- **Device keys (shared, `lib/store.js` SHARED_KEYS).** `role` stays the last-used
  side per device. New shared keys:
  - `ownProfiles`: `{ [profileId]: TukangProfile }` for account-created profiles.
  - `nikIndex`: `{ [nikHash]: phone }`, enforcing one NIK = one worker side.
  - `nikBlocklist`: `[nikHash]`, for closed identities.
  - `sanctions`: the event list (§8).
  - `appearance`, `contrast`: the appearance model (§7.2).
  - `arrival`: `{ side, fromSession }`.
  - `sessions`: a device session counter.
- **Session counter.** On app start, if `sessionStorage["mytukang:counted"]` is
  absent, set it and increment `sessions`. This implements the brief's "session"
  (one app load until the tab closes). The store gets a sessionStorage wrapper with
  the same memory fallback as localStorage. The test stubs (`tests/stub-dom.mjs`,
  the inline stub in `tests/smoke.mjs`) gain a sessionStorage object.
- **Own profile id.** Account-created profiles get the id `a-` + the first 8 hex
  characters of the NIK hash. If the NIK is not yet entered (first-login draft), the
  id is `a-` + a random 8-hex value.
- **Profile lookup.** `lib/profile.js` exposes `profileById(id)`, which reads
  `ownProfiles` first and then the seed `byId`. `getProfileTukang()` returns:
  1. the impersonated seed profile, when the demo panel's picker has set
     `profileTukang`;
  2. otherwise `profileById(account.sides.tukang.profileId)`;
  3. otherwise `null`.

  There is no t03 fallback. Pages that need a profile and get `null` show the
  add-side entry (§10.4).
- **Draft profiles.** `lib/matching/filter.js` excludes `status: "draft"` profiles
  from search. `lib/leaderboard.js` excludes them from boards. A test covers each.
- **Gate flag.** `lib/config.js ACCOUNT = { sideGate: false, demoPhone: "+6281200001234" }`.
  P2 ships `false`, so fresh accounts get both sides active and login and smoke stay
  green. P4 flips it to `true`, with the tests that cover the gate.

### 4.2 Demo accounts (R10)

| Case | Stored state after `startSession` | Device `role` |
|---|---|---|
| Drawn demo number +62 812-0000-1234 | both sides active; tukang `profileId: "t03"`, `status: "complete"` | set to `homeowner` only if no `role` is stored yet |
| Fresh number, gate on (P4+) | both sides inactive → side-choice screen | unchanged until the choice |
| Fresh number, gate off (P2–P3) | both sides active, tukang `profileId: "t03"` | unchanged |
| Pre-existing account (no `sides`) | migrated: both sides active; `profileId` = the stored `profileTukang` if it is a seed id, else `"t03"` | unchanged |

The value `"t03"` above is an explicit assignment at account creation or migration.
It keeps today's demo worker (Joko, the profile the smoke suite expects), and it is
not a lookup fallback. Mockups draw Budi (t13) on worker screens. The app shows the
account's own profile, and the PR lists this as a mockup deviation.

### 4.3 NIK hashing and blocklist (R6.2–R6.3)

`lib/identity.js` (new, about 40 lines) exports:
- `hashNik(nik)`: HMAC-SHA-256 of the 16-digit NIK via `crypto.subtle`, keyed by
  `IDENTITY.demoKey` in `lib/config.js`, returned as hex. `crypto.subtle` adds no
  library bytes, works on localhost and https, and exists in Node 22 for the tests.
- `claimNik(phone, nik)`:
  - fails with `"blocked"` if the hash is in `nikBlocklist`;
  - fails with `"taken"` if `nikIndex[hash]` belongs to another phone;
  - otherwise writes `nikIndex[hash] = phone`.

The raw NIK lives only in the form field. It is never passed to `set()`, never
logged, and never rendered. A test scans every stored value after a claim and
asserts that the raw 16 digits are absent.

## 5. Routes and the merges (R2.3)

Destinations are fixed by brief §1. The mechanics:

| Route | C screen | Mechanism |
|---|---|---|
| `#/home` | Owner: Rumah. Worker: Beranda job feed | `pages/home.js` branches on role. The feed render moves from `requests.js` into a shared function in `lib/interest.js` or the feed component (decided in tasks). |
| `#/search` | search.html | Pushed from Rumah (search field, pins, list, availability row). No tab. |
| `#/worker/<id>` | worker-profile.html + booking sheet | The sticky "Pesan {name}" opens the booking sheet (existing `components/sheet.js`). Its rows are "Pesan dengan tarif ini" → `#/book/<id>` and "Tawar harga" → `#/book/<id>?step=offer` (the existing offer screen, bounds unchanged). |
| `#/book/<id>` | scope.html, before the order exists | `pages/book.js` renders the scope-screen component: Lingkup, money block, bypass warning, approval rows ("{tukang}: belum", "Anda: belum"). Its one decision is "Ya, pesan" (unchanged `bookOrder`). |
| `#/booking/<id>` | scope.html while the order is before deposit; order-detail.html after | `pages/booking.js` picks the screen from `decisionOf()`. Quiz, tukang-approval and deposit states render the same scope-screen component with that decision (the quiz stays where it is today, so the flow does not change). Every later state renders order detail: state, 5-step money path, one decision or "Tidak ada yang perlu diputuskan", "Rincian uang" and "Pilihan lain". |
| `#/escrow/<id>` | order detail with "Rincian uang" open | `pages/escrow.js` keeps its module (the 20-module count and sw precache stay). It delegates to the booking order-detail render with the money layer expanded. "Rincian uang" holds the money rows (`data-m` held, released, remaining, retention), the state list and the cash warning. Ledger, keys, audit log, mediator and payout toggle move to the demo panel. The test at `leaderboard-escrow.test.mjs:430` keeps passing unchanged. |
| `#/requests` | Permintaan (undrawn) | Direct bookings awaiting this tukang's answer, plus offers. No open-feed jobs. |
| `#/account/<section>` | account.html + sub-pages | See §10.6 for the section list. Old ids (`reputation`) stay as aliases to their merged page, so links keep working. |
| Side choice | role.html | Not a route. A second router gate after login: logged in with no active side → render `pages/login.js` side step, with the nav hidden (same pattern as the login gate). |

**Nav visibility.** FM §4.1 sets a new rule: the nav shows on tab roots only. Owner
tab roots are `home`, `orders` and `chat` (list). Worker tab roots are `home`,
`requests`, `orders` and `chat`. Pushed screens show the header with back + title +
DEMO. `ROUTES` keeps its tab mapping for the back target and the active tab. A
`root` flag decides whether the nav renders.

## 6. The house menu (R20)

**Drawing.** `components/house.js` ports `scene()`, `PINS`, `miniHouse()`, `cat()`
and the trade glyphs from `mockup/directions/c-full/c.js`. The house is an inline
SVG `viewBox="0 0 358 360"` with `aria-hidden="true"`, coloured only by illustration
tokens (`--sky`, `--roof`, …). It sits in a `.house` box with `aspect-ratio:358/360`,
so it scales with the column (328–448 px wide across 360–480 px viewports).

**Pins.**
- Pins are HTML `<a class="pin">` elements in an overlay layer above the SVG. They
  are not SVG `<a>` elements.
- Each pin's position is in percent: `left: x/358`, `top: y/360`, from the mockup's
  `PINS` coordinates, so pins track the scaled drawing.
- Each pin is at least 48 px tall (mockup: min-width 56, height 48, radius 999,
  15px/700).
- Each pin's `href` is `#/search?trade=<id>`, the same target as its list item.
- **Accessible name.** Both the pin and its list link get
  `aria-label="{name}, {hint}"` (for example "Plafon, langit-langit") from the same
  i18n keys. The names are therefore identical, and the visible label is contained
  in the name (WCAG 2.5.3).
- **Tab order.** Pins are emitted in list order (plafon, kayu, serabutan, cat, batu,
  keramik). The mockup's `PINS` array uses a different order (plafon, cat, kayu, …).
  The brief rule "tab order follows the list" wins, and this is logged as a decision.

**Fallback (200% text or collision).** `fitPins(house)` runs on mount and from a
`ResizeObserver` on the house box. It sets `house.dataset.pins = "off"` when either
condition holds:
1. **Large text.** A hidden probe `<span class="pin">` has a computed `font-size`
   of at least 1.5 × its declared 15 px. This catches browser and OS text scaling
   and the browser-check's inline 200% doubling.
2. **Collision.** Any two pin rects intersect (with 4 px clearance), or any pin
   leaves the house box.

When `data-pins="off"`, the CSS sets `display:none` on the pins. They leave the tab
order and the accessibility tree, and the plain list remains. Every link keeps the
global `:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px }`.
Without JS, the pins show and the list is always present, so nothing is lost.

**Plain list.** The `.trades` 2×3 grid of 56 px pills from home.html, always
rendered under the house.

**Residents.**
- Daily: the ginger cat on the roof, drawn inline in the SVG. Gelap uses the same
  daily set.
- Halloween: the five resident SVGs from `mockup/assets/halloween/`, at their homes
  per FM §8.6. They are copied into `assets/halloween/` with their licence notes,
  checked in P4 (if a file has no recorded licence, it is not copied and the
  resident is drawn from the existing `components/halloween.js` shapes instead).
  The night cat has a violet stroke `#C4B5FD` in the mockup. It moves to a token
  (`--cat-line`) and is checked against design-audit R5.3.
- Residents use `pointer-events:none` and must not overlap any control.
  `tests/c-check.mjs` keeps the mockup's overlap rule.
- Residents render only inside `.house`. Nothing renders in the header.

## 7. Tokens and appearance (R15, R16, R3.7)

### 7.1 Token set

The C names replace the current names:
- Surfaces and text: `--bg`, `--sheet`, `--sunk`, `--line`, `--edge`, `--text`,
  `--meta`.
- Brand: `--brand`, `--brand-text`, `--on-brand`, `--brand-soft`.
- Status: `--ok`, `--ok-bg`, `--warn`, `--warn-bg`, `--bad`, `--bad-bg`.
- Other: `--focus`, `--badge`, the illustration tokens, `--pin` and `--pin-text`.

Radius is fixed: 999 / 24 / 12 / 50%, as `--r-pill`, `--r-surface`, `--r-inner`. The
type scale is 28 / 20 / 17 / 16 / 15 / 14 / 12 (FM §8.5), with body 16px/1.5 at
weight 500.

Gate 2 re-points at `.btn{background:var(--brand);color:var(--on-brand)}`.

During P3–P4, `css/app.css` carries a short alias block mapping old names to new
(`--primary: var(--brand)`, `--surface: var(--sheet)`, …). Screens not yet converted
then still render. The alias block is deleted in P5, once every remaining screen
uses the C names. A STOPPED screen keeps its markup and rules untouched, but it
necessarily picks up the new colours through the aliases. That screen keeps the
alias block alive, and the PR says so.

### 7.2 The six appearance states

Storage: `appearance ∈ {"terang","gelap","halloween"}` plus `contrast: bool`.
`<html data-appearance="…" data-contrast="on|off">`. The `lib/tokens.js` shape is
`TOKENS[appearance][contrast ? "hc" : "base"]`. CSS blocks:

```
:root{…terang…}
:root[data-appearance="gelap"]{…}
:root[data-appearance="halloween"]{…}
:root[data-contrast="on"]{…terang HC…}
:root[data-appearance="gelap"][data-contrast="on"]{…}
:root[data-appearance="halloween"][data-contrast="on"]{…}
```

Rules:
- **Default.** A first run with no saved choice is `halloween`, contrast off
  (decision 4.4, already the behaviour of `lib/theme.js`).
- **Terang or Gelap.** Picking either sets `appearance` and so turns Halloween off.
  There is no separate Halloween key after migration.
- **Kontras tinggi.** The switch overlays any appearance.
- **Pre-paint.** The `index.html` script reads the two new keys. If both are absent
  and legacy keys exist, it applies the same mapping as §11 in a few lines, so there
  is no flash.

### 7.3 Measured contrast (proposed values, `lib/contrast.js`, 21 Nov 2026)

Pairs checked per class, against `bg`, `sheet` and `sunk` where relevant:
- Body text ≥7 and meta text ≥7.
- Links ≥4.5.
- Tags and avatar initials ≥4.5 (`brand-text` on `brand-soft`, and each status pair).
- Button labels ≥4.5 (`on-brand` on `brand`; `pin-text` on `pin`).
- Control edges ≥3 (`edge` on surfaces; `brand` as a selected-control edge).

Terang and Halloween are the mockup values. Gelap and the three Kontras tinggi sets
are new.

| Set | Key values | Lowest ratio per class (body / meta / link / tag / button / edge) | Result |
|---|---|---|---|
| Terang (mockup) | bg #F6EEE1, text #1F1A17, meta #4E4741, brand #A3461F, brand-text #8A3A18, edge #927E62 | 13.46 / 7.13 / 6.76 / 6.25 / 6.08 / 3.05 | pass |
| Halloween (mockup) | bg #130E0C, text #F8F1E7, meta #CFC3B4, brand #F97316, on-brand #1A0D03, edge #7A6858 | 14.55 / 9.42 / 7.81 / 6.43 / 6.79 / 3.07 | pass |
| Gelap (new) | bg #17120F, sheet #211A16, sunk #2A221D, line #3D322A, edge #8A7764, text #F6EEE1, meta #D5C9BA, brand #E8875A, brand-text #EE9A70, on-brand #1F1A17, brand-soft #3A2519; status pairs = Halloween's | 13.56 / 9.59 / 7.75 / 6.51 / 6.60 / 3.65 | pass |
| Terang HC (new) | bg #FBF6EE, text #000000, meta #2B2520, brand #8A3A18, brand-text #6E2E12, edge #5A4A38, line #6B5B47 | 17.30 / 12.46 / 9.46 / 8.18 / 7.78 / 7.00 | pass |
| Gelap HC (new) | bg #000000, text #FFFFFF, meta #EDE4D8, brand #F4A37C, on-brand #000000, edge #B8A58F | 17.89 / 14.22 / 11.12 / 8.34 / 10.38 / 7.51 | pass |
| Halloween HC (new) | bg #0A0706, text #FFFFFF, meta #E9E0D4, brand #FB923C, on-brand #000000, edge #A8957F | 17.68 / 13.53 / 11.19 / 8.63 / 9.28 / 6.12 |  pass |

The nav badge (white on #B91C1C) measures 6.47. No mockup token failed a floor in
this measurement, so no deepening is proposed yet. `tests/c-check.mjs` measures
rendered pairs in P6. Any rendered pair that fails is deepened minimally and logged
old → new (R3.2).

**Gelap illustration tokens.** No mockup draws Gelap. Gelap reuses the Halloween
night illustration tokens, with two changes so the house is a normal house at night,
not a haunted one:
- `--cat` and `--cat-eye` stay ginger and dark (#E08A3C / #1F1A17);
- `--glass` and `--knob` are unlit (#4A5A62 / #B89A5A).

No residents other than the cat appear. This is logged as a decision with a
screenshot.

## 8. Sanctions (R11, R4.5–R4.6)

### 8.1 One source of truth

`lib/strikes.js` keeps `ladderOf`, `isBarred` and `demotionOf` with their current
signatures, so the existing callers and the p12 B-27 tests stay unchanged. It gains:

```
sanctionsOf({ orders, events, cleanJobs, identity, now }) →
  { homeowner: SideState, tukang: SideState }
SideState = { state: "active"|"restricted"|"suspended"|"closed",
              until: ms|null, appealOpen: bool, workDuringAppeal: bool,
              canTakeNewWork: bool, ladder, reasons: [{code, at, class, text}] }
```

- **Events.** Each event is `{ id, code, class, side, at, strikes, effect, reason,
  rebuttal: null|text, appeal: null|{at, status} }`. Events are stored in the shared
  `sanctions` key, attached to the identity:
  - the NIK hash for the worker side;
  - the phone for the homeowner side (B-23, S-07).

  Worker-cancellation strikes stay inside orders, as today. `sanctionsOf` merges
  both sources.
- **Worker ladder (B-27, B-18).**
  - Step 2 → `suspended` until +3 days.
  - Step 3 → `suspended` until +14 days, plus review.
  - B-28 light strikes are counted separately: 2 light strikes within 90 days count
    as 1 strike, and each lapses after 90 days.
- **Homeowner ladder (§1.15, S-02).**
  - 3 strikes within 90 days → `restricted` (jobs in progress finish, no new
    postings) until review.
  - S-03: if no review happens within 3 working days, the restriction ends.
  - B-17: 2 no-shows → `restricted`.
- **Appeal (B-19, §3.3).** On the worker side, `workDuringAppeal` is true while an
  appeal is open, for ladder states. `canTakeNewWork` becomes
  `state === "active" || (appealOpen && workDuringAppeal)`.
  `lib/matching/filter.js` reads `canTakeNewWork` through `isBarred`'s caller. No
  current data has an appeal, so matching output is unchanged until the demo opens
  one.
- **Reasons and rebuttal.** Every event carries a written `reason` (i18n key), a
  `rebuttal` slot and a SIMULASI appeal, whatever its class (Final §4.8).
- **S-07.** After a first homeowner strike, `homeowner.kycRequired` is true unless
  the identity already has a verified worker-side KTP (a complete tukang profile
  with a NIK hash).
- **Demo panel.** "Simulate fraud sanction" adds one S-32 (rating collusion) event.
  "Simulate service strike" adds one B-09 (worker) or S-34 (homeowner) event,
  depending on the current side. Both write through `sanctionsOf`'s event API.
- **Property test.** Over random event sequences, adding a service-class event for
  side X never changes `sanctionsOf(...)[otherSide]`.

### 8.2 Class semantics: needs owner confirmation

The brief sets the class effects:
- fraud suspends both sides;
- service applies to the earning side only;
- safety/permanent closes the affected side, or both where the code says so.

It also says that §3.29 interprets §1.2 and §1.15, and that §1 governs on conflict.

These two rules collide for fraud codes. Most §1.15 fraud codes carry only "1 strike"
(for example S-13, S-27, S-32). Suspending both sides immediately would be a heavier
consequence than §1 sets.

**My design:** the class decides the scope (which sides), and §1 decides the
consequence.
- A fraud-class strike is recorded on both sides' ladders. When either ladder
  reaches restricted or suspended, both sides take that state.
- Codes whose §1 consequence is a closure close both sides (S-31).

So "fraud suspends both sides" holds whenever §1's consequence is a suspension, and
§1 is never exceeded. This is flagged in §17 (Q2) for your confirmation before P1
writes it into the Final.

### 8.3 Proposed classification table

This goes into Final §3.29, labelled "proposed by the implementation session,
pending owner ratification".

| Class | Codes | Sides | Effect source |
|---|---|---|---|
| Service | B-03, B-04 (money only); B-05, B-09, B-10, B-25 (strike); B-27 (ladder); B-28 (light strike) | worker | §1.2 |
| Service | B-12, B-13, B-15 (money only); B-17 (restriction); S-11, S-12, S-14, S-16, S-24, S-28, S-34 (strike); S-17 (money only); S-02, S-09 (restriction); S-37 (deposit) | homeowner | §1.15 |
| Fraud | S-13, S-15, S-27, S-29, S-32 (strike); S-26 (strike, applies to both sides by its own text); S-31 (both accounts closed) | both (§8.2) | §1.15 |
| Safety / permanent closure | S-20 (permanent closure + identity blocked → both sides, identity hash to `nikBlocklist`); §1.15 ladder tier 5 "permanent closure for proven serious violations" (affected side) | as stated | §1.15 |
| **Unclassified (to the PR, not implemented)** | S-19 (insults: conduct, safety or service?); S-21 (discriminatory cancellation); S-22 (hiding a known hazard: safety in nature, but the consequence is a strike, not a closure); S-23 (water/toilet: welfare); S-25 (withholding KTP/tools/phone: 2 strikes, coercion); S-30 (repeated fake postings: fraud or service); S-33 (off-app bypass) | — | — |
| Not sanction codes (procedures, protections, definitions) | B-01, B-02, B-06, B-07, B-08, B-11, B-14, B-16, B-18, B-19, B-20, B-21, B-22, B-23, B-24, B-26; S-01, S-03, S-04, S-05, S-06, S-07, S-08, S-10, S-18, S-35, S-36 | — | used by `sanctionsOf` as rules, not classified |

## 9. B-21 recovery: built (R13.2)

**Decision.** Build B-21 (5 clean jobs erase 1 strike) and its homeowner mirror
S-05 (3 clean jobs) through one parameter. Reasons:
- The function is pure and small (about 15 lines).
- The strikes screen otherwise shows a Final rule as "not applied", which is weaker
  for a fairness screen.
- The data to count clean jobs already exists (completed orders, `demoJobs`).

**Definition.**
- A clean job is a completed order for this identity on this side, finished after
  the strike, with no strike, lost dispute or sanction event attached to it.
- Each block of `R.recoverJobs` clean jobs (5 for the worker, 3 for the homeowner)
  erases the oldest strike still in the window.
- Light strikes are not erased by recovery, because B-21 speaks of strikes. This is
  logged as an interpretation.

`STRIKES` in config gains `recoverJobs: { tukang: 5, homeowner: 3 }`. The existing
B-27 tests pass no clean jobs, so their results are unchanged. New tests cover 4 and
5 clean jobs, and the erasure order.

## 10. Screens

### 10.1 Shared C components (ported once, reused everywhere)

The components come from `c.css` and `c.js`:
- **Surfaces and layout:** `.sheet` surface (24), `.note` (+ `.warn`, `.bad`),
  `.field`, `.sec`, `.row`, the sticky action `.bar`.
- **Controls:** `.btn` (+ `.tonal`, `.quiet`, `.sm`, `.block`), `.chip`, `.tag`,
  `.sim` (SIMULASI).
- **People and money:** `.ava`, `.mh` mini house, `.price`, `.steps` (5-step money
  path).
- **New modules:** `radio-option.js` (§10.2) and `house.js`.
- **Existing modules, re-skinned:** `sheet.js` (bottom sheet) and the docked
  `.nav`.

Nothing outside this list is introduced. An undrawn screen that needs anything else
is STOPPED (R2.7).

### 10.2 One radio-option component (brief §5b)

`components/radio-option.js` exports
`radioOption({ group, value, checked, title, desc, size: "row"|"card"|"side", extra })`.

- **Markup.** It renders a native `<input type="radio">` (visually hidden) inside a
  `<label>`, with the mockups' shared `.radio` mark.
- **Sizes.** The three heights are 64 (settings row), 88 (posting card) and 96
  (side choice). One CSS block covers them.
- **Behaviour.** A native radio gives arrow-key behaviour without extra script. The
  mockups' `role="radio"` anchors are a static-drawing shortcut and are not ported.
- **What it replaces.** It replaces `settings.js option()` and the inline `.opt`
  copies in `booking.js`, `complete.js`, `review.js`, `components/materials.js` and
  `post.js`.

### 10.3 Shell (P3)

- **Header (FM §4.1).**
  - Tab roots show the mark (inline house + "MyTukang"), the DEMO button and the
    avatar (48 px).
  - Pushed screens show back (48 px), the title and the DEMO button.
  - Before login, the header shows the mark, the DEMO label (a span, because the
    panel is reachable only after login) and the "ID" language chip.
  - No pumpkin and no Halloween element in the header, enforced by a gate.
- **DEMO button.** `<button class="demo-hit" aria-haspopup="dialog">` is a real
  48×48 minimum box with padding. Inside it, `<span class="demo">DEMO</span>` keeps
  the drawn pill (`--warn-bg` / `--warn`, 12px/700). Exactly one DEMO marker per
  screen.
- **Docked nav.**
  - `nav#nav` is sticky at the bottom: solid `--bg` with a 1 px top line, 76 px
    tall, no blur or alpha.
  - The active tab is a brand pill with `--on-brand` text (14px/700). Inactive tabs
    use `--meta` (14px/500). Tabs are at least 56 px tall.
  - Owner tabs: Rumah / Pesanan / Chat. Worker tabs: Beranda / Permintaan / Pesanan
    / Chat. Badges are `--badge`.
  - aria-labels keep the `nav.full.*` and `nav.badgeAria` keys.
- **Demo panel (`components/demo-panel.js`).** A bottom sheet titled "Panel demo"
  with a SIMULASI tag. Sections:
  1. **Akun demo:** the tukang picker (impersonate a seed tukang; "kembali ke profil
     sendiri"), plus the sanction simulators (§8.1).
  2. **This screen:** controls supplied by the current page through an optional
     export `demo(route) → { html, mount }`. Controls per page:

     | Page | Controls |
     |---|---|
     | booking / escrow | tukang approves; mediator release / split / refund; fail next payout; ledger with keys; audit log |
     | chat | simulated reply |
     | posted | simulated replies |

  Every action calls the same `lib/escrow`, `lib/order`, `lib/chat` and
  `lib/interest` functions as today, so AuditLog entries are written exactly as
  before.

  The router opens the panel and passes the current route. No page's `render()`
  output contains a `data-demo` control. A test renders every route in both roles and
  asserts this, and asserts that the panel lists every control.
- **Settings.**
  - Tampilan: one radio group (Terang / Gelap / Kostum Halloween) with flat
    swatches.
  - Aksesibilitas: the Kontras tinggi switch, plus the line "Ukuran teks mengikuti
    pengaturan HP, sampai 200%."
  - Bahasa: Indonesia / English as two radio options.
  - The line "Sebelum Anda memilih, tampilan mengikuti pengaturan HP" is removed.
  - There is no palette control and no cat.

### 10.4 Drawn screens (P4)

| Screen | Route | Notes |
|---|---|---|
| Rumah | `#/home` owner | Elements, top to bottom: greeting; "Rumah di {district}, {city}"; search field → `#/search`; draft card (only with a draft, above the house; removed from search); house + plain list; "Posting Paket" button (`home.hero.cta`, unchanged strings; mockup "Posting paket pekerjaan" not adopted); "Listrik mati?" row → `#/power-out` (the power-out entry); availability row → `#/search`; arrival line (§10.5); footnote "bukan kontraktor". Height budget: ≤1,240 px at 390 px, Terang, id, with no draft card and no arrival line. |
| Side choice | gate | role.html. Uses `radioOption(size:"side")`. Lead text: "Satu akun bisa dua-duanya. Pilih sisi untuk sekarang. Sisi lain bisa ditambah kapan saja dari Akun." This drops "Anda bisa pindah kapan saja di Akun." and keeps the rest of the drawn lead. |
| Login / OTP / returning | gate | Drawn copy. OTP error and lock states use `.note.bad` (P5 list). The returning layout shows when the device has a stored account and `role`. It hides the other-side button (Q3). |
| Search | `#/search` | Mini house + trade title, date chips, count line, ≤5 worker cards, "Belum cocok?" → posting, holiday notice. The empty state never says "tidak ada hasil" (Final §3.5) and offers another date or posting. The waitlist itself is not built. |
| Worker profile | `#/worker/<id>` | Blocks in mockup order. The rate source line is "Sumber tarif: profil tukang, data contoh · {date}" from `rateUpdatedAt`. The unverified marker shows after 30 days. The booking sheet holds the "Tawar harga" row. One component for both profile views: the own view in Akun ("Profil saya") renders the same blocks, without the booking CTA. |
| Posting first / last | `#/post?step=package`, `?step=review` | posting.html / posting-estimate.html. Renovasi stays a package card only. |
| Scope | `#/book/<id>`, pre-deposit `#/booking/<id>` | scope.html (§5). |
| Orders | `#/orders` | Filters Berjalan / Selesai / Batal, the notification row on top, cards with a mini house and the next step. |
| Order detail | `#/booking/<id>`, `#/escrow/<id>` | order-detail.html. "Rincian uang" shows money rows + state list only. |
| Chat thread | `#/chat/<id>` | chat.html. No BETA tag. The filter note carries SIMULASI. The sender follows the role (§12). |
| Complete | `#/complete/<id>` | complete.html, PAID state. Other states go in P5. |
| Account + sub-pages | `#/account…` | §10.6. |
| Settings | `#/settings` | §10.3. |
| Leaderboard | `#/leaderboard` | leaderboard.html. Stays reached from Akun. |
| Worker home | `#/home` worker | worker-home.html: status row + Libur, "Pekerjaan di dekatmu" feed (moved from Permintaan) with the 15-element cards, "Saya bisa n/10" in the feed header, arrival line. A draft profile sees the feed with a completion card on top, and "Saya bisa" is disabled until the profile is complete (draft profiles are excluded from matching). |
| Empty states | orders, chat list, search | empty.html / empty-halloween.html (the residents gather at the door only where the house is drawn). |

### 10.5 Arrival line

After any side switch (Akun switch or side choice), `arrival = { side, fromSession: sessions }`.
Rumah and Beranda show one line while `sessions − fromSession < 3` and the current
side equals `arrival.side`:
- worker side: "Anda masuk sebagai tukang. Pindah ke pencari tukang" (drawn);
- owner side: the mirrored string, new, in id and en, listed in the PR.

The link calls the same switch function as Akun, including its guard.

### 10.6 Account index and sub-pages

**Owner rows** (account.html order):
1. role switch, or "Tambah Mode Tukang" when that side is inactive;
2. Pengaturan;
3. Riwayat pekerjaan;
4. Penilaian Pemilik: one row merging the reputation card and ratings given;
   sub-page `ratings`, alias `reputation`;
5. Peringkat tukang;
6. Cara uang Anda dilindungi: sub-page `protection`, the old Home protection card
   content;
7. Akun dan keamanan;
8. Bantuan dan tentang;
9. Keluar (logout sheet).

**Worker rows:**
1. switch, or "Tambah Mode Pemilik" when that side is inactive;
2. Pengaturan;
3. Penghasilan → `#/earnings`;
4. Profil saya (`work`, the shared profile component);
5. Aturan Kejujuran (`strikes`, §10.7);
6. Riwayat pekerjaan;
7. Peringkatmu → `#/leaderboard`;
8. Akun dan keamanan;
9. Bantuan dan tentang;
10. Keluar.

**Switch guard.** Switching to an inactive side opens a sheet ("Mode Tukang belum
aktif, aktifkan?" or the homeowner equivalent). Confirming opens the add-side form.

**Add-side form** (undrawn, P5 list; the logic lands in P4 with the gate):
- name;
- one trade from the six;
- daily rate, bounded by the D-01..D-04 band of the Rp140.000 seed median, so
  Rp98.000–Rp280.000; `rateUpdatedAt` is set to the form date;
- NIK (16 digits, hashed on submit);
- payout account (bank + number);
- one reference (name + phone).

Every field is SIMULASI. The brief names KTP/NIK, payout and references as the
completion fields. Trade and rate are added because a profile cannot match without
them. This is logged as a decision.

### 10.7 Strikes screen (R13), Akun (worker) > Aturan Kejujuran

Content, top to bottom:
1. The current ladder step, in the B-27/B-18 wording.
2. Each counted pelanggaran, with its date and its 90-day lapse date.
3. Light strikes (B-28) on their own line.
4. Recovery progress: "{n} dari 5 pekerjaan bersih" (B-21 is built).
5. The SIMULASI appeal entry, with the Final §3.3 rule that the worker may keep
   working while the appeal runs.
6. The reason and rebuttal text for each sanction event.

The screen uses only `.sheet`, `.note`, `.tag`, `.sim` and `.btn`.

### 10.8 Undrawn screens (P5) under the coverage rule

These use C components only, each listed in "Decisions I had to make" with a
screenshot:
- posting steps 2–18, flagged "token-and-shell only";
- chat list; Permintaan; earnings; posted (links to the review-step summary
  instead of repeating it; the survey card carries SIMULASI); redirect; power-out;
- strikes screen layout; demo panel; add-side flow; Akun sub-pages; booking sheet;
  offer screen; Rincian uang; worker Pesanan; review page; logout sheet;
- Gelap; Kontras tinggi; the 200% fallback;
- OTP error and lock; search holiday and empty; order decision states; complete
  states.

Photo removal (R21.2) and the sw version bump also land in P5.

## 11. Migration (R22)

This runs once in `lib/store.js migrateAppearance()` and `migrateAccounts()`, called
at module load (like `migrateScopes`). The order of rules:

1. **Appearance**, if `appearance` is absent:
   - legacy `halloween === true` → `halloween`;
   - else, if a legacy `theme` is saved → `light` maps to `terang` and `dark` maps
     to `gelap` (the halloween key is absent or false; brief §8 "follow the theme
     value");
   - else, if a legacy `palette` is saved → `violet` maps to `terang` and `navy`
     maps to `gelap`;
   - else, if any legacy key exists (halloween `false` only) → `terang`;
   - else → leave unset, so the first-run default (Halloween) applies.
2. **Contrast:** legacy `palette === "contrast"` → `contrast: true` over the mapped
   appearance.
3. **Cleanup.** The legacy `theme`, `palette` and `halloween` keys are deleted after
   mapping. `SHARED_KEYS` drops `palette`. Only the migration reader names it, as a
   string literal. The ban-list gate scans the settings UI and post-migration state,
   not `lib/store.js`'s migration function.
4. **Accounts:** add `sides` per §4.2 and `schema: 2`.

The service-worker `CACHE_VERSION` is bumped in P3 (shell) and in P5 (photos). Each
migration case has its own test.

**Precedence call:** when a legacy store has both `theme: dark` and
`palette: violet`, the explicit theme wins. Violet was the default palette, so it
says nothing about light versus dark. This is logged as a decision.

## 12. Chat sender (R12)

- **Sender.** `pages/chat.js` uses `const me = readerOf(getRole())`. `readerOf`
  already exists in the router (homeowner → `"owner"`, tukang → `"tukang"`); it moves
  to `lib/chat.js`. Both `send()` calls use `from: me`.
- **Default.** `messageItem(m, { revealed, me })` drops its `"owner"` default.
  Every caller passes `me` explicitly. A test renders a Worker Mode thread and
  checks which side the messages appear on.
- **Simulated reply.** `simulateReply(id, me)` replies as the other party, so in
  Worker Mode the reply comes from `"owner"`.
- **Worker-side thread.** On the first entry to the worker side for a seed-backed
  profile, one demo order is seeded with t03 as the tukang. It gets its opening
  system line, so the thread is visible in Worker Mode Chat. A flag key prevents
  re-seeding.

## 13. Rate data (R14)

**Rule.** Every `dailyRate` and `rateMax` must be ≤ Rp280.000. Only violating values
change. Order is kept within each comparison group (same trade and region, because
search, the rate light and FairPrice compare there). The Jabodetabek seeds are also
kept in their full original order, using Rp1.000 steps.

**Jabodetabek (dailyRate):**

| id | old | new |
|---|---|---|
| t01 | 450.000 | 280.000 |
| t02 | 350.000 | 279.000 |
| t08 | 340.000 | 278.000 |
| t09 | 330.000 | 277.000 |
| t05 | 320.000 | 276.000 |
| t10 | 310.000 | 275.000 |
| t03 | 300.000 | 274.000 |
| t06 | 300.000 | 274.000 |
| t11 | 290.000 | 273.000 |

All of these stay above t07's 270.000, so the original order holds.

**Bandung (dailyRate–rateMax):**

| id | old range | new range |
|---|---|---|
| t20 | 340–380 | 270–280 |
| t14 | 260–300 | 260–280 |
| t17 | 250–290 | 250–280 |
| t22 | 260–290 | 260–280 |
| t23 | 280–320 | 280–280 (shown as a single rate) |

- **t20 dailyRate.** The brief's violator list omits t20's dailyRate (340.000), but
  its "ALL tukang" rule covers it. t20 stays above t15 (bricklaying, 260–280).
- **Dates.** Every seed gets `rateUpdatedAt: "2026-11-20"`.
- **Knock-on effects.** AHSP wage bands are computed from seed tukang
  (`wageBands(…, TUKANG)`), so estimates move. Known pinned numbers:
  - `tests/smoke.mjs:194` pins t03's Rp300.000.
  - `tests/pricing.test.mjs:267-269` pins the kenek floor (195000). If the new seed
    mid no longer triggers the D-16 floor, the test keeps asserting D-16 on an
    explicit fixture instead of seed data. The rule assertion is unchanged; only the
    fixture changes.

  P2 runs the full suite, and every changed pin goes into the R24 table.
- **Median source: flagged, not changed** (Q1). The Final sets the seed cell median
  at Rp140.000 (D-05, AD-06). The app computes the rate-light and offer median from
  seed tukang bands (`lib/order.js:93-101`). This is a pre-existing contradiction
  with the Final. The brief scopes this session to the data cap, so it is recorded
  in the PR and STATUS.md and not changed.

## 14. Animations (R3.8)

1. **Pin press.** `.pin:active{transform:scale(.96)}`, with a 120 ms transform
   transition.
2. **Ghost peek.** The attic ghost (Halloween only, inside `.house`) runs a 16 s
   cycle. It rises from behind the window sill in the first 1.6 s, holds to 3.2 s,
   sinks by 4.8 s, and stays hidden for the remaining 11.2 s (the long pause).

Both sit inside `@media (prefers-reduced-motion: no-preference)`, so reduced motion
gets no animation at all. The existing six Halloween keyframes in `css/app.css` are
deleted. A gate counts exactly two `@keyframes` in app CSS.

## 15. Research notes (technique only; sources accessed 21 Nov 2026)

- **W3C, Understanding SC 1.4.4 Resize Text** (WCAG 2.1) and **Technique C32**
  (media queries and grid reflow):
  https://www.w3.org/WAI/WCAG21/Understanding/resize-text,
  https://www.w3.org/WAI/WCAG22/Techniques/css/C32.
  - These confirm the requirement: text at 200% without loss of content or
    function.
  - Changed: the fallback keeps the plain list as the full-function path, and the
    pins are an enhancement that can disappear.
- **Google Chrome, "Respect OS text scale" guide** (GoogleChrome/modern-web-guidance,
  2026) and **blink-dev "meta name=text-scale"** (Sep 2025):
  https://github.com/GoogleChrome/modern-web-guidance-src/blob/main/guides/accessibility/respect-os-text-scale/guide.md.
  - These say breakpoints must not assume default text size, and that px media
    queries do not react to text scaling.
  - Changed: the 200% detection uses a measured probe plus a `ResizeObserver`
    collision check, not a px media query.
  - Not adopted: the `<meta name="text-scale">` opt-in. The app and mockups size
    text in px, so the opt-in alone would change nothing. Converting to rem is out of
    scope, so this goes to STATUS.md Next.
- **mgifford/ACCESSIBILITY.md, SVG accessibility best practices** (GitHub):
  https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/SVG_ACCESSIBILITY_BEST_PRACTICES.md.
  - Interactive graphics need real controls with names and keyboard operation.
    Decorative SVG is `aria-hidden`.
  - Changed: the pins are HTML links over an `aria-hidden` SVG, not SVG `<a>`. They
    get native focus, the 48 px box and text sizing with no polyfill.
- **WCAG 2.5.3 Label in Name.** This gives the pin/list naming rule ("{name},
  {hint}" contains the visible "{name}").

The PR repeats these with what each changed. Any source added during tasks is added
there.

## 16. Testing strategy

### 16.1 New tests (all in `node --test` files; a new `tests/direction-c.test.mjs` per phase section)

- **P2:**
  - account migration: legacy → both sides;
  - demo number: both sides, owner first;
  - fresh number with the gate off: both sides;
  - own-profile lookup with no t03 fallback;
  - draft profile excluded from search and leaderboard;
  - NIK: raw digits never stored; second account refused; blocklist refused;
  - `sanctionsOf` states per class;
  - the service-event property test;
  - B-21 / S-05 recovery;
  - B-28 conversion;
  - appeal `canTakeNewWork`;
  - chat sender per role (text and photo), reply from the counterpart;
  - rate cap over all tukang;
  - `rateUpdatedAt` present.
- **P3:**
  - Halloween default with the radio model;
  - Terang/Gelap turn Halloween off;
  - each appearance migration case;
  - tokens ↔ CSS mirror for the six sets, with contrast floors per class;
  - DEMO is a button ≥48×48 on a real box;
  - the panel holds every demo control and no route renders one;
  - nav is docked with 3 and 4 tabs;
  - ban-list gates: no `gradient(` or `backdrop-filter`, no BETA key, no palette key
    in settings or post-migration state, no Halloween element in the header;
  - exactly 2 keyframes.
- **P4:**
  - side choice at first login (gate on);
  - returning login hides the other side;
  - switch guard → add-side form → new own profile;
  - arrival line for 3 sessions on both sides;
  - worker feed on Beranda, not on Permintaan;
  - strikes screen content;
  - "Posting Paket" id string;
  - rate source line rendering, and the 30-day stale marker;
  - pins and list share accessible names and order;
  - `data-pins="off"` at 2× probe size;
  - Rumah has no `.jpg`.
- **P5:**
  - no `.jpg` in app code or the sw precache list;
  - the posted screen links to the summary;
  - the survey step carries SIMULASI;
  - the alias block is gone.

### 16.2 Test rewrite table (planned; the PR carries the final version)

| Test (file:line on main) | Old assertion | New assertion | Required by | Phase |
|---|---|---|---|---|
| Gate 1 `gates:80-89` | retired palette tokens list | retired C list (no `--primary`, `--hero-*`, `--nav-rgb` after P5) | FM §8, decision 4.3 | P3 |
| Gate 2 `gates:91-99` | `.btn` uses `--primary`; scans `CODE` | `.btn` uses `--brand`/`--on-brand`; scans `APP_CODE` | brief §0 | P0 (scope), P3 (token) |
| Gate 3 `gates:101-145` | 4 owner tabs, floating frosted nav, Violet nav values | 3 owner / 4 worker tabs, docked, no blur | FM §4.1, brief §2 | P3 |
| Gate 5 `gates:156-164` | body 17px, h1 22px | body 16px/1.5, h1 28px (FM §8.5) | FM §8.5 | P3 |
| Gate 6 `gates:166-205` | palette × mode matrix | six appearance states | decision 4.4 | P3 |
| Gate 8 `gates:271-275` | photo src pattern incl. hero | no `assets/photos` in app code | brief §5.6 | P5 |
| Gate 11 `gates:316-330` | amber accent only on `.tag.demo` | DEMO uses `--warn-bg`/`--warn`; `--pumpkin` gone | FM §4.1, c.css | P3 |
| Gate RC-3 `gates:459-469` | photo aspect ratios, `--nav-clear ≥102` | no photo classes; nav clearance = docked bar height | brief §5.6, FM §4.1 | P3 (nav), P5 (photos) |
| design-audit R3.2 `:92-95` | palette short names | appearance radio names | decision 4.3 | P3 |
| design-audit R5 `:111-140` | palette blocks mirror tokens.js | six appearance blocks mirror tokens.js, per-class floors | R15 | P3 |
| design-audit R5.3 `:139` | no violet hex outside tokens | unchanged rule, scope kept | — (kept) | — |
| design-audit R6 `:185-200` | 2 Halloween svgs per region | residents only inside `.house`; none in header | brief §2 | P4 |
| design-audit R8 `:102-109` | banned words | + "daftar sebagai" | decision 4.1 | P1 |
| role-clarity `:240,:255` | `setPalette("navy")` shared | `setAppearance("gelap")` shared | decision 4.3 | P3 |
| flow-simplification R6 `:238` | 20 page imports in sw | unchanged (still 20) | — (kept) | — |
| smoke `:136-142,:143-171` | Akun sections, role sheet | C account rows, guard sheet | FM §4.2 | P4 |
| smoke `:183-186` | default tukang t03 by fallback | demo account's own profile t03 by assignment | decision 4.1 | P2 |
| smoke `:194` | t03 Rp300.000 | t03 Rp274.000 | brief §5.5 | P2 |
| smoke `:570,:584,:617-628` | feed on Permintaan | feed on Beranda; Permintaan has direct bookings | brief §5.1 | P4 |
| smoke `:673-674` | chat BETA key | no BETA key | decision 4.3 | P3 |
| smoke `:825-826` | sw `"v22"` + photo file | sw bumped version, no photos | brief §8, §5.6 | P3, P5 |
| pricing `:267-269` | kenek floor on seed data | same D-16 assertion; fixture only if the seed mid changes | brief §5.5 | P2 |
| browser-check palette loop `:488-532`, Halloween `:587-620`, approve-tukang clicks | palette × mode, 2 per region, demo buttons on page | six states, house residents, demo actions via the panel | decision 4.3, 4.4 | P3, P6 |

Tests encoding a Final rule or a money invariant are not edited: escrow properties
1–4, the B-27 ladder tests, the booking and completion properties. The pricing row
above changes a fixture, not its rule.

### 16.3 Checks (P6)

- **`node --test`:** passing count above 161, 0 fail.
- **Smoke:** 296 checks or more, exit 0. Smoke gets a printed count line so the
  number is exact rather than a grep.
- **`tests/browser-check.mjs`:** run, or marked NOT RUN.
- **`tests/c-check.mjs`:** ported from `check.mjs`, with the 404 console filter
  removed.
  - Coverage: the route list in both roles, id and en, the six states, 360 / 390 /
    412 px, plus a 200% pass. It logs in through the real OTP flow and sets role and
    appearance through the store.
  - Checks: overflow; text under 12 px or weight 500; per-class contrast; one DEMO;
    48×48 targets; resident overlap; console errors; Rumah height.
  - Output: a summary table for the PR.
- **`tests/route-sizes.mjs`:** the P11 method (headless Chromium, fresh context, SW
  off, sum of on-disk bytes of every requested `.js`). It runs in P0 and P6.
- **CSS:** raw bytes of `css/app.css` against 58,766.
- **Screenshots:** `docs/shots-c-app/<route>-<role>-<appearance>.png` at 390 px for
  Terang and Halloween, id. The PR shows them next to `mockup/directions/shots-c/`.

### 16.4 Size budget

The target is no growth: `css/app.css` ≤ 58,766 B, and per-route JS ≤ the P0 figures.
- **Expected savings:** the 6 palette blocks and NAV tokens; the frosted nav and
  hero CSS; 4 of 6 keyframes; most `components/halloween.js` (the residents become
  static SVG files, with no runtime code beyond placement); `escrow.js` page markup;
  `tukang-profile.js` duplication.
- **Expected additions:** `house.js` (about 9 KB, the house path data from c.js);
  `demo-panel.js` (about 3 KB); `identity.js` (about 1 KB); `radio-option.js`
  (about 1 KB).

`house.js` loads only with the home page, so only the Rumah route JS is at risk. If
it grows, the PR states the reason (the house is the hero; it replaces the hero
photo) and the measured numbers.

## 17. Open questions for the owner (please answer with the design approval)

Each has a default I will apply if you approve without comment.

- **Q1 Median source.** The app computes the rate-light and offer median from seed
  tukang bands. The Final sets the seed median at Rp140.000 (AD-06).
  *Default:* flag it in the PR and STATUS.md, and do not change the computation
  this session.
- **Q2 Fraud class semantics (§8.2).** *Default:* the class sets which sides, §1 sets
  the consequence, and fraud strikes count on both ladders.
- **Q3 Returning login.** Brief §4.1 says "login-returning hides the other-side
  button". It is unclear whether that applies always or only when the other side is
  inactive. *Default:* always hide, per the approved R9.2. Switching then happens
  only in Akun or through the arrival line.
- **Q4 Rate table (§13).** This uses Rp1.000 steps to keep the full Jabodetabek
  order. *Default:* as tabled. The alternative is rounder Rp5.000 values with ties
  across different trades.
- **Q5 Add-side form fields (§10.6).** The form adds trade and daily rate to the
  brief's completion fields. *Default:* include them, with the D-band bounds.

## 18. Decisions I had to make (seed list for the PR)

1. Earnings stay in Akun. Final §3.5 says "drawer"; the app and mockups have none
   (owner-agreed handling).
2. The router keeps 20 page modules. `escrow` delegates to order detail and `book`
   renders the scope screen (§5).
3. Nav only on tab roots (FM §4.1).
4. Pin tab order follows the list, not the mockup's `PINS` array (§6).
5. Pins are HTML overlays positioned in percent. The fallback is probe plus
   collision (§6).
6. Gelap illustration = the night set, unhaunted (§7.3).
7. The demo account's worker profile is t03, assigned rather than a fallback
   (§4.2). Worker-screen mockups show t13; the app shows the account's own data.
8. A draft profile sees the feed, and "Saya bisa" is disabled until complete
   (§10.4).
9. B-21 is built. Light strikes are not erased by recovery (§9).
10. Theme beats palette in legacy migration (§11).
11. A stopped screen inherits new colours through the alias block (§7.1).
12. The `meta text-scale` opt-in is not adopted, because the app is px-based (§15).
13. The add-side form includes trade and rate (§10.6).
14. The side-choice lead text keeps "Satu akun bisa dua-duanya. Pilih sisi untuk
    sekarang." and replaces only the "pindah kapan saja" sentence.

## 19. Phase-to-requirement map

| Phase | Requirements | Exit condition |
|---|---|---|
| P0 | R1 | Baseline doc and Gate 2 scope committed; unit 162/162; smoke 296; draft PR open |
| P1 | R4, R5 (except the token table), R9.5 banned word | Final diff = §3.29 + Status line only; steering, README and STATUS edits; tests green |
| P2 | R6, R10 (data), R11 (logic), R12, R13.2 logic, R14, R22.4 accounts | New P2 tests green; looks unchanged; gate flag off |
| P3 | R15–R18, R5.2, R22.1–R22.3, R23 (shell gates), R24 shell rows | Six states, docked nav, DEMO button, panel; sw bump; green |
| P4 | R7–R9, R13 screen, R19, R20, R24 screen rows | Gate flag on; drawn screens converted; green |
| P5 | R2.5–R2.7, R21, R22 (photos and sw), alias block removed | Undrawn screens converted or STOPPED; green |
| P6 | R25–R27 | Checks run (or NOT RUN), screenshots, PR finalised, not merged |
