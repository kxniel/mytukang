# Two Roles Profile: Design

Follows `.kiro/steering/` (stack locked, design system unchanged). No new
route: everything renders on `#/profile`. The login flow (`lib/auth.js`,
`pages/login.js`) is not touched.

## One-tap role switch
The existing `components/mode-switch.js` segmented control moves to the top
of Profile. One tap sets `mytukang:role` and re-renders; the page then shows
the homeowner profile or the tukang profile.

## Data
- `data/skills.js`: `SKILLS`, the skill catalog (ids = i18n keys `skill.*`).
  Every `tukang.skills` entry must come from it (smoke-tested).
- `data/tukang.js` (fields added, existing fields unchanged):
  - `areas`: work area, list of city keys (the first one is `city`).
  - `hours`: `{ start: "08:00", end: "16:00" }`; `overtimeRate` (rupiah per hour).
    Rates are the tukang's own demo prices, not platform figures.
  - `team`: regular kenek team entries, either `{ tukangId }` (registered on
    the platform) or `{ name, registered: false }` (not on the platform).
    A registered helper points back with `teamWith`.
  - `portfolio[]`: `{ id, date, photos }` (`photos` = number of photos saved
    on the device; shown as light placeholders, no image files).
  - `references[]`: `{ name, phone, portfolioId, confirmed }`. Fake names,
    fake numbers; the phone is shown masked.
  - `jobs[]`: completed platform jobs `{ date, rating }` (empty for beginners).
- Role ladder (high to low) `ROLE_LADDER = ["foreman", "head_builder",
  "builder", "semi_skilled", "helper"]` in `data/tukang.js`. New id
  `semi_skilled` ("setengah tukang"); the order follows skill level, so the
  semi-skilled step sits between builder and helper (kenek).
- Seed pairs: t03 Joko Santoso (builder) with regular team t04 Eko Prasetyo
  (registered kenek, `teamWith: "t03"`) and Wawan Saputra (not registered).
  t12 Fajar Nugroho: `badge: "beginner_verified"`, experienced path with
  one offline past job and one confirmed reference, no platform jobs.
- `data/account.js`: add `DEMO_HOMEOWNER` `{ name, village, district, city,
  jobs: [{ id, tukangId, skill, date, days, ratingGiven }] }`. Village and
  district are proper nouns. `DEMO_REPUTATION` is unchanged.

## Logic (`lib/profile.js`, no markup)
- `getProfileTukangId()` / `setProfileTukangId(id)`: which seeded tukang the
  tukang role shows (`mytukang:profileTukang`, default `t03`). This is the
  demo profile picker, labelled `sim`.
- `getDemoJobs(id)`, `addDemoJob(id, rating)`, `resetDemoJobs(id)`: simulated
  completed jobs in `mytukang:demoJobs` `{ [tukangId]: [{ date, rating }] }`.
- `jobsFor(t)`: seed `jobs` plus demo jobs.
- `statsFor(t)`: `{ rating, reviewCount }` combining the seed rating with
  demo job ratings (weighted average).
- `goodJobCount(t)`: jobs with `rating >= BEGINNER.goodRating`.
- `isBeginner(t)`: `badge === "beginner_verified"` AND verified AND
  `goodJobCount(t) < BEGINNER.graduateJobs`. The label is derived, never
  stored as removed, so it disappears automatically (Req 5) on Profile and
  on Home cards.
- `leaderboardRank(t)`: rank by rating then review count among rated tukang;
  `null` when unrated. `teamOf(t)`: resolved team entries.
- Constants in `lib/config.js`: `BEGINNER = { graduateJobs: 3, goodRating: 4 }`.

## Reputation separation (Req 3)
- Homeowner reputation: `account.reputation.homeowner` (from P1, unchanged).
- Tukang reputation: the shown tukang profile's own `statsFor(t)`.
- Simulated jobs only change the tukang side; nothing in the tukang role
  writes to the homeowner record. The Reputation card shows both side by
  side with the active role outlined, labelled `sim`.

## Screens (`#/profile`)
Order, logged in:
1. Title, then a card with the mode switch (one tap) and one line on
   separate reputation.
2. Role-specific profile (components below).
3. Reputation card (both roles), Account card (phone, Logout), About card.

`components/tukang-profile.js`:
- Demo profile picker (`<select>`, `sim` tag).
- Header card: photo (initials avatar placeholder, no image file), name,
  `Terverifikasi` tag, `Pemula — Terverifikasi` tag when `isBeginner`, ladder
  role, work area; stat row: rating, leaderboard rank (`sim`), daily rate.
- Work card: skills as a chip list (all skills, never one), work area,
  daily rate, hours, overtime rate.
- Role ladder card: 5 steps, current step filled, `aria-current="step"`.
- Team card: kenek team list (name, registered / not registered; a
  registered member opens that profile in one tap), or "regular team of …"
  for a kenek, or an empty state.
- Verification card (`sim`): path `SKK Terverifikasi` or `Berpengalaman
  Terverifikasi`, a note that SKK is optional, and BPJS Ketenagakerjaan BPU
  (JKK+JKM) status, self-declared, with a note that MyTukang does not
  manage BPJS.
- Offline portfolio card: per entry title, date, note, photo placeholders;
  then confirmed references (name, masked phone, linked job, `Terkonfirmasi`
  tag, `sim`). Empty states for none.
- Beginner card (only for tukang seeded as beginner): progress
  "n of 3 jobs with a good rating", a ghost button to simulate a completed
  job with a 5-star rating and a reset link, both labelled `sim`. When the
  goal is met the card says the label was removed.

`components/homeowner-profile.js`:
- Header card: initials avatar, name, desa / kecamatan, city.
- Job history card: tukang name, skill, date, days.
- Ratings given card: average and count, then per job the stars given.

## i18n and styles
- New keys in both `id.js` and `en.js`; `tf(key, values)` added to
  `lib/i18n.js` for `{placeholder}` text. `formatTime()` in `lib/format.js`
  (`08.00` in id, `08:00` in en).
- CSS: chip list, ladder, photo placeholder grid, list rows, stat row,
  large avatar, select field. Only existing tokens; 4px grid; no shadows.

## Offline
Add `lib/profile.js`, `data/skills.js`, `components/tukang-profile.js`,
`components/homeowner-profile.js` to `sw.js`; bump `CACHE_VERSION` to `v7`.
