# Guided Posting: Design

Follows `.kiro/steering/` (stack locked, Midnight Violet unchanged). The login
flow, the design tokens and the 5-item bottom navigation are not touched. Two
routes are added; both highlight the existing Cari tab.

## Flow
```
Home search bar / Cari tab / "Cari tukang" button
        -> #/search            problem choices (big icons)      step 1
        -> #/post/<problem>?step=photo     photo of the work area step 2
        -> #/post/<problem>?step=measure   measurements          step 3
        -> #/post/<problem>?step=review    checkable summary     step 4
        -> publish
        -> #/posted/<postId>   success + matching tukang
        -> #/worker/<id>?post=<postId>     existing worker profile (back returns to the matches)
        -> #/search?q=<skill>              existing search
```
- Home: the search bar becomes a link bar to `#/search` (no keyboard on Home).
  Typed search stays on Cari, below the problem choices.
- `#/search` with no `q` and no `trade` shows: the unfinished-draft card (if
  any), the problem choices, then the existing search bar, trade chips and
  tukang list. With `q` or `trade` it behaves exactly as before.

## Data (`data/problems.js`)
`PROBLEMS`: 8 everyday problems. Ids are i18n keys (`post.problem.<id>`).
- `id`, `icon` (Lucide name), `skills` (catalog ids from `data/skills.js`,
  used to match tukang), `fields` (which measurements to ask, in order, from
  `rooms`, `size`, `floors`, `points`), `second` (`width` or `height`, the
  second side of `size`), `basis` (how work quantity is computed),
  `perDay` (work units one tukang does in a day, demo proposal),
  `defaults`, `materials` (`{ price: <price id>, per: <units per work unit> }`),
  `partial` (some materials are not in the price list).
- Problems: leaking_roof, wall_painting, clogged_drain, broken_door,
  cracked_wall, broken_tiles, ceiling_damaged, electrical_problem.
- `FIELD_LIMITS`: min, max, step and quick picks per answer
  (`rooms`, `length`, `width`, `floors`, `points`); `SIZE_PRESETS`.

## Logic
`lib/estimate.js` (pure, no storage, no markup):
- `normalizeAnswers(problem, raw)`: keeps only the fields of the problem,
  clamps to `FIELD_LIMITS`, snaps to the step, falls back to the defaults.
  Corrupt stored drafts therefore never break a screen.
- `quantity(problem, answers)`: `area` = length x width; `roomWalls` = rooms
  x 2 x (length + width) x wall height; `roomArea` = rooms x length x width;
  `points` = points. Rounded to 6 decimals before any `ceil`.
- `estimate(problem, answers)`:
  - person-days = quantity / `perDay` x floor factor
    (`1 + POSTING.perExtraFloor x (floors - 1)`).
  - scale: `small` (up to `POSTING.scale.smallMaxPersonDays`), `medium` (up to
    `mediumMaxPersonDays`), else `large`. Crew from `POSTING.crew`.
  - duration (working days) = `max(1, ceil(person-days / crew))`.
  - materials: per item `max(1, ceil(per x quantity))` units; cost per tier
    (economy, standard, premium) from `data/prices.js`.
  - wage range: lead tukang daily rate min..max among the seed tukang whose
    skills match (not helpers) x days, plus `(crew - 1)` helpers at the
    lowest seed helper rate x days.
  - total: `low` = economy materials + wage low, `high` = premium materials
    + wage high, `mid` = standard materials + wage mid. Always
    `low <= mid <= high`. All amounts are whole rupiah.
  - `pricesUpdatedAt`: the oldest `updatedAt` of the price items used.

`lib/posting.js` (localStorage through `lib/store.js`):
- Drafts: `mytukang:postDrafts` = `{ [problemId]: { problem, step, photo,
  answers, checked, updatedAt } }`. One draft per problem. Read through a
  sanitizer (unknown problem, bad step, non-image photo, bad numbers are
  repaired or dropped). `openDraft`, `saveDraft`, `setAnswer(s)` (a changed
  answer clears the ticks of the dependent lines), `setChecked`, `setStep`,
  `setPhoto`, `clearDraft`, `latestDraft`, `draftProblems`.
- `SUMMARY_ITEMS` = jobType, size, scale, duration, materials, wage, total.
  `unchecked(draft)` lists the lines still to tick.
- `publish(problemId, now)`: refuses while a line is unticked; otherwise
  saves `{ id, problem, answers, photo, estimate, status: "open", createdAt }`
  in `mytukang:posts` (the estimate is a snapshot) and deletes the draft.
- `matchTukang(problem, list, city)`: tukang with at least one matching
  skill, ordered by `rankNearby` (area, rating, reviews, name).

`lib/photo.js` (browser only): `readPhoto(file)` decodes the image, scales
the long side to `POSTING.photoMaxSide` and returns a JPEG data URL, so a
draft stays small enough for localStorage.

## Auto-save (Req 4)
Every tap writes the draft immediately (answer, tick, photo, step). There is
no "Save" button and nothing to lose when the app is closed. The screen says
so ("Draft saved on this phone"). Reopening shows the draft card on Cari and
Home; it opens the saved step. `#/post/<problem>` itself also resumes.

## Screens
All use existing tokens and components; see `css/app.css` "Guided posting".
- Cari: draft card (tonal button), 2-column problem grid. Each choice is a
  big link (min height 112px, 56px icon in the tint circle, 17px/700 label).
  A choice with a saved draft carries the tag "Draft".
- Step header (steps 2 to 4): back link, "Step n of 4", 4-segment progress,
  `h1`, one-line lead. Sticky bottom bar with the one filled button.
- Photo: example picture (viewfinder) and caption, a preview or an empty
  camera card (tint, not grey), tonal "Take or choose a photo" label around a
  file input, "Remove photo" link. "Next" is always enabled, so the photo
  is encouraged, not forced.
- Measure: one card per field with an example picture and caption:
  rooms (stepper 1-10, quick picks), size (two steppers in 0.5 m steps and
  size presets), floors (3 big radio buttons), points (stepper 1-20, quick
  picks). A live line shows the work quantity ("Walls to paint: about 84 m2").
- Review: header with the job icon and the photo thumbnail, then 7 check
  rows (job type, size, scale estimate, duration, materials, wage range,
  total), `sim` tag, price date note. A native checkbox sits in each label
  (48px target, tick icon, not colour alone). Pressing Publish with unticked
  lines shows an inline error (what, why, next step) and moves focus to the
  first one. The primary button stays enabled (disabled styling would need
  faded text).
- Posted: success card (pumpkin glow + peeking ghost, check icon when
  Halloween is off), job summary, matching tukang cards (to the worker
  profile with `?post=`), one filled button to the existing search. Empty
  match: the Halloween stage.
- Discard: a link on every step opens the existing confirmation sheet that
  names the job.
- Worker profile: with `?post=<id>` the back link returns to the matches.

## Halloween
Header pumpkin (existing). Success: pumpkin + ghost. Review card: one hanging
bat on the top edge. Empty match: the six-detail stage. All come from
`components/halloween.js`, so the toggle removes them.

## i18n
New keys in both dictionaries under `post.*` and `posted.*` (never under the
seed prefixes the smoke test audits). Plural forms use `.one` and `.other`.
No brackets in values. Numbers use the locale separator (`3,5` / `3.5`).

## Offline
Add the new files to `sw.js`; bump `CACHE_VERSION` to `v9`.

## Out of scope (later sessions)
AHSP-based estimates and work class, publishing jobs to tukang (requests,
quotes), listing published jobs in Pesanan, editing a published job,
IndexedDB storage for photos.
