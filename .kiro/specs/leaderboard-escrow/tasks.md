# Leaderboard, Stage Escrow and Earnings (P9): Tasks

- [x] 0. design.md "Mobile sizing standard (binding)" section (owner Task 0)
- [x] 1. Config: `ORDER.stages`, `LEADERBOARD`, `PENALTY` in `lib/config.js`; ledger kinds `stage_fund` / `stage_release` (B1, C1)
- [x] 2. `lib/escrow/stages.js`: plan, funding, start, proof, confirm + release, money view; wire into `lib/order.js` (createOrder, answerOffer, wrappers) and `lib/completion.js` (startWork, submitCompletion, release) (B1-B5, B8, C1-C4)
- [x] 3. `lib/leaderboard.js` + `data/sample-history.js` + readers in `lib/standing.js`; profile rank per domicile (A1-A8)
- [x] 4. `lib/earnings.js` + `data/sample-earnings.js` (D2, D4-D6)
- [x] 5. Screens: escrow money view + stages + cash exception; completion stage steps; order screen lines; `pages/leaderboard.js`; `pages/earnings.js`; Akun links; router routes; icons (B6-B8, D1-D3, E1)
- [x] 6. Copy in `lib/i18n/id.js` + `lib/i18n/en.js` (same keys); styles in `css/app.css`; `sw.js` cache `v17` + new files (E3)
- [x] 7. Tests: `tests/leaderboard-escrow.test.mjs` (Properties 1-4, units); update P8 / gates / smoke helpers for stages; smoke + gates cover the new routes
- [x] 8. Verify: `node --check`, `node --test`, smoke, headless browser at 360/390/412 px (id + en, light + dark), zero console errors
- [x] 9. Update STATUS.md; commit; open a pull request against main (do not merge)
- [x] 10. Correction round (Keputusan Final v1.1 E-22): ranking gate >= 5 jobs from >= 3 homeowners after the pair cap; progress line below the gate; seeds pass the gate; units (a)-(e); STATUS.md; push to PR #23 (A9-A11)
- [x] 11. Correction round 2: role-aware Pesanan empty state (tukang copy + link to the tukang home); Beranda entry cards to the leaderboard for both roles (tukang card shows the own standing / E-22 progress); tests; STATUS.md; push to PR #23
- [x] 12. Correction round 3: tukang Beranda earnings card (this month's total so far, same source as #/earnings, opens it); tests; STATUS.md; push to PR #23

## Repair R2 (Keputusan Final v1.1 governs; spec `.kiro/specs/repo-repair-r2/`)
- [x] R2.1 Stage composition + Stage-1 top-up; no "stage 1 = deposit"; plan never re-planned.
- [x] R2.2 Per-person releases, per-stage retention (PAID -> RETENSI_DITAHAN), per-stage auto-release (C-01), dispute freezes only the disputed stage.
- [x] R2.3 Profile shows only the badge + rating (E-25); E-14 quality; tests updated.
