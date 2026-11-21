# Find a Tukang (P6): Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: FairPrice = min(1, total / median), Quality = (rating - 1) / 4, label "Disarankan".

## Overview
A pure matching module `lib/matching/` takes seed tukang, one job and a
context (date, today, places, bookings, Libur switches, feedback, holidays) and
returns the ranked list. Screens only call it and render cards. Storage for
"Saya bisa" and "Tidak cocok" lives in `lib/interest.js` (localStorage), next
to the other demo stores.

```
data/tukang.js  data/places.js  data/holidays.js  lib/booking.js (bookings)
        \             |               |               /
         lib/matching/  geo.js  availability (dates)  risk.js  inputs.js
                        score.js  rank.js  holiday.js  interest.js (pure)
        /                     |                         \
pages/search.js        pages/posted.js            pages/requests.js
(Cari, direct)         (interested, ranked)       (feed, Saya bisa / Tidak cocok)
             \                |                  /
              components/match-card.js  (mockup card)
```

## Data
- `data/places.js` (new): place id -> `{ district?, city, plate, lat, lng }`.
  Kecamatan centres of Kota Bandung (Babakan Ciparay, Bojongloa Kaler,
  Bandung Kulon, Astanaanyar) and Kabupaten Bandung (Margahayu, Dayeuhkolot),
  plus the city centres of the existing Jabodetabek seeds. Approximate demo
  coordinates, kecamatan level only (never a home address). Plates: Bandung
  D, Jakarta / Bekasi / Depok / Tangerang B, Bogor F.
- `data/tukang.js`: existing 12 seeds kept unchanged except a `base` place
  (their city). 10 new seeds t13-t22 in Kota Bandung and Kab. Bandung with raw
  facts only:
  - `base` (kecamatan place id), `radiusKm`,
  - `rating` + `reviewCount` (the star sum is rating x reviewCount),
  - `track`: `{ light|medium|heavy: { offered, accepted, completed } , replies: { total, fast } }`,
  - `rateMax` (top of the day-rate range; `dailyRate` is the bottom),
  - `competences`: `[{ id: "height" | "structure" | "electrical", validUntil }]`,
  - `homecomingUntil` (return date, ISO) for t19,
  - `calendar`: booked days `[{ date, days }]` for t17 (calendar lock demo).
- `data/trades.js`: `photo` and `focus` per trade (painting, carpentry,
  masonry have self-hosted photos copied from `mockup/assets/photos/` into
  `assets/photos/`; `tukang-4.jpg` is shrunk to 800px to stay under 100 KB),
  `samples` (painting: `job-1.jpg`, `job-3.jpg`).
- `data/account.js`: the demo homeowner lives in Babakan Ciparay, Kota
  Bandung (product.md first cluster); `place: "babakan_ciparay"`.

## Rules (`lib/config.js` MATCHING)
Weights and priors are binding (E-11). Every other number is a proposal
(needs approval) and lives only here:
`priorWeight` 5 pseudo-counts, `defaultRadiusKm` 10, ETA = km x 1.4 road
factor / 20 km/h, Proximity = 1 - ETA / 60 min (clamped), load window +-7 days
(0 booked days = idle +0.10, 4 or more = busy -0.05), exploration = fewer than
10 completed jobs, "Saya bisa" 10 per day, holiday +25%, emergency +50%, risky jobs
(paint_exterior, ceiling_new, ceiling_damaged = height; wall_crack with large
cracks = structure).

## Module `lib/matching/`
- `geo.js`: `distanceKm(a, b)` (haversine), `etaMinutes(km)`, `proximity(eta)`.
- `calendar.js`: `jobDays(date, days)`, `statusOn(tukang, day, ctx)` ->
  `available | off | homecoming | working | booked`; `loadAround(tukang, date, ctx)`.
  Libur = the switch (`ctx.offIds`) or seed `seedStatus: "off"`; homecoming = day
  <= `homecomingUntil`; working = an in-progress booking covering the day, or seed
  `seedStatus: "working"` on today; booked = an active booking or a seed
  calendar entry covering the day.
- `risk.js`: `risksOf(job, answers)`, `hasCompetence(tukang, risk, date)`.
- `filter.js`: `checkTukang(tukang, job, ctx)` -> `{ pass, reason }`, reasons
  in the A1 order: `skill`, `radius`, `off`, `homecoming`, `working`, `competence`,
  `booked`, then `not_a_fit`.
- `inputs.js`: `bayesRating(starSum, reviews)`, `pAccept(track, cls)`,
  `pComplete(track, cls)`, `response(track)`, `fairPrice(rate, median)`,
  `inputsFor(tukang, job, ctx)`. Feedback is not an argument of any of these,
  so "Tidak cocok" cannot change them (C3).
- `score.js`: `scoreOf(inputs, load)` = weighted sum + load adjustment,
  clamped to 0..1.
- `rank.js`: `rankFor(list, job, ctx)` -> `{ list: [{ tukang, inputs, score,
  position, best, explore }], passed, reasons }`. Sort by score (ties: more
  completed jobs, then id); position 1 = best; position 3 = exploration pick
  (highest score among newer tukang outside positions 1-2, else the candidate
  with the fewest completed jobs); positions 4-5 = next by score.
- `holiday.js`: `holidayRates(rate, days, holidays)` -> `null` or
  `{ dates, holiday: { pct, rate }, emergency: { pct, rate } }`.
- `interest.js`: `interestCheck(entries, tukangId, postId, day)` ->
  `{ ok } | { ok: false, reason: "limit" | "duplicate" }`.
- `index.js`: re-exports.

The job for ranking is `{ skills, risks, place, date, days, class, median }`:
from a published job (`jobFor(post)`) or from Cari (`searchJob(trade, date)`).
The median is the P4 `wageBands(job, TUKANG).tukang.mid`.

## Storage (`lib/interest.js`)
- `mytukang:interest` `[{ postId, tukangId, at, day }]`; `sayYes(postId,
  tukangId, now)` refuses the 11th of a day and duplicates.
- `mytukang:notAFit` `[{ postId, tukangId, reason, at }]`; `notAFit(...)`
  requires a reason from `NOT_A_FIT_REASONS`.
- `matchCtx(now)` builds the context from storage (bookings, Libur switches,
  feedback) for the pages.

## Screens
- Card `components/match-card.js`: mockup `.wk` card. Big card (position 1):
  216px photo, "Disarankan" (Recommended) chip on the photo, info plate overlapping the
  photo by 40px. Grid cards (positions 2-5, 2 per row): 150px photo, plate
  overlapping by 28px. Content: name + verified, kecamatan + km, plate label,
  skills, stars + Bayesian value + reviews, completed jobs, sample work
  (thumbnails or a tinted tile with the trade icon), day-rate range, traffic
  pill ("Wajar · 98%"), tonal "Pilih". Exploration chip on position 3. Photo
  `<img class="tk-photo" loading="lazy">`; trades without a photo show the
  initials on the tint panel. Tokens only; no card border.
- `#/search` (Cari): title, guide entry (no words, no trade), search bar,
  trade chips, date chips (next 7 days, default tomorrow), holiday card when
  the date is a holiday, the ranked cards (max 5), count line "x lolos filter,
  maks 5".
- `#/posted/<id>` (job page): "Tukang yang bilang Saya bisa" with the ranked
  cards (interested + passing), a SIMULASI button to simulate replies, the
  holiday card when the job touches a holiday.
- `#/requests` (tukang): jobs passing the filter for me; per job "Saya bisa"
  (tonal) or "Terkirim", the daily counter, "Tidak cocok" opening a reason
  list; the refusal message for the 11th.
- `#/book/<id>?post=&date=`: the booking uses the job date and days (calendar
  lock); the holiday and emergency rates are shown as separate rows before the
  confirm button, with the "may decline without penalty" note.
- Worker profile: plate label next to the city.

## Testing
`tests/find-tukang.test.mjs`, harness of `tests/stub-dom.mjs` (mulberry32;
fast-check is not installed), 200 iterations per property, random seed
tukang lists, random dates, random bookings and Libur switches:
1. list length <= 5 and `list[0].score` = max score of all passing;
2. no tukang with a Libur switch or a booking overlapping the job appears;
3. adding random "Tidak cocok" entries leaves every P(accept) identical (and
   removes exactly those tukang);
4. every score in 0..1, and with >= 3 passing, position 3 has `explore`.
Units: Bayesian (45 stars over 10 reviews -> 62.5 / 15 = 4.1667; 0 reviews ->
3.5), holiday rule (2026-12-25 shows +25% / +50%, 2026-12-24 shows nothing),
homecoming t19 (not bookable on or before 2026-11-24, bookable on 2026-11-25).
Smoke: cards in id/en, "Saya bisa" limit, job page list, holiday rows.
