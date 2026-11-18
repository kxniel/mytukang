# Tech — MyTukang
## Stack and performance (locked)
- Vanilla HTML, CSS, JavaScript. No build step, no framework, no bundler. `npm install` is for dev tooling only (fast-check, Playwright) and is NOT deployed. If `npm install` fails in the Kiro cloud sandbox, run zero-dependency tests (`node --check` and `node --test` without fast-check) and record it in STATUS.md.
- Performance budget: initial download under 500 KB; open under 2.5 seconds on 4G, under 5 seconds on 3G; interaction under 100 ms; total JavaScript under 300 KB; total CSS under 50 KB; no image over 100 KB. Test on a 2 GB RAM phone and a throttled 3G network before submitting.
- Offline-first: data in IndexedDB, session and preferences in localStorage. Service Worker: cache-first for static assets, network-first with cache fallback for data. Weak signal shows cached data with the label "Data terakhir: <time>" (Indonesian UI string; English UI: "Last data: <time>").
## AHSP estimator (Permen PUPR 8/2023 + SE 47/SE/Dk/2026 ONLY)
- Use ONLY the official Permen PUPR 8/2023 + SE 47/SE/Dk/2026 tables. Coefficients not verified from the official text are labelled "belum terverifikasi" (Indonesian UI string; English UI: "not yet verified") and are NEVER used for final totals. Never invent a coefficient.
- Verified example: red brick half-brick wall per 1 m² (SE 47/SE/Dk/2026 Appendix VI item 3.6.1.8, mortar Type N fc' 5.2 MPa / 1SP:4PP): 71.91 bricks, 11.50 kg cement, 0.043 m³ sand; labor: worker 0.2000 OH, tukang 0.1000 OH, head tukang 0.0100 OH, mandor 0.0033 OH.
- Labor coefficients MUST be per role (worker / tukang / head tukang / mandor) so the team composition is visible and the deal price is the full team price — not the tukang wage alone.
- Estimate = sum of volume × unit price. Three tiers: Hemat (Economy) / Standar (Standard) / Premium. Seed material prices are labelled with date and region; prices older than 30 days without an update are marked unverified and not used for final totals.
## Work class (automatic)
- Score 0–100 from four components: volume 0–40, difficulty 0–25, risk 0–20, condition 0–15. Score 0–29 = Light, 30–59 = Medium, 60+ = Heavy. Locked examples: painting 1 wall = Light, painting 1 room = Medium, painting 1 full house = Heavy; tiling 1 bathroom = Medium, tiling one house = Heavy. The class is set by the system, not the owner and not the tukang. The class is locked after posting. Field mismatches are reported by the tukang with a photo and the system recalculates.
## Ranking (E-11) and leaderboard
- Ranking score = 0.30×P(accept) + 0.25×P(complete) + 0.15×Quality (Bayesian) + 0.15×Proximity (ETA) + 0.10×Response + 0.05×FairPrice; capped at 1.0. New tukang starting values: P(accept)=0.5; P(complete)=0.5; Quality=3.5; Response=0.5. P(accept)/P(complete) are separated per scale (Light/Medium/Heavy). Bayesian rating: (sum of stars + 3.5×5) / (number of reviews + 5). Idle tukang boost +0.10; busy tukang penalty −0.05; never past 1.0. Tapping "Tidak cocok" (Indonesian UI string; English UI: "Not a fit") with a reason does NOT lower P(accept). Collusion cap: maximum 3 jobs between the same owner–tukang pair within 90 days count toward the rating. Completed jobs are counted per order, not per sub-job.
- Leaderboard per domicile: weighted score 0–100 (quality 30%, on-time 20%, price honesty 20%, warranty and disputes 15%, response 15%), 90-day window. Per kabupaten/kota and per skill, not a national ranking. A new tukang starts at score 50 with the "Tukang Baru" label (Indonesian UI string; English UI: "New Tukang"), not 0. Only completed and paid jobs count.
## Pricing rules (AHSP + rate light)
- File `.kiro/steering/pricing-rules.md` (fileMatch mode): AHSP pricing rules (Permen PUPR 8/2023 + SE 47/SE/Dk/2026) + rate light (Green 80–120%, Yellow 70–<80%, Red <70% REJECTED, Premium >120% max 200%).
- File `.kiro/steering/anti-fraud.md` (auto mode): the 5 anti-fraud mechanisms (locked scope + fixed price; escrow deposit with 24-hour auto-release; before/after photos stamped with time/GPS; double-blind reviews after completed paid jobs; chat hides real numbers until the deposit is paid).
- File `.kiro/steering/testing.md` (fileMatch mode): test rules.
## Tests (mandatory every session)
- `node --check` on every JS file. `node --test` for unit + property tests in tests/. Playwright e2e: e2e/core-flow.spec.js. Every session ends with node --check, a smoke test, and independent 390px verification.
- Property tests for every lib/ pure function (pricing, work-class, leaderboard, escrow, ranking, borongan). A failing property test is a blocking bug.
## Security and demo honesty
- No secrets in the repo: no API keys, tokens, passwords, private keys, real NIK, real KTP photos, real phone numbers. The demo repo needs no secrets at all. If Kiro suggests putting a key in temporarily, refuse.
- No real payment, SMS, or KTP-verification API calls in the code. No Xendit integration in the demo — demo escrow is a simulation; Xendit is the real product's Payment Partner design after Kiroween.
- All simulations are labelled "SIMULASI" on screen: OTP, escrow, KTP verification, payment. Sample data uses ONE "DEMO" marker per screen. OTP demo is the fixed code 123456 with the warning "Jangan bagikan kode ini kepada siapa pun, termasuk staf" (Indonesian UI string; English UI: "Do not share this code with anyone, including staff").
- Photo proof uses the in-app camera with GPS and time stamps (demo values are labelled as demo).
## Git, sessions, and deployment
- One pull request per feature. Kiro never merges. Check every PR before merging: which files changed, whether .kiro/specs/ is committed, whether there are strange files. Merge only after the checklist passes. `main` must always work — never broken for more than one night.
- STATUS.md is the memory between sessions (a new Kiro session does not remember previous conversations). Update STATUS.md at the end of every session: Done, Next, Decisions locked, Known bugs.
- Deploy: GitHub Pages from the main branch (Settings → Pages → Deploy from a branch → main → root). Backup deploy (Netlify or Vercel) from the same repo since Phase 1.
- Model: match the model to the task. Spec/architecture/complex logic: Sonnet 5.5 (1.3x) or Opus 5.5 (2.0x) if available; Auto (1.0x) is a good default. Simple implementation and small fixes: Auto or Sonnet 4.5 / Haiku (0.4x). NEVER GPT-5.6 Sol (4.4x). Never buy extra credits.
## Language — repo 100% English (ABSOLUTE)
- The repo (kxniel/mytukang) is 100% English: code, comments, file/variable names, steering, specs, commits, README, every document in the repo. NEVER write Indonesian in steering, specs, code, comments, or commits.
- Indonesian UI strings exist ONLY as data in the i18n files, marked "(Indonesian UI string)". The English UI shows their English equivalents. English mode = 100% English, with no Indonesian text leaking in.
