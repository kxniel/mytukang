# Guided Posting (revised, P3): Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: the power outage opens `pages/power-out.js` (Tier 2 in-app, EL-01); unmapped jobs show "price not yet verified".

Follows `.kiro/steering/`. Stack unchanged (vanilla ES modules, hash routing,
localStorage, no build step). Login is not touched. Requirement ids refer to
`requirements.md`.

## Flow and routes
```
Home search bar / Cari tab -> #/search  (entry card "Post a job" + draft card + tukang search)
#/post                         resume the draft at its step, or start at "package"
#/post?step=<step>             one topic per screen
#/post?step=job&all=1&q=<w>    "See all" + job search
#/redirect/<id>                referral: leaking_roof | clogged_drain | new_build | large_reno
#/power-out                    "Listrik mati": the in-app Tier 2 emergency job (EL-01); #/redirect/power_out opens it too
#/posted/<postId>[?new=1]      success (new=1) or job status + survey card + matching tukang
#/orders                       published jobs (homeowner) + bookings
#/requests                     tukang tab "Permintaan": open jobs that match my skills
#/worker/<id>?post=<postId>    booking is blocked while that job's survey is not done
#/booking/<id>                 booking + start work / handover simulation (drives availability)
#/post/<legacyProblemId>       v1 links: out-of-scope ids open the redirect, others the new flow
```
Steps (`stepsFor(draft)`, pure): `package`, `reno` (Renovasi only), `trade`,
`job`, `type` (skipped when the job has one work type), `photo`, `room`,
`size`, `condition`, `material` (skipped when the job lists no material),
`design` (only jobs with `design`), `pay`, `team`, `schedule`, `access`,
`meals` (only Medium/Heavy), `review`. The progress bar shows "Step n of N"
from the same list.

## Data
`data/catalog.js` (all ids are i18n keys, `gp.*`):
- `PACKAGES`: `renovation`, `finishing`, `repair` (Lucide icon each).
- `JOBS`: `{ id, trade, packages[], common, skills[], types[], basis,
  perDay, materials[], design, defaults }`. `basis`: `area` (length x width),
  `wall` (length x height), `roomWalls` (walls of one room from length x
  width x `POSTING.wallHeight`), `points` (count). `materials`:
  `{ price: <data/prices.js id>, per }` or `{ item: <name key> }` (not in the
  example price list). Every trade has at least one job in every package.
- `REDIRECTS`: the 3 out-of-scope problems (shown on the job screen under
  "Not here?" and in job search) plus `new_build` (package screen) and
  `large_reno` (Three-Question Test). Each has a target: `phase2_roofing`,
  `phase2_plumbing`, `certified_partners`, `sbu_partners`.
- `CONDITIONS[trade]`: 3 trade-specific condition ids (+ `new_area`, `unknown`).
- `DESIGNS[kind]`: options for `paint`, `tile`, `ceiling`, `door` (+ `unknown`).
- `ROOMS`, `FLOORS` (1–3), `WINDOWS` (`w08`, `w10`, `w13`, `flex`),
  `ACCESS` (`car`, `motorbike`, `walk`, `unknown`), `LOCATIONS`, `MEALS`,
  `MATERIAL_TIERS` (`economy`, `standard`, `premium`, `unknown`).
- `data/trades.js`: adds `file` (final icon name: batu, kayu, cat, keramik,
  plafon, serabutan).
- `lib/config.js` `POSTING`: adds `scheduleMaxDays: 60`, `dateChips: 14`,
  `surveyFeeRupiah: 50000` (proposal), `reno: { maxRupiah: 200000000,
  maxWorkers: 25 }` (shown as text only).

## Draft (`mytukang:postDraft`, one draft)
```
{ v: 2, step, package, reno: { structure, addFloor, large, oneRoom }, trade, job,
  type, photo, room, floor, size: { length, width, points, unknown },
  condition, materials: { <key>: tier }, design, pay, team, date, window,
  access, location, meals, surveyOptIn, updatedAt }
```
`sanitizeDraft()` repairs any stored value (unknown ids dropped, numbers
clamped to `FIELD_LIMITS`, photo must be an image data URL, `pay` cleared (to be
answered again) when Borongan is no longer allowed, `team` limited to 1–3).
Changing the package clears a job that is not in it; changing the trade
clears the job; changing the job resets the job answers to its defaults.
v1 drafts (`mytukang:postDrafts`) are ignored.

## Rules (`lib/posting.js`, pure)
- `renoOutcome(draft)`: `refer` at once on any `yes` among the 3 questions or
  `no` on One Room, One Floor; else `incomplete` until the 4 answers exist;
  else `ok`.
- `surveyReasons(draft)`: `renovation`, `unknown_type`, `unknown_size`,
  `unknown_condition`, `reno_unknown`, `owner_asked`. Survey mandatory when
  the list is not empty.
- `photoRequired(draft)`: work type is not `install`.
- `boronganAllowed(draft)`: work type known, size known, condition known.
- `suggestedTeam(draft)`: the crew of the estimate (1/2/3); `team` defaults to it.
- `stepError(draft, step)`: an i18n key when a step is not complete, else "".
  `firstIncomplete(draft)` is the first step with an error.
- `publish(draft, now)`: refuses while any step is incomplete or the job is
  referred; saves `{ id, v: 2, answers, photo, estimate, survey: { required,
  reasons, fee, status }, status, createdAt }` to `mytukang:jobPosts`;
  deletes the draft. Status `survey_needed` when a survey is mandatory, else
  `open`. `paySurvey(id)` -> `survey_scheduled`; `finishSurvey(id)` -> `open`.
  `canBook(post)` = no survey needed or survey done.
- `matchTukang(job, list, city, isOff)`: skill match, `rankNearby`, minus
  tukang who are Libur.

## Estimate (`lib/estimate.js`, pure)
`estimateJob(job, draft)`: quantity from `basis` (unknown size -> the job
defaults, flagged `sizeAssumed`), person-days = quantity / `perDay` x floor
factor (`1 + POSTING.perExtraFloor x (floor - 1)`), scale -> class
`light`/`medium`/`heavy`, suggested crew from `POSTING.crew`, duration =
ceil(person-days / team). Materials: listed price items in the tier chosen
per material (`unknown` -> standard, flagged); unpriced items are listed
without a price. Wage range from the seed lead rates x days + (team - 1)
helpers. Totals low/mid/high, whole rupiah, `low <= mid <= high`. Same demo
figures as v1; nothing AHSP.

## Availability (`lib/availability.js`)
- Pure `availabilityOf(tukang, { offIds, bookings })` ->
  `{ state: "available" | "working" | "off", offPending }`.
  Working = a booking of that tukang in status `in_progress`, or the seed flag
  `seedStatus: "working"`. Off = the manual flag (`mytukang:availability`)
  or the seed flag `seedStatus: "off"`. Working wins over Off, so Libur
  switched on mid-job is `offPending` and starts after handover (C5).
  Nothing ever sets Off automatically (C4).
- Storage: `setOff(tukangId, on)` (manual, tukang mode only), `isOff(id)`
  (effective Off, used by matching and "Tersedia Hari Ini").
- `lib/booking.js`: `startWork(id)` (`active` -> `in_progress`) and
  `handover(id)` (`in_progress` -> `done`); any other transition is refused.

## Screens
- Package (screen 0): 3 big cards (icon, name, one line) + a link card "Build
  a house from scratch?" -> referral.
- Reno: 4 yes / no / don't know rows (the 3 test questions + One Room, One
  Floor), a note on the survey fee.
- Trade: 2-column grid of 6 big cards: final icon 48px (`assets/icons/`,
  light / `dark/` / `halloween/` by theme), name, one example sentence.
- Job: common jobs as big cards; "See all" opens the full list with a search
  box (`type="search"`, short words); "Not here?" rows for the 3 redirects.
- Type, room, condition, design, pay, team, access, meals: `.opt` cards
  (radio inputs, 2px primary ring when selected, check icon, one-line hint).
  Borongan, when not allowed, is a plain card with a lock icon and the
  reason (solid text, not faded, not selectable).
- Photo: v1 control; required state shows "Required" and an inline error.
- Size: v1 steppers + presets with a top-down (`size`) or front (`wall`)
  diagram, plus a "Don't know — ask the tukang to measure" card.
- Material: one card per material with the 4 tiers, each with example brands
  and a small drawn tier picture.
- Schedule: 14 date chips from tomorrow + a native date picker limited to
  tomorrow..+60 days + "Not sure yet"; 4 arrival windows.
- Review: 12 `<details>` rows (summary line + detail + Change link),
  SIMULASI tag, "demo estimate" note, survey card when needed. Publish is the
  one filled button; an incomplete step shows an inline error naming it.
- Posted: success (pumpkin + ghost) when new; status pill; survey card
  (fee, prepaid, deducted, load-bearing note) with "Pay survey (SIMULASI)"
  then "Mark survey done (SIMULASI)"; matching tukang with their state.
- Orders: "Your published jobs" cards (job, package · trade, schedule,
  status pill, demo total with SIMULASI) above the bookings.
- Requests (tukang): open jobs matching the tukang's skills; when Libur, a
  notice instead of the list.
- Home (homeowner): "Tersedia Hari Ini" Stories row (max 8 Available tukang,
  64px initials avatar with violet ring, first name, trade). Home (tukang):
  status card with the current state and the Libur switch.
- Booking detail: "Job status (SIMULASI)" card: Start work / Handover.

## Navigation
`components/bottom-nav.js`: `NAV = { homeowner: [home, search, orders, chat],
tukang: [home, requests, orders, chat] }`, each with an icon file name
(`beranda`, `cari-tukang`, `permintaan`, `pesanan`, `chat`). Markup per tab:
`<a class="tab"><span class="ti"><img class="ico"><b class="dotn"></b></span>
<span class="tl"></span></a>`. Icons copied from `mockup/assets/icons/` to
`assets/icons/` (dark set, Halloween set, light trade set). CSS values from
`mockup/index.html` lines 310–320, with the owner correction (bar 64px,
padding 6px, indicator 56x32, icons 24px, sticky bars 102px from the bottom);
the mockup and design.md are updated to the same numbers. Badge font is 12px (not the mockup's
11px) because design.md and gate 5 set 12px as the minimum text size.
Header: brand + DEMO + avatar link (40px initials) to `#/account`.
Account and Settings highlight no tab (the avatar has `aria-current`).

## i18n
New keys under `gp.*`, `nav.*`, `avail.*`, `orders.*`, `req.*`, `redirect.*`.
Old v1 `post.*`/`posted.*` keys that are no longer used are removed. Same
keys in both files.

## Offline
New files added to `sw.js`; `CACHE_VERSION` -> `v10`.

## Tests
Existing suites updated where they encoded superseded v1 behaviour (5-item
nav, 8 problems, 7 ticked lines). Gate 4 scans app code only (the approved
mockup's own build script is not app code). Gate 8 allows the final category
icon images (`img.cat-ic`), which design.md requires, while still forbidding
photo placeholders.

## Out of scope (next sessions)
AHSP pricing and the scored work class, real Borongan price, sending jobs to
tukang as requests with "Saya bisa", editing or cancelling a published job,
the Akun drawer, chat threads and unread counts (the Chat badge shows only
when a count exists), photos in IndexedDB.
