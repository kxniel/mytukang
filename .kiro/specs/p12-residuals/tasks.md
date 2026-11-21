# P12 Residuals: Tasks

- [x] 1. Transport D-07: `PRICING.transport`, `lib/pricing/transport.js`, deal + stage plan + payout, estimate rule line, own provisional line on booking, Scope price and money screen (R1)
- [x] 2. Tier 2 electrical: seed a certified electrician in Kota Bandung; `#/power-out` lists and books them; trade electrical on the deal (R2)
- [x] 3. Borongan overrun G-11: `lib/borongan.js`, handover record, final-stage deduction from the lead, money screen line (R3)
- [x] 4. Materials approval K-6: `lib/materials.js`, sweep auto-approve at 12 h, homeowner decision card, SIMULASI tukang form, countdown on both sides + chat (R4)
- [x] 5. Payout retry F-18: guarded HELD -> RELEASED edge, failure record, account update + one automatic retry, order-level mirror, SIMULASI trigger, 3-working-day line (R5)
- [x] 6. Strike ladder B-27: `lib/strikes.js`, matching filter + score, booking refusal, ended card + profile lines (R6)
- [x] 7. Mediation: `resolveStage`, mediator actor, order mirror + retention, money-screen SIMULASI decision card (R7)
- [x] 8. Sub-jobs G-19: check the stage machinery; record the gap in STATUS.md (R8)
- [x] 9. Tokens + hero: app tokens to the mockup, `lib/tokens.js` mirror, contrast measured, Beranda hero (R9)
- [x] 10. Tests: `tests/p12-residuals.test.mjs` (units + money-invariant properties for transport, overrun, retry, mediation, ladder, materials); update assertions that encoded old behaviour and list them in STATUS.md
- [x] 11. Verify: `node --check`, `node --test`, smoke, browser check 360 / 390 / 412 (id + en, light + dark), role-switch walk
- [x] 12. STATUS.md per item; commit; pull request (not merged)
