# Foundation: Tasks

- [x] 1. Create steering files and `.gitignore`
- [x] 2. Create folders and seed data modules in `data/`
- [x] 3. Create `lib/` (config, format, store, router, app)
- [x] 4. Create components (header, bottom-nav, tukang-card) and pages (home, orders, profile)
- [x] 5. Create `index.html`, `css/app.css`, `sw.js`
- [x] 6. Verify: `node --check` passed; `node tests/smoke.mjs` passed; the 390px shell check was verified independently by the user in a real browser (no console errors, no failed requests, no horizontal scroll, all three routes render, bottom nav active, dark mode and English persist in localStorage, shell opens offline). I did not run the browser check myself.
- [x] 7. Write `STATUS.md`, commit, open pull request
- [x] 8. Theme system (light/dark tokens, toggle, saved) and i18n (id/en files, toggle, saved)
- [x] 9. Update steering and STATUS.md for both requirements
- [x] 11. Seed text (cities, portfolio, stores, prices, holidays) translated through i18n keys
- [x] 12. Public preview: closed by the independent 390px verification by the user in a real browser (task 6), instead of a public preview. Repository visibility and GitHub Pages were NOT changed.
- [x] 10. Convert the whole repo to English (file names, identifiers, comments, docs)
- [x] 13. Fix defect: tukang card skills rendered as a raw array (cause: skill entries in `lib/i18n/id.js` and `en.js` were stored as stringified arrays); smoke test now asserts clean joined text in both languages

## Repair R2 (Keputusan Final v1.1 governs; spec `.kiro/specs/repo-repair-r2/`)
- [x] R2.1 `FEES` = the decided platform fee (A-05..A-07); BEGINNER rule removed; prices as ranges.
