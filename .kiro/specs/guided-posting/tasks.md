# Guided Posting: Tasks

- [x] 1. Add the Lucide icons the flow needs (`components/lucide.js`); add `POSTING` to `lib/config.js`; add `data/problems.js` (8 problems, field limits, size presets) (Req 1, 2, 6, 9)
- [x] 2. Create `lib/estimate.js`: `normalizeAnswers`, `quantity`, `estimate` (scale, crew, duration, materials, wage range, total range) (Req 3, 9)
- [x] 3. Create `lib/posting.js` (per-problem drafts with auto-save, ticks, publish, posts, `matchTukang`) and `lib/photo.js` (resize to a small JPEG data URL) (Req 4, 7, 8, 10)
- [x] 4. Add `formatNumber()` to `lib/format.js`; add `tukangCardAt()` to `components/tukang-card.js`; create `components/problem-grid.js` (choices + draft card) and `components/post-art.js` (example pictures) (Req 1, 2)
- [x] 5. Create `pages/post.js` (photo, measure, review steps, discard sheet) and `pages/posted.js` (success + matching tukang); register `post` and `posted` in `lib/router.js` (Req 2, 3, 4, 7, 8)
- [x] 6. Connect the existing screens: Cari shows the problem choices and the draft card; Home search bar opens Cari and shows the draft card; worker profile returns to the matches with `?post=` (Req 1, 8)
- [x] 7. Add all copy to `lib/i18n/id.js` and `lib/i18n/en.js` (same keys) and the styles to `css/app.css` (tokens only) (Req 11, 12)
- [x] 8. Add the new files to `sw.js`, bump the cache to `v9`; update steering `structure.md` and `tech.md` (routes, files, specs)
- [x] 9. Extend `tests/smoke.mjs` (flow, draft restore, bilingual, matching, seed coverage), `tests/gates.test.mjs` (new routes in the gate lists) and `tests/properties.test.mjs` (estimate and draft properties) (Req 3, 4, 11)
- [x] 10. Verify: `node --check` on changed JS, smoke test, `node --test`, browser at 390px and 320px (zero console errors, no horizontal scroll, full posting from problem to matches, draft restore after reload, Halloween off, dark mode, en). Result: `node --check` passed on every changed JS file; smoke 149/149; `node --test` 25/25 (gates now include 4 post routes, plus 4 new properties); headless Chromium 222/222 checks: 390px and 320px, id and en, light and dark, Halloween on and off, Violet and Navy, zero console messages, no horizontal scroll, every tap target 48px or more, one filled button per screen, photo shrunk from 2000x1500 to 640x480 (153 KB to 5 KB in the test), draft restored in a new page, back link from the worker profile. Not checked: a physical phone and the real camera.
- [x] 11. Update STATUS.md and README, commit, open a pull request (do not merge)
