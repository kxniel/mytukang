# Automatic Work Class (P5): Requirements (Feature Spec, Requirements-First)

Sources: the owner brief for P5, `.kiro/steering/` (tech.md "Work class
(automatic)", product.md "Penalties, strikes, warranty, guarantee",
structure.md data model `Job` "work class locked after posting"), STATUS.md,
`lib/posting.js`, `lib/pricing/` (P4 engine), `lib/estimate.js` and
`data/catalog.js`.

Steering note: tech.md describes a 0-100 score (volume, difficulty, risk,
condition). The P5 brief replaces that with a duration rule (hours of labour).
This spec follows the brief. The locked examples in tech.md (one wall =
Light, one room = Medium, whole house = Heavy) are kept as checks where the
formula allows them (see D3 and design.md "Calibration").

Language note: the repo is English only. Indonesian words in quotes are UI
strings and live only in `lib/i18n/id.js`. The class ids `ringan`, `sedang`,
`berat` are domain ids set by the brief (like `kenek`, `borongan`).

## User stories
- As a homeowner, I want the system to set the size class of my job, so that
  neither I nor the tukang can talk it up or down.
- As a tukang, I want to see why a job has its class, so that I can trust the
  inspection timer, warranty and survey rules that follow from it.
- As both parties, when the job on site is bigger or smaller than posted, I
  want the system to recalculate the class from a photo and the corrected
  size, and show both of us the old class, the new class and what changed.

## A. Classes and duration (EARS)
A1. THE SYSTEM SHALL give every posted job exactly one class: `ringan`
    (Indonesian UI string "Ringan"; English UI "Light"), `sedang` ("Sedang";
    "Medium") or `berat` ("Berat"; "Heavy").
A2. One working day SHALL be 7 labour hours. Duration in hours =
    working days x 7.
A3. THE SYSTEM SHALL classify by duration: under 3 working hours = ringan;
    3 working hours up to and including 2 working days (14 hours) = sedang;
    more than 2 working days = berat.
A4. WHERE the job has an AHSP plan (P4, `lib/pricing/`) THE SYSTEM SHALL take
    the working days as the total labour OH of the plan (every role:
    Pekerja, Tukang, Kepala Tukang, Mandor) divided by the chosen team size.
A5. WHERE the job has no AHSP plan THE SYSTEM SHALL take the working days
    from the demo productivity figures: work units / `perDay` of the catalog
    job, divided by the chosen team size.
A6. The chosen team size SHALL be the team answer of the posting flow, or the
    system suggestion when the homeowner has not chosen one (the same team the
    estimate uses).
A7. Scale SHALL follow the posting basis rules (`lib/estimate.js`
    `quantity`): area, wall, room walls or points. An unknown size SHALL use
    the job's common size, and the reasons SHALL say the size is assumed.

## B. Difficulty signals
B1. Floor height: THE SYSTEM SHALL add the existing posting factor per floor
    above the first (`POSTING.perExtraFloor`, 15% per floor) to the duration.
B2. Access: WHERE materials must be carried on foot (access "walk") THE
    SYSTEM SHALL add `WORK_CLASS.accessExtra.walk` (10%, proposal, needs
    approval) to the duration. Other answers add nothing.
B3. Condition: WHERE the condition is a heavy one (`WORK_CLASS.heavyConditions`:
    cracks_large, rotten, many_broken, sagging, heavy; proposal, needs
    approval) THE SYSTEM SHALL classify the job at least `sedang`.
B4. The same factors SHALL apply to AHSP and demo durations, and the demo
    base SHALL NOT include the floor factor twice.

## C. Hard rule
C1. Whole-house painting (`paint_interior` or `paint_exterior` with the room
    answer "whole_house") SHALL ALWAYS be `berat`, whatever the duration.
C2. THE SYSTEM SHALL offer the room answer "whole_house" (Indonesian UI string
    "Seluruh rumah"; English UI "Whole house") only for `paint_interior` and
    `paint_exterior`, and never in the Renovasi package (One Room, One Floor).

## D. Output and reasons
D1. The classifier SHALL be pure (no storage, no DOM, no clock) and live in
    `lib/work-class/`.
D2. It SHALL return the class, the hours and working days, the duration
    source (`ahsp` or `demo`) and the list of reasons that decided it, each a
    code with its numbers (scale, source with OH or productivity, duration,
    floor, access, condition, whole-house rule, assumed size, threshold).
D3. Unit pins: a Ringan case, a Sedang case (the 3 x 4 m room repaint) and a
    Berat case (whole-house painting).
D4. A job without an AHSP plan SHALL still get a class from the demo figures,
    labelled "demo productivity, not AHSP" with the SIMULASI tag, and SHALL
    never be labelled AHSP-derived.

## E. Lock
E1. THE SYSTEM SHALL compute the class at the review step and show it there
    with its reasons.
E2. On publish THE SYSTEM SHALL store the class record (class, numbers,
    reasons, inputs, time) on the published job and SHALL show it in Pesanan
    and on the job page.
E3. No screen SHALL offer a control that edits the class.
E4. WHEN code tries to change a stored class directly (assign, delete,
    mutate the reasons, or save a job with a different class) THE SYSTEM SHALL
    refuse it (throw) and keep the stored class.
E5. Older stored jobs without a class SHALL get one once, from their stored
    answers and estimate snapshot, recorded in their history.

## F. Field mismatch (SIMULASI)
F1. The job page SHALL offer "Laporkan ketidaksesuaian lapangan" (Indonesian
    UI string; English UI "Report a field mismatch"), labelled SIMULASI. It
    needs a photo and a corrected size answer.
F2. WHEN a mismatch is reported THE SYSTEM SHALL recalculate the class from
    the stored answers with the corrected size and the stored team, and SHALL
    append a history entry with the old record, the new record, what changed
    (size, hours, class) and the photo. It SHALL never overwrite silently.
F3. Until both parties have seen the change (two simulated confirmations:
    homeowner and tukang) THE SYSTEM SHALL show the old class, the new class
    and what changed on the job page, and SHALL block booking from that job
    (work does not continue).
F4. The history SHALL be append-only and shown on the job page.

## G. Gates
G1. The meals question and the survey question (the meals step) SHALL be
    asked for `sedang` and `berat` jobs only, and the class SHALL be read only
    from `lib/work-class/`. The demo estimate SHALL no longer return a class.
G2. The Three-Question Test, the survey reasons, the survey fee and the
    survey-before-booking rule SHALL stay exactly as they are.

## H. Tests
H1. Property tests (seeded fast-check-style harness, at least 100 iterations
    each), tagged `// Feature: work-class, Property N: <title>`:
    1. the class is always one of ringan, sedang, berat;
    2. a larger area never lowers the class (same job, answers and team);
    3. whole-house painting is always berat;
    4. the stored class refuses direct edits.
H2. Unit tests: D3.
H3. `node --test` and the smoke suite pass; `node --check` is clean on new
    files; the app loads with zero console errors; the review step and
    Pesanan show the class and reasons for a mapped and an unmapped job.
