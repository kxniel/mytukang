# Two Roles Profile: Requirements (Feature Spec, Requirements-First)

Goal: one account, two roles. The Profile page shows the full profile of the
active role (tukang or homeowner), switched with one tap, with reputation
kept separate per role.

Note on language: the repo is English only. The quoted strings
'Pemula — Terverifikasi', 'Terverifikasi', 'SKK Terverifikasi',
'Berpengalaman Terverifikasi', 'SIMULASI' and the ladder names
(Mandor / Kepala Tukang / Tukang / Kenek / setengah tukang) are the required
Indonesian UI copy, kept verbatim as the product owner wrote them. In the app
they live only in `lib/i18n/id.js` (English UI: 'Beginner — Verified',
'Verified', 'SKK Verified', 'Experienced Verified', 'SIMULATION', Foreman /
Head builder / Builder / Helper / Semi-skilled builder). "desa/kecamatan" are
Indonesian administrative units (village / district).

## User story
As a person who both hires tukang and works as one, I want one tap to switch
between my homeowner profile and my tukang profile, so that each side shows
the right information and my reputation in one role never affects the other.

## Requirements (EARS, verbatim)
1. WHEN a user switches role THEN THE SYSTEM SHALL show the correct profile (tukang: photo, name, multi-skill from catalog, work area, daily rate, hours, overtime rate, portfolio photos, rating, leaderboard rank, Terverifikasi badge; homeowner: name, desa/kecamatan, job history, ratings given).
2. WHEN a tukang profile is shown THEN THE SYSTEM SHALL show skills as a list of multiple skills, not a single skill.
3. WHEN a role is switched THEN THE SYSTEM SHALL keep reputation separate per role.
4. WHEN a tukang profile is shown THEN THE SYSTEM SHALL show: role ladder position (Mandor / Kepala Tukang / Tukang / Kenek / setengah tukang), the regular kenek team list (name, registered on platform or not), the 'Pemula — Terverifikasi' label for new verified tukang, the verification path ('SKK Terverifikasi' or 'Berpengalaman Terverifikasi'), BPJS Ketenagakerjaan BPU (JKK+JKM) status, and offline portfolio (past work photos + confirmed references).
5. WHEN a tukang has completed 3 jobs with good ratings THEN THE SYSTEM SHALL remove the 'Pemula — Terverifikasi' label automatically.

## Additional requirements
6. One tap switches roles (the existing mode switch, at the top of Profile).
7. Seed data includes one tukang + regular kenek team pair and one
   'Pemula — Terverifikasi' tukang, both viewable on Profile.
8. SKK is NOT a mandatory entry requirement: the experienced path
   (references + past work) verifies a tukang just as well.
9. Every simulation is labelled on screen with the `sim` key (demo profile
   picker, verification, reference confirmation, simulated jobs, reputation).
   All demo data uses fake names and fake phone numbers.
10. The light/dark theme toggle, the Indonesian/English language toggle and
    the OTP login flow from P0/P1 keep working unchanged.
11. Code, comments, names, specs, commits and README are English. UI text is
    bilingual through `t()` with identical keys in `id.js` and `en.js`.

## Must not
- Change the login flow (`lib/auth.js`, `pages/login.js`) or the design
  system (`.kiro/steering/design.md`, colour tokens).
- Make SKK mandatory.
- Change the repository visibility (it stays Private).
- Add pages or routes (the profile lives on the existing `#/profile`).

## Acceptance (done when)
- The app opens in a phone browser with no console errors.
- Both profiles render with seeded data, including one team pair and one
  Pemula tukang.
- `node --check` passes on every changed JS file; `node tests/smoke.mjs` passes.
- STATUS.md is updated; changes are committed and a pull request is opened
  (Kiro opens pull requests, never merges).
