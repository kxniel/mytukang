# Requirements — steering-rebuild (R1)

Source of truth: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). Scope: `.kiro/steering/` and `mockup/assets/halloween/openmoji-reference/NOTICE.md` only. No app code (lib/, pages/, components/, data/) changes.

## R1 product.md
1. No material-advance model; the Three Materials Channels (A homeowner buys, B escrow pays the store, C receipt-first reimbursement exception, no cash advance of any form).
2. Deposit 40% of the A-01 base (team wages + escrowed materials; fee and transport excluded), max Rp1.500.000, no minimum; ≤Rp500.000 full escrow up front; cumulative per address (E-21).
3. Forfeiture 90% team / 10% platform (platform ≤Rp50.000 per incident) at every homeowner-cancellation tier; exactly 24 hours is in the <24 hours tier.
4. Money-penalty cap = funds still in escrow at the offence (B-07).
5. "Jaminan MyTukang" = exactly 3 guarantees; guarantee 2 = free rework within warranty or the retention (C-06) returns to the homeowner.
6. Position 1 label "Disarankan"; the retired label and the word "best" are never user-facing.
7. Quality = (Bayesian rating − 1) ÷ 4 (E-11/E-14).
8. Money rules cite Keputusan Final v1.1 round 5.
9. "Done" includes the C-12 asynchronous / unsigned handover path.
10. Adds: Stage-1 top-up, F-18 payout failure → HELD, §3.14 kill switch, A-16 chargeback reserve, A-19 refund gateway costs, A-18 failover after >3 working days, §3.28 Demo Mode, E-25 leaderboard, F-27 wage transparency, the blanket legacy rule.
11. No personal names, emails or account identifiers; roles only.

## R2 structure.md
1. No UangMukaBahan entity, no MATERIAL_ADVANCE status.
2. Escrow state machine matches §2.9 (NEGOSIASI, RETENSI_DITAHAN, LINGKUP_TIDAK_DAPAT_DILAKSANAKAN, RELEASED → HELD).
3. Penalty cap anchored to B-07.
4. 31 entities including Strike, AuditLog, PenilaianPemilik.

## R3 tech.md
1. Anti-fraud = the eight mechanisms of §4.10; timers per class (C-01), no flat 24-hour auto-release.
2. SIMULASI enumeration covers 8 screens (§3.28).
3. No repository identifier in the language rule.
4. References to pricing-rules.md (fileMatch), anti-fraud.md (auto), testing.md (fileMatch) are accurate.

## R4 design.md
1. 4 themes × 2 modes = 8; body text 17.74:1; High Contrast ≈17.7:1.
2. Scope of Work = 11 parts wherever counted.
3. Binding "Mobile sizing standard" section with the exact values.
4. "the seeded demo account" without a personal name.

## R5 new steering files
1. pricing-rules.md (fileMatch), anti-fraud.md (auto), testing.md (fileMatch) with the content listed in the session order.

## R6 NOTICE.md
1. States that the app/mockup Halloween characters are original project drawings built to the icon system; the OpenMoji folder is reference only, CC BY-SA 4.0; nothing conflicting with `mockup/assets/icons/SYSTEM.md`.

## R7 Finish
1. STATUS.md updated; `node --test` and `node tests/smoke.mjs` fully green; grep counts reported; PR into main, not merged.
