# Tech — MyTukang
Source of truth: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). If this file and the Final disagree, the Final wins. A rule found only in a legacy document has no force.

## Stack and performance (locked)
- Vanilla HTML, CSS, JavaScript. No build step, no framework, no bundler. `npm install` is for dev tooling only (fast-check, Playwright) and is NOT deployed. If `npm install` fails in the Kiro cloud sandbox, run zero-dependency tests (`node --check` and `node --test` without fast-check) and record it in STATUS.md.
- Performance budget: initial download under 500 KB; open under 2.5 seconds on 4G, under 5 seconds on 3G; interaction under 100 ms; total JavaScript under 300 KB; total CSS under 50 KB; no image over 100 KB. Test on a 2 GB RAM phone and a throttled 3G network before submitting.
- Offline-first: data in IndexedDB, session and preferences in localStorage. Service Worker: cache-first for static assets, network-first with cache fallback for data. Weak signal shows cached data with the label "Data terakhir: <time>" (Indonesian UI string; English UI: "Last data: <time>"). Money actions (release, pay, approve payout) can never be created offline (F-25).

## AHSP estimator (Permen PUPR 8/2023 + SE 47/SE/Dk/2026 ONLY)
- Use ONLY the official Permen PUPR 8/2023 + SE 47/SE/Dk/2026 tables. Coefficients not verified from the official text are labelled "belum terverifikasi" (Indonesian UI string; English UI: "not yet verified") and are NEVER used for final totals. Never invent a coefficient.
- Verified example: red brick half-brick wall per 1 m² (SE 47/SE/Dk/2026 Appendix VI item 3.6.1.8, mortar Type N fc' 5.2 MPa / 1SP:4PP): 71.91 bricks, 11.50 kg cement, 0.043 m³ sand; labor: worker 0.2000 OH, tukang 0.1000 OH, head tukang 0.0100 OH, foreman 0.0033 OH.
- Labor coefficients MUST be per role (worker / tukang / head tukang / foreman) so the team composition is visible and the deal price is the full team price — not the tukang wage alone.
- Estimate = sum of volume × unit price. Three tiers: Hemat (Economy) / Standar (Standard) / Premium. Seed material prices are labelled with date and region; prices older than 30 days without an update are marked unverified and not used for final totals. Full pricing rules: `.kiro/steering/pricing-rules.md`.

## Work class (automatic)
- Score 0–100 from four components: volume 0–40, difficulty 0–25, risk 0–20, condition 0–15. Score 0–29 = Light, 30–59 = Medium, 60+ = Heavy. Locked examples: painting 1 wall = Light, painting 1 room = Medium, painting 1 full house = Heavy; tiling 1 bathroom = Medium, tiling one house = Heavy. The class is set by the system, not the homeowner and not the tukang. The class is locked after posting. Field mismatches are reported by the tukang with a photo and the system recalculates.
- The class drives the timers (C-01): inspection + auto-release is ONE timer per class — Light 24 hours, Medium 48 hours, Heavy 72 hours — starting when the handover is signed (unsigned handover: C-12). There is no flat 24-hour auto-release.

## Ranking (E-11) and leaderboard (E-25)
- Ranking score = 0,30×P(accept) + 0,25×P(complete) + 0,15×Quality + 0,15×Proximity (ETA) + 0,10×Response + 0,05×FairPrice; capped at 1,0. All components scaled 0–1. Bayesian rating (E-14) = (sum of stars + 3,5×5) / (number of reviews + 5); Quality = (Bayesian rating − 1) ÷ 4. FairPrice = min(1, total compensation ÷ median) (AD-06). New tukang starting values: P(accept) = 0,5; P(complete) = 0,5; prior rating 3,5 → Quality 0,625; Response = 0,5. P(accept)/P(complete) are separated per scale (Light/Medium/Heavy). Idle tukang boost +0,10; busy tukang penalty −0,05; never past 1,0. Tapping "Tidak cocok" (Indonesian UI string; English UI: "Not a fit") with a reason does NOT lower P(accept). Collusion cap: maximum 3 jobs between the same homeowner–tukang pair within 90 days count toward the rating. Completed jobs are counted per order, not per sub-job.
- Position 1 label: "Disarankan" (Indonesian UI string). The retired "best choice" label and the word "best" are never user-facing labels.
- Leaderboard per domicile (E-25): weighted score 0–100 (quality 30%, punctuality 20%, price honesty 20%, warranty-disputes 15%, responsiveness 15%), rolling 90-day window, verified transactions only. Per kabupaten/kota and per skill, not a national ranking. A new tukang starts at score 50 with the "Tukang Baru" label (Indonesian UI string; English UI: "New Tukang"), not 0. Eligibility E-22: see `.kiro/steering/anti-fraud.md`.

## Steering files for pricing, anti-fraud and tests
- `.kiro/steering/pricing-rules.md` (fileMatch mode): AHSP pricing; platform fee; deposit; rate light (Green 80–120%, Yellow 70–<80%, Red <70% REJECTED, Premium >120% max 200%); seed median; transport; minimum order.
- `.kiro/steering/anti-fraud.md` (auto mode): the EIGHT anti-exploitation mechanisms of §4.10, plus locked scope + fixed price, time/GPS-stamped before/after photos, hidden phone numbers until the deposit, the collusion cap and leaderboard eligibility (E-22). Auto-release timers are per class (C-01), never a flat 24 hours.
- `.kiro/steering/testing.md` (fileMatch mode): test rules (node --test, smoke suite, money-invariant property tests, idempotency keys, visual checks).

## Tests (mandatory every session)
- `node --check` on every JS file. `node --test` for unit + property tests in tests/. The smoke suite `node tests/smoke.mjs` must pass in full. Every session ends with node --check, `node --test`, the smoke suite, and the visual checks in `.kiro/steering/testing.md`.
- Property tests for every lib/ pure function (pricing, work-class, leaderboard, escrow, ranking, borongan). A failing property test is a blocking bug.

## Security and demo honesty (Demo Mode — §3.28)
- No secrets in the repo: no API keys, tokens, passwords, private keys, real NIK, real KTP photos, real phone numbers. The demo repo needs no secrets at all. If Kiro suggests putting a key in temporarily, refuse.
- No real payment, SMS, telephony, or KTP-verification API calls in the code. No Xendit/DOKU integration in the demo — demo escrow is a simulation; Xendit (alternative DOKU) is the real product's Payment Partner design after Kiroween. No real money moves and no real payout happens in Demo Mode.
- Every simulated screen carries a visible "SIMULASI" label (Indonesian UI string). The 8 SIMULASI screens: (1) OTP; (2) escrow; (3) deposit and stage payment; (4) payout; (5) KTP verification; (6) the example partner directory ("SIMULASI — contoh tampilan, bukan mitra sungguhan", §3.8); (7) the chat number filter (§3.7); (8) the Phase-1 telephony features (automated kenek-confirmation call, SMS/phone check-in, emergency-contact call, proactive payout call — §3.7). Sample data uses ONE "DEMO" marker per screen.
- Demo OTP is the fixed code 123456, valid only in Demo Mode, with the warning "Jangan bagikan kode ini kepada siapa pun, termasuk staf" (Indonesian UI string; English UI: "Do not share this code with anyone, including staff").
- The demo states honestly that there is no criminal background check: verification is KTP + account + references (§4.2 point 8).
- Photo proof uses the in-app camera with GPS and time stamps (demo values are labelled as demo).

## Git, sessions, and deployment
- One pull request per feature. Kiro never merges. Check every PR before merging: which files changed, whether .kiro/specs/ is committed, whether there are strange files. Merge only after the checklist passes. `main` must always work — never broken for more than one night.
- STATUS.md is the memory between sessions (a new Kiro session does not remember previous conversations). Update STATUS.md at the end of every session: Done, Next, Decisions locked, Known bugs.
- Deploy: GitHub Pages from the main branch (Settings → Pages → Deploy from a branch → main → root). Backup deploy (Netlify or Vercel) from the same repo since Phase 1.
- Model: match the model to the task. Spec/architecture/complex logic: Sonnet 5.5 (1.3x) or Opus 5.5 (2.0x) if available; Auto (1.0x) is a good default. Simple implementation and small fixes: Auto or Sonnet 4.5 / Haiku (0.4x). NEVER GPT-5.6 Sol (4.4x). Never buy extra credits.

## Language — repo 100% English (ABSOLUTE)
- The project repository is 100% English: code, comments, file/variable names, steering, specs, commits, README, every document in the repo. NEVER write Indonesian in steering, specs, code, comments, or commits.
- Indonesian UI strings exist ONLY as data in the i18n files, marked "(Indonesian UI string)" when quoted in documents. The English UI shows their English equivalents. English mode = 100% English, with no Indonesian text leaking in.
- No personal names, emails or account identifiers in steering; refer to people by role ("the project owner").
