# Design Audit: Tasks

- [x] 1. Account index (R1-R4): split the profile components into exported parts; `pages/account.js` renders identity + role switch + one menu index, and the sub-pages `history`, `ratings`, `reputation`, `work`, `about`, `security`; row summaries; Keluar row opens the logout sheet; router title per sub-page; id + en copy.
- [x] 2. Semantic tokens (R5): palette-specific surfaces, hero, nav and icon tokens in `lib/tokens.js` + `css/app.css`; replace every hardcoded violet in CSS; swatches from `PALETTE`; theme-color per palette; contrast measured.
- [x] 3. Inline token icons (R5.1, R5.3): `components/icon-shapes.js` from the final asset files; trade tiles and the active nav icon drawn inline with token fills.
- [x] 4. Halloween presence (R6): seasonal hero treatment + bat under the CTA; empty-state stage down to 2 characters; Halloween off renders nothing seasonal.
- [x] 5. Tests (R9): `tests/design-audit.test.mjs`; point the old smoke/gate assertions at the new location of the same content; browser check: sub-pages, palettes x modes, Account height before/after, Halloween placement + off check.
- [x] 6. Density walk (R7): measure every main route, decide per screen, assess the 17 mistakes.
- [x] 7. design.md (nav colours follow the palette), STATUS.md, commit, PR (not merged).
