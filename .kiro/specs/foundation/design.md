# Foundation: Design

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: `FEES` holds the decided values (A-05..A-07).

- `index.html` loads `css/app.css` and `lib/app.js` (ES module).
- `lib/router.js` maps `#/home`, `#/orders`, `#/profile` to `pages/*.js`.
  Each page exports `titleKey` and `render()` returning an HTML string.
  An unknown hash falls back to Home.
- `components/header.js` renders the brand plus the language and theme
  buttons. `components/bottom-nav.js` renders the nav and marks the
  active tab. `components/tukang-card.js` renders a compact tukang card.
- `lib/store.js` wraps localStorage (role, theme, language) with a memory
  fallback for private mode.
- `lib/config.js` exports `FEES` with the decided values of Keputusan Final
  v1.1 (A-05..A-07: `platformPct` 10, `capRupiah` 500000, `firstJobPct` 0).
  Money screens are labelled as a simulation.
- `sw.js` precaches the shell (cache-first, network fallback) with a
  versioned cache name.
- Theme: `lib/theme.js` + CSS variables; an inline script in `index.html`
  avoids a flash. One click listener in `lib/router.js` handles the header
  buttons and re-renders.
- i18n: `lib/i18n.js` (`t`, `tr`) with `lib/i18n/id.js` and `en.js`.
  Seed data stores keys (role, skills, badge) translated at render time.
- Pages: Home (intro and top tukang list from seed data), Orders (empty
  state), Profile (role switch labelled as a simulation, platform notice).
