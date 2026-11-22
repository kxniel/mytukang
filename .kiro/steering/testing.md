---
inclusion: fileMatch
fileMatchPattern: ["tests/**", "lib/**/*.js", "package.json"]
---
# Testing — MyTukang
Source of truth for the numbers under test: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). If a test and the Final disagree, the Final wins and the test is fixed.

## Commands (every session)
- `node --check` on every changed JS file.
- Unit + property tests: `node --test` (runs `tests/*.test.mjs`). All must pass.
- Smoke suite: `node tests/smoke.mjs`. It must pass in full (exit code 0, no failing check).
- A failing test is a blocking bug. Do not skip, weaken, or delete a test to get green; fix the code or, if the test contradicts the Final, fix the test and say so in STATUS.md.

## Money invariants (property tests, required)
- The escrow balance is never negative.
- released + remaining == funded, for every escrow and every stage, after any sequence of permitted transitions.
- No release before funding + proof + confirmation (the homeowner's confirmation or the inspection period ending without objection, per C-01 / C-12).
- Only the transitions listed in the §2.9 state machine are accepted; every other transition is rejected.
- Every money movement carries an idempotency key; processing the same key twice changes nothing.
- Forfeiture splits: 90% team / 10% platform with the platform share ≤Rp50.000 at every homeowner-cancellation tier; the money closes with no remainder.

## Visual checks (every UI-affecting change)
- Widths 360, 390 and 412 px; no horizontal scroll.
- Both languages (Indonesian + English) — English mode shows no Indonesian text.
- All eight appearance states (Biru, Hijau, Gelap, Kostum Halloween, each with Kontras tinggi on and off).
- Zero console errors.
- Record what was checked (and anything not checked) in STATUS.md.
