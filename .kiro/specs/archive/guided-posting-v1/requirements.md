Superseded by the P3 revision (Package screen 0 + Daily/Borongan choice + redirect of 3 out-of-scope problems). Do not use as a build source.

# Guided Posting: Requirements (Feature Spec, Requirements-First)

Goal: a homeowner describes a job without typing. They pick an everyday
problem, add a photo, set the size with big buttons, check a plain summary and
publish. The app then shows the tukang who match the job.

Note on language: the repo is English only. Indonesian exists only in
`lib/i18n/id.js` and in documented proper nouns. The quoted names "Cari
Tukang" and "Beranda" are the Indonesian labels of the Search tab and the
Home tab. Everything the user reads exists in Bahasa Indonesia AND English.

## User story
As a homeowner who is not good with apps, I want to say what is wrong with my
house by tapping a picture, so that tukang get a clear job with a photo, a
size and a fair price estimate, and I never have to write a long message.

## Requirements (EARS, verbatim)
1. WHEN the homeowner taps "Cari Tukang" (or the search bar on Home) THEN THE SYSTEM SHALL show everyday-language problem choices (for example: Leaking roof, Wall needs painting, Clogged drain, Broken door) with big icons.
2. WHEN a problem is chosen THEN THE SYSTEM SHALL guide: photo of the work area, then measurements (rooms, length x width, floors, number of points) with example pictures.
3. WHEN the form is complete THEN THE SYSTEM SHALL show a checkable summary (job type, size, scale estimate, duration, materials, wage range, total) before publishing.
4. WHEN the app is closed mid-form THEN THE SYSTEM SHALL auto-save the draft.

## Additional requirements
5. No long typing: every answer is a big choice button, a stepper (minus,
   value, plus) or a quick-pick chip. The only free input is the photo.
6. Only the measurements that matter for the chosen problem are asked (for
   example a drain asks for points and floors, not for length x width).
7. The summary is checkable: every line has a tick box and the job is only
   published after every line is ticked. Lines that depend on a changed
   measurement lose their tick. Job type and size have a "Change" link.
8. After publishing, the app shows the matching tukang (by skill, nearest
   first). Each opens the existing worker profile, and a link opens the
   existing search for the same skill.
9. Estimates come from the seed price list and seed tukang rates, are
   labelled `sim` ("SIMULASI" / "SIMULATION") with the price date, and say
   that the tukang confirms the final price. Scale, crew and productivity
   figures are changeable demo constants in `lib/config.js` and
   `data/problems.js`, never final UI text.
10. A draft is kept per problem, so starting another problem never deletes
    an unfinished one. A draft can be deleted after a confirmation.
11. Every screen is fully bilingual (identical keys in `id.js` and `en.js`),
    follows the Midnight Violet system (tokens only, Plus Jakarta Sans +
    Inter, weight 500 minimum, body 17px, tap targets 48px, one filled
    primary button per screen) and works with the Halloween toggle on and off.
12. Code, comments, names, specs, commits and README are English.

## Must not
- Change the login flow, the design system (`.kiro/steering/design.md`) or
  the 5-item bottom navigation (Beranda, Cari, Pesanan, Chat, Akun).
- Add a backend, a network call or a new dependency. The photo stays on the
  device (resized, stored in localStorage).
- Add a mascot, an amber background or a large amber button.
- Show estimates as a quote or as final prices.

## Acceptance (done when)
- The app opens with no console errors (390px and 320px).
- A full posting completes from problem choice to summary and publishing
  with seeded data, and the matching tukang are shown.
- Closing and reopening the app mid-form restores the draft and the step.
- The objective gates of `design.md` section 10 pass for the changed screens.
- `node --check` passes on every changed JS file; `node tests/smoke.mjs` and
  `node --test` pass.
- STATUS.md is updated; changes are committed and a pull request is opened
  (Kiro opens pull requests, never merges).
