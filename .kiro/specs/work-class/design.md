# Automatic Work Class (P5): Design

## Modules
- `lib/work-class/classify.js` (pure): `classify(input)` -> record
  `{ v, class, hours, days, team, source, decidedBy, reasons, input }`;
  `classOfHours`, `difficultyFactor`, `CLASSES`, `WHOLE_HOUSE_JOBS`.
- `lib/work-class/inputs.js` (pure): `workClassInput(job, answers, { x, e })`
  builds the input from the posting answers, the P4 AHSP estimate `x`
  (`lib/pricing/engine.js`) and the demo estimate `e` (`lib/estimate.js`).
- `lib/work-class/lock.js` (pure): `sealPost`, `checkSave`, `recalcEntry`,
  `pendingMismatch`, `WorkClassLockedError`.
- `lib/work-class/index.js`: the one import point for every caller.
- `components/work-class.js`: rendering only (card, Pesanan line, old/new,
  changes, history). No control that sets a class.
- Rules in `lib/config.js` `WORK_CLASS` (thresholds from the brief,
  difficulty figures as proposals).

## Duration
```
baseDays = AHSP: sum of OH over every role of the plan (A4)
           demo: units / job.perDay                     (A5, no floor factor)
factor   = (1 + perExtraFloor x (floor - 1)) x (1 + accessExtra[access])
days     = baseDays x factor / team
hours    = days x 7
class    = hours < 3 -> ringan; hours <= 14 -> sedang; else berat
           heavy condition -> at least sedang; whole-house painting -> berat
```
`team` is the team the estimate uses (chosen, else suggested). Every step is
monotone in the work size for a fixed team and fixed answers, so a larger
area never lowers the class (Property 2).

## Reasons
Ordered list of codes with numbers: the deciding one first (`wholeHouse`,
`condition`, or the threshold `band`), then `duration`, the source (`ahsp`
with OH and item codes, or `demo` with the productivity figure), `scale`,
`sizeAssumed`, `floor`, `access`. The screen translates them (i18n `wc.*`).
The demo source is shown with the SIMULASI tag and never says AHSP.

## Whole house
`whole_house` is added to the room answers for `paint_interior` and
`paint_exterior` outside Renovasi (`roomsOf` in `lib/posting.js`). The price
estimate is unchanged by this answer (it still prices the measured walls).

## Lock
- Publish stores `workClass` (the record) and `classHistory`
  (`[{ kind: "publish", at, record }]`).
- `getPosts()` returns every job through `sealPost`: a Proxy that throws
  `WorkClassLockedError` on any assignment, redefine or delete of
  `workClass` / `classHistory`, and on any mutation inside them. A Proxy is
  used (not `Object.freeze`) so the refusal also throws in sloppy-mode code
  such as the browser console.
- Every write goes through `savePost`, which calls `checkSave(prev, next)`:
  - new job: the record must equal `classify(record.input)` (system
    computed) and the history must be the one publish/legacy entry;
  - existing job: the history is append-only; the class may change only with
    exactly one new `recalc` entry whose `from` is the stored record and whose
    `to` is the new record, and the new record must be system computed;
    otherwise only `seen` confirmations may be added.
- Older jobs without a class get one once (`legacy` entry, E5).

## Field mismatch
`reportMismatch(id, { photo, size })` recomputes the class with the stored
answers, the corrected size and the stored team (AHSP recomputed for the new
size, demo otherwise), and appends `{ kind: "recalc", from, to, photo,
changes: [size, hours?, class?] }`. `pendingMismatch(post)` is true until a
`seen` entry exists for both `owner` and `tukang`; `canContinue(post)`
(survey rule AND no pending mismatch) blocks booking from the job.
`canBook` and the survey logic are unchanged (G2). The price snapshot is not
recalculated (class only).

## Calibration (recorded, needs a decision)
- The 3 x 4 m room repaint (42 m2, 3.8.11.1, 4.4814 OH) is sedang with a team
  of 3 (1.49 days, 10.5 h) and berat with a team of 2 (2.24 days, 15.7 h). The
  posting suggests 2 for that room, so by default it shows berat. With a
  faded/peeling wall, 3.8.2 washing adds 6.6 OH and it is berat for any team.
- The suggested team comes from the demo scale and can grow with the area, so
  a slightly bigger job can get a bigger suggested team and a lower class.
  Property 2 therefore holds for a fixed team.

## Tests
`tests/work-class.test.mjs`: Properties 1-4 (200 seeded iterations each)
and the three unit pins. Smoke checks: review card (mapped + unmapped),
stored record, Pesanan line (mapped + unmapped), direct-edit refusal, job
page card + history, mismatch flow, room options, gate source.
