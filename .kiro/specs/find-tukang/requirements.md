# Find a Tukang (P6): Requirements (Feature Spec, Requirements-First)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: Quality = (Bayesian rating - 1) / 4 and a continuous FairPrice (E-11, E-14, AD-06); the position-1 label "Disarankan" (E-10); the search screen carries a SIMULASI label (§3.28); the availability state key `homecoming` (was `mudik`).

Sources: the owner brief for P6, `.kiro/steering/` (product.md "Matching and
ranking", "Plate-code geography"; tech.md "Ranking (E-11) and leaderboard";
design.md "Tukang list row", "Imagery and copy"; structure.md `TukangProfile`),
STATUS.md, `data/tukang.js`, `data/trades.js`, `data/holidays.js`,
`lib/availability.js`, `lib/pricing/` (P4 wage bands and traffic light) and the
approved mockup screen "2 · Cari Tukang" (`mockup/index.html`, `#s-cari`).

Notes:
- There is no `AGENTS.md` in the repo; the steering files are the rules.
- The repo is English only. Words in quotes are UI strings and live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- Keputusan Final references: JK-04 (three availability states), E-07
  ("Saya bisa" limit), E-11 (ranking score).
- STATUS.md had "needs approval: a tukang who is Bekerja stays visible in
  matching". The P6 brief decides it: Bekerja on the requested date means
  unavailable for that date (A4).

## User stories
- As a homeowner, I want to see at most 5 tukang who can really come on my
  date, best first, so that I can choose quickly without calling around.
- As a homeowner, I want each card to show who the tukang is, where they work,
  how good they are and whether the price is fair, but never their home address.
- As a homeowner, when my date is a public holiday, I want to see the holiday
  and emergency rates before I book, so that there is no surprise.
- As a tukang, I want to see open jobs I can actually take, say "Saya bisa"
  (English UI "I can do it") or "Tidak cocok" ("Not a fit") with a reason,
  without being punished for saying no.
- As a new tukang, I want a fair chance to be seen next to experienced tukang.

## A. Hard candidate filter (EARS)
A1. THE SYSTEM SHALL check every tukang against one job with these checks, in
    this order, and stop at the first check that fails (the failed check is the
    reason): (1) skill, (2) service radius, (3) availability on the requested
    date, (4) special competence, (5) calendar lock.
A2. Skill: THE SYSTEM SHALL pass a tukang only WHEN at least one of their
    skills is one of the job's skills.
A3. Radius: THE SYSTEM SHALL pass a tukang only WHEN the straight-line
    distance from the centre of their domicile kecamatan to the job location is
    at most their service radius (`radiusKm`; a configured default when a seed
    has none). A tukang without a known location fails this check.
A4. Availability (JK-04): THE SYSTEM SHALL pass a tukang only WHEN their
    status on every day of the job is Tersedia ("Tersedia"; English UI
    "Available"):
    a. WHILE the tukang's Libur switch is on (manual, or the seed day off)
       THE SYSTEM SHALL hide them from matching entirely, for every date.
    b. WHEN a day of the job is on or before the tukang's homecoming return date
       (`homecomingUntil`) THE SYSTEM SHALL treat that day as Libur; the tukang is
       bookable only for jobs that start after the return date.
    c. WHEN the tukang has a job in progress on a day of the job (Bekerja)
       THE SYSTEM SHALL treat them as unavailable for that job.
A5. Competence: WHERE the job is risky work (electrical, work at height,
    structural) THE SYSTEM SHALL pass only a tukang holding a valid
    competence for every risk of the job on the job's start date; any other
    tukang SHALL never appear for that job.
A6. Calendar lock: WHEN the tukang already has a booking (not cancelled, not
    done) or a seeded calendar entry covering a day of the job THE SYSTEM
    SHALL NOT show them as available for that job.
A7. WHEN the tukang has told the system "Tidak cocok" for this job THE SYSTEM
    SHALL exclude them from this job only (C2).

## B. Ranking (E-11, exact)
B1. THE SYSTEM SHALL score each candidate as
    Score = 0.30 x P(accept) + 0.25 x P(complete) + 0.15 x Quality
    + 0.15 x Proximity + 0.10 x Response + 0.05 x FairPrice,
    with every input in 0..1, then add the load adjustment (B4), then clamp
    to 0..1 (never above 1.0).
B2. THE SYSTEM SHALL compute every input from seed data in a pure module
    (`lib/matching/`); no score or input value SHALL be written per tukang.
    a. P(accept) and P(complete) per work class (Light / Medium / Heavy):
       counts of offers, acceptances and completions smoothed towards the
       prior 0.5. A new tukang (no counts) gets exactly 0.5.
    b. Quality: Bayesian rating = (sum of stars + 3.5 x 5) / (reviews + 5)
       (E-14); a tukang with no reviews gets 3.5. The score uses
       (rating - 1) / 4 (E-11), so a new tukang's Quality is 0.625 (E-12).
    c. Proximity: ETA from the distance (A3), scaled to 0..1 (0 minutes = 1).
    d. Response: share of fast replies smoothed towards the prior 0.5; a new
       tukang gets exactly 0.5.
    e. FairPrice (E-11, AD-06): continuous, min(1, total compensation /
       the median for the job). Total compensation = the day wage (+ the
       suguhan value once postings carry one). No step table.
B3. New-tukang priors SHALL be P(accept) 0.5, P(complete) 0.5, Quality 3.5,
    Response 0.5.
B4. THE SYSTEM SHALL add +0.10 for an idle tukang and -0.05 for a busy tukang
    (booked days around the job date); the result SHALL never exceed 1.0.
B5. THE SYSTEM SHALL show AT MOST 5 tukang per list. Position 1 = the highest
    score, labelled "Disarankan" (English UI "Recommended"; E-10). Position 3 =
    the exploration slot: a newer / less-booked tukang who passed the filter,
    labelled "Eksplorasi" ("Exploration"). WHEN at least 3 candidates pass,
    position 3 SHALL always be the exploration slot. The other positions
    follow the score.

## C. "Tidak cocok" (Not a fit)
C1. THE SYSTEM SHALL let a tukang answer "Tidak cocok" for a job only with a
    reason chosen from a list.
C2. THE SYSTEM SHALL store the feedback (job, tukang, reason, time) and
    exclude that tukang from that job's candidate list and feed.
C3. "Tidak cocok" SHALL NEVER lower P(accept) or change any other ranking
    input of that tukang.

## D. Tukang card (mockup layout)
D1. Each card SHALL show: the photo for the tukang's main trade (the
    self-hosted photos in the repo; initials on a tonal panel when the trade
    has no photo), the name, the area (kecamatan) with the distance, the plate
    label "Plat D · Kota Bandung" (English UI "Plate D · Bandung City"), the
    skills, the Bayesian rating (stars + value + review count), completed
    jobs, sample work, and the day-rate range with the P4 traffic-light pill.
D2. THE SYSTEM SHALL NEVER show a home address. Location is kecamatan level.
D3. Layout per mockup: position 1 is the full-width photo card; the next
    cards are 2-up photo cards with an info plate overlapping the photo; one
    tonal "Pilih" ("Choose") per card; tinted surfaces, no card borders.
D4. Cards SHALL render at 390px without horizontal scroll, in id and en,
    light and dark.

## E. Public holiday and emergency rates
E1. WHEN a day of the job is a public holiday (`data/holidays.js`) THE SYSTEM
    SHALL show, BEFORE booking and separately: the holiday rate (+25%,
    provisional) and the emergency rate (+50%, provisional), each naming only
    the holiday day(s) concerned.
E2. WHEN no day of the job is a public holiday THE SYSTEM SHALL NOT show
    these rates.
E3. THE SYSTEM SHALL state that the tukang may decline holiday work without
    penalty.

## F. Seeds
F1. THE SYSTEM SHALL keep the 12 existing seed tukang and add at least 6
    tukang across 2 domiciles (Kota Bandung and Kabupaten Bandung, plate D),
    with different ratings and job counts.
F2. One seed tukang SHALL be on homecoming: unavailable until a return date,
    bookable after it.
F3. Seed data SHALL hold only raw facts (counts, stars, dates, places,
    radius, competences); no ranking number.

## G. Tukang mode: "Saya bisa"
G1. The Permintaan feed (`#/requests`) SHALL show only open jobs the tukang
    passes the filter for (A1-A7).
G2. "Saya bisa" SHALL register the tukang's interest in the job, once per job.
G3. THE SYSTEM SHALL allow at most 10 "Saya bisa" per tukang per calendar day
    (E-07). WHEN a tukang taps an 11th THE SYSTEM SHALL refuse it and show a
    message; nothing is stored.
G4. The homeowner's job page SHALL list the interested tukang who still pass
    the filter, ranked by B1-B5 (max 5, "Disarankan" first, exploration slot), with
    "Pilih" leading to a direct booking for the job's date.
G5. A demo control labelled SIMULASI MAY register "Saya bisa" for the seed
    tukang who pass the filter, so the job page can be shown without switching
    roles; it obeys G2 and G3.

## H. Cari Tukang (direct booking)
H1. `#/search` SHALL list at most 5 tukang ranked by B1-B5 for the chosen
    trade (or every trade) and date (default tomorrow), filtered by A1-A6 at
    the homeowner's location, with the typed words narrowing the list first.

## I. Tests
I1. Property tests (seeded fast-check-style harness, at least 100 iterations
    each), tagged "// Feature: find-tukang, Property N: <title>":
    1. the list never exceeds 5 and position 1 holds the highest score;
    2. a Libur or double-booked tukang never appears;
    3. "Tidak cocok" never changes P(accept);
    4. the score never exceeds 1.0 and the exploration slot is position 3
       whenever at least 3 candidates pass.
I2. Unit tests: Bayesian rating on a known case; the holiday +25% display
    rule; a homecoming tukang is bookable only after the return date.
