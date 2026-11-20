---
inclusion: auto
name: anti-fraud
description: MyTukang anti-fraud and anti-exploitation rules (Keputusan Final v1.1 §4.10, E-17, E-22). Use when working on escrow, payouts, disputes, incident reports (theft, damage), check-in/check-out, photos, chat filters, reviews, ranking, or the leaderboard.
---
# Anti-fraud — MyTukang
Source of truth: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). If this file and the Final disagree, the Final wins. A rule found only in a legacy document has no force.

## The eight anti-exploitation mechanisms (§4.10, S-36)
These apply to every incident, loss and damage procedure:
1. Two-way reports: the other party is notified and gets a 24-hour window to add evidence or their version.
2. Evidence first, freeze sparingly: without supporting evidence there is only a review, no payout freeze; a freeze covers only the disputed portion.
3. A freeze lasts at most 3 working days and expires automatically.
4. A before/after item list: an inventory checklist of the homeowner's valuable items in the work area + the tukang's tools/materials brought in, confirmed by both parties before and after the work.
5. No cash on site: all money goes through escrow.
6. A check-out protocol with automatic confirmation in 30 minutes.
7. A proven false report = a strike + compensation from the funds still in escrow for that job (cap = those funds).
8. Incidents do not stop recording: check-in/check-out, photos and chats stay recorded; deliberately avoiding recording during an incident is recorded as an aggravating fact.

## Core protections
- Locked scope + fixed price: the Scope of Work (11 parts) is approved by both parties before the deposit; the rate is locked when the tukang is chosen; no work or payment outside the scope without a formal change order (§3.1, §3.4).
- Escrow: funds sit in the Payment Partner's holding account and release only after funding + proof + confirmation (or the inspection period ending without objection). Inspection/auto-release is one timer per work class — Light 24 hours, Medium 48 hours, Heavy 72 hours (C-01); there is no flat 24-hour auto-release. Unsigned handover follows C-12.
- Before/after photos from the in-app camera with time and GPS stamps for every stage; gallery photos are not accepted as evidence; server-side timestamps (§4.7, BH-22).
- Chat hides real phone numbers until the deposit is paid; a number filter flags Indonesian phone numbers, spelled-out digits and keywords ("WA", "WhatsApp", "transfer", "rekening") with an automatic warning (§3.7; simulated in the demo).
- Double-blind reviews (48 hours), only after the handover and only from accounts that paid a deposit (§3.4).
- No cash advance of any form for materials; Channel C is receipt-first reimbursement with the receipt registry, recalculation, price cross-check and 10% weekly random audits (BH-24–BH-35).
- Kill switch: an abnormal escrow outflow freezes ALL payouts, automatic and manual, until a human reviews it (§3.14).

## Collusion cap (E-17)
- At most 3 jobs between the same homeowner–tukang pair within 90 days count toward the rating and the leaderboard; further jobs between that pair add nothing.

## Leaderboard eligibility (E-22)
- A tukang is ranked only with ≥5 completed paid jobs from ≥3 different homeowners within 90 days.
- Gaming patterns (the same pair repeating, consecutive micro jobs, mass "Saya bisa" (Indonesian UI string) without follow-up) add no leaderboard score and raise a human-review flag. A flag is not automatic evidence for a sanction (§3.4).
