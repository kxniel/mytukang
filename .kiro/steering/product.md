# Product — MyTukang

## Source of truth
- The single source of truth for every MyTukang number and rule is `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5, ratified by the project owner on 20 Nov 2026). Rule codes below (A-01, B-07, …) and section numbers (§2.9, §3.14, …) refer to that document.
- If this steering file and the Final disagree, the Final wins. Report the discrepancy; do not resolve it silently.
- Inside the Final: §1 tables > §2 flows > §3 rules > §4 limitations; local tie-breaks already written in the Final win over that order (C-10: the longer warranty wins; S-01: the rule that better protects the harmed party wins).
- Legacy rule (blanket): a rule that appears only in a legacy document (Specification, Platform Limitations, supplements, brief) and is not adopted by the Final has NO force.
- People are referred to by role only ("the project owner", "the homeowner", "the tukang", "the mediator"). No personal names, emails or account identifiers in steering.

## What MyTukang is
- MyTukang ("Gojek for tukang", tukang = construction worker) matches homeowners with daily freelance construction workers: good rating, nearby, fair price. Two sides: homeowners and tukang.
- The platform ONLY facilitates. It is NOT a contractor, NOT an employer, NOT a bank, NOT an insurance company, NOT the police. The demo must never claim otherwise.
- First region: Kota Bandung (plate D), dense seeding in Babakan Ciparay + neighbouring kecamatan (one cluster), then expanding within plate D (E-20, H-09).

## Demo scope (Kiroween 2026, Costume Contest)
- ONE end-to-end core flow: choose package → guided posting → AHSP estimate + 3-tier materials → automatic work class → find nearest tukang → booking → chat → complete → double-blind review.
- Differentiators: leaderboard per domicile (E-25) + escrow simulation.
- Demo categories: Perbaikan (Repairs) + Finishing first; Renovasi (Renovation) as a second flow if time allows before 25 Nov (K-3).

## Demo Mode (§3.28)
- Demo Mode is a simulation for the demo and judging: NO real money moves. No real escrow, no real Payment Partner (Xendit/DOKU are not connected), no real payout.
- Every screen that shows simulated data or flows MUST carry a clear "SIMULASI" label (Indonesian UI string).
- Demo OTP: 123456 (fixed, valid only in Demo Mode).
- Simulated in the demo: the example partner directory (§3.8), the chat number filter (§3.7), the Phase-1 telephony features (§3.7: automated helper-confirmation calls, SMS/phone check-in, emergency-contact calls, proactive payout calls) and other example data, all labelled SIMULASI.
- Verification in the demo is KTP + account + references. There is NO criminal background check, and the demo says so honestly (§4.2 point 8).
- Numbers and flows shown in the demo still follow the Final; only money movement and its third-party services are simulated.

## Packages (3 — decided in Keputusan Final v1.1)
- Packages: Renovasi, Finishing, Perbaikan. UI name: "Paket" (Indonesian UI string; English UI: "Package"). Chosen on posting screen 0, before choosing the trade (§3.10).
- Building a house from zero is outside MyTukang. If a homeowner asks for it, direct them to the SBU-licensed partner directory (Phase 2), not a dead end.
- Renovasi boundary: the Three Questions Test (touches a load-bearing structure? adds a floor? >Rp200 million or >25 workers? — ONE yes = a large project, outside MyTukang) + the One Room, One Floor Rule (attached to a standing house, one room/fence, one floor, non-structural, survey mandatory).
- Survey fee Rp50.000 for every mandatory survey (Renovation, or a "Tidak tahu" answer) (F-09, provisional — field verification); paid by the homeowner up front, deducted from the job price if it proceeds. If the survey finds the work must be referred (e.g. a load-bearing wall), the fee is still paid — the app states this BEFORE the survey is ordered.
- Class vs package: numbers follow the work class (warranty, inspection timer); requirements follow the package (survey, Three Questions Test). The deposit does not depend on class (A-01); penalties do not depend on class (B-01).

## Money (binding numbers — Keputusan Final v1.1, round 5)
- Platform fee: 10% of total team wages (tukang + kenek, kenek = helper); paid by the homeowner on top of the wages; tukang 0% (A-05). Cap Rp500.000 per order (A-06). A new homeowner's first job: 0%, once (A-07).
- Deposit (A-01): 40% of the total order value, maximum Rp1.500.000, NO minimum. Total order value = team wages + materials passing through escrow. The platform fee and transport are NOT in the base. Channel A materials (homeowner buys) are not in the base (BH-03).
- Orders totalling ≤Rp500.000: the full value enters escrow up front, as 1 stage (A-02).
- Cumulative deposit per address (E-21): the system sums all ACTIVE jobs at the same address. If that total is >Rp500.000, those jobs are treated as one package for the deposit (40% of the active total, the Rp1.500.000 cap applies cumulatively) and for the Renovation survey threshold. Completed and paid jobs do not enter the base.
- Stage funding (A-03, §2.1): every stage is fully funded into escrow BEFORE it is worked. The homeowner may fund several stages at once. If the next stage is not funded, work stops.
- Stage-1 top-up: the deposit counts toward Stage 1 funding. If the deposit is smaller than Stage 1, the homeowner tops up the shortfall before work starts (§2.10 step 3; preflight gate §3.14). If the deposit is larger, the remainder is applied to Stage 2 (§2.3 step 2).
- Cash is NOT the main channel; exception only, with a written warning before the homeowner chooses (A-04): "Pembayaran tunai di luar escrow tidak dilindungi — bila terjadi sengketa, platform tidak bisa membantu menagih." (Indonesian UI string).
- Payment methods in Phase 1: QRIS / VA / e-wallets only. Card payments are NOT accepted in Phase 1 (A-10).
- Payout (A-10, A-11): T+1 working day to each person's own account (tukang direct, kenek direct, platform fee direct). A new tukang's first payout: T+2. A new tukang's first payout and payouts >Rp5.000.000 are manually reviewed before release. Disbursement costs are borne by the platform from the fee, never deducted from wages (A-12).
- Payout failure (F-18): a failed transfer returns the funds to escrow — status goes back to HELD with the reason "payout gagal" (Indonesian UI string) — plus a "perbarui rekening" notification and 1 automatic retry after the account is updated (max 3 working days). If not updated within 3 working days, the funds stay held and the tukang is phoned proactively.
- Kill switch (§3.14): if an abnormal outflow from escrow is detected, the system freezes ALL payouts, automatic and manual, until a human reviews it.
- Backup Payment Partner (A-18, §3.14): DOKU is ready to be activated for payouts. Payouts fail over to the backup Payment Partner when a payout is delayed more than 3 working days (§3.14); A-18 also names the main partner being down >24 hours as the activation trigger. Reconciliation polls every 15 minutes up to 2 hours; a payout delayed >1 working day triggers proactive contact with the tukang.
- Chargeback reserve (A-16): 0,5% of the fee, set aside only if card payments are opened (Phase 1 has no cards). A false chargeback = account permanently blocked.
- Refund (A-13, A-14): a new transfer from the Payment Partner account to the homeowner's account, as money, not platform credit. A successful QRIS/VA payment cannot be reversed; the initial transaction cost is not returned. Maximum 1×24 hours after the cancellation is confirmed; if late, the homeowner gets a status notification + reason.
- Refund gateway costs (A-15, A-19): borne by the platform for cancellations entitled to a full refund, and for any part of a forfeited deposit that returns to the homeowner.
- Funds are never held by the platform in its own account — always in the licensed Payment Partner's holding account. `buyer_price` and `seller_payout` are calculated ONCE at booking and recorded, never recalculated at payout. Every money movement has an idempotency key. Money transactions are immutable (append-only adjustments) (§2.1).
- Payment Partner (A-09): Xendit XenPlatform (split payment + sub-account + programmable escrow balances); alternative DOKU. Commercial terms need the partner's written confirmation before launch (§3.14). Honest note: this is the DESIGN of the real product after Kiroween; the demo is an escrow SIMULATION with no payment integration.
- Tax (A-20, provisional): no tax deduction from the fee or payouts until a tax adviser confirms the treatment in writing.

## Three Materials Channels (§3.19, BH-01–BH-35)
- Materials money is NEVER released in cash to the tukang. There is no material advance of any form. The platform never lends or bridges money for materials (G-18).
- Channel A — Homeowner Buys It Themselves (the daily default): the homeowner buys at the store; the materials do not enter escrow or the deposit. The tukang uploads a photo of the materials on site.
- Channel B — Platform Pays the Store (the full-borongan default; the daily default if the homeowner cannot shop): escrow pays the store directly (transfer/QRIS from the holding account); the store confirms the handover; the tukang collects with identity + a photo on site. Channel B materials enter Stage-1 escrow.
- Channel C — Reimbursement, an exception only (BH-19, BH-24): only for an unexpected field finding, under the cap (Rp250.000 per disbursement, Rp500.000 per day per tukang), for a tukang in the trusted tier (≥5 jobs + rating ≥4,0 + 0 strikes in 90 days). Receipt first: the homeowner approves the list before shopping (silence 12 hours = approved, K-6), the tukang fronts their own money, uploads the receipt + photo package, and funds are released from escrow only after the receipt passes the checks. Channel C materials are not pre-funded; they are funded by a change-order top-up. A tukang who cannot front the money switches to Channel A or B with one tap.
- Receipt-vs-estimate tolerance: ≤10% accepted automatically; >10% needs the homeowner's approval; below the estimate, the difference returns to the homeowner (BH-05). Materials funds not yet verified stay in escrow (BH-30).

## Rate light (traffic light — decided in Keputusan Final v1.1, D-01–D-06)
- Green: 80–120% of the median (recommended band). Yellow: 70–<80% (permitted discount band). Red: <70% — REJECTED by the system, even if both parties agree. Premium: >120% — permitted, shown clearly; maximum 200% of the median.
- Seed median Rp140.000 (AD-06) from the Wage Supplement until the cell has ≥10 transactions AND ≥5 tukang (D-05). The borongan rate light uses the borongan median per m²/unit (G-17). Full rules: `.kiro/steering/pricing-rules.md`.

## Kenek (helper) — booking unit = TEAM (§3.6)
- The platform pays the kenek DIRECTLY via a per-person sub-escrow — kenek money never passes through the tukang's hands. A penalty on the lead tukang does NOT cut the kenek sub-escrow (F-04).
- Kenek wage: 65–85% of the tukang wage, enforced by the system; the regional floor applies (D-16: Bandung lower bound Rp110.000/day, provisional).
- Two-way wage transparency (F-27): the tukang sees the kenek's nominal wage and the kenek sees the tukang's nominal wage.
- The lead tukang is FORBIDDEN from taking a cut from the kenek wage. The "Upah saya dipotong" button (Indonesian UI string; English UI: "My wage was cut") on the kenek receipt opens a dispute directly, with the receipt as automatic evidence.

## Borongan (fixed-price contract — G-01–G-20)
- Two payment systems (Daily/Borongan), chosen by the homeowner per job/sub-job on the posting screen. Two borongan types: labour-only (homeowner buys materials) OR full (tukang arranges materials through Channel A/B, receipts verified).
- Borongan price from AHSP (volume × unit price) + transport + 10% fee on team wages; a per-person and per-component breakdown is REQUIRED; no lump-sum price. The deal price is LOCKED at booking.
- Borongan DP: the same deposit rule as daily jobs (A-01, G-05). Termin = stage; each stage is fully funded before it is worked (G-06).
- Material purchases follow the Three Materials Channels (G-07). Price increases: full borongan — the tukang bears up to 10% of the total agreed material price, the rest via change order (G-09); labour-only — the homeowner bears 100% (G-10).
- Overrun penalty: 0,5% of the borongan price per calendar day after a 1-day grace; cap 5%; deducted from the final termin; only if the tukang is at fault (G-11). Extra-day wages from the homeowner: Rp0, but the kenek is still paid per extra day out of the lead tukang's payout (G-12).
- Tukang absconds: refund of the unfinished stage portion + materials on site belong to the homeowner + the retention of the abandoned work is forfeited + 1 strike + account restricted until review (G-14).

## Scope of Work (contract) — blocking gate (§3.1)
- One document per order with 11 parts: task list, "NOT included" list, materials, team, schedule, price, completion criteria, warranty, change rules, daily schedule, safety. Generated from the posting answers + the AHSP estimate.
- The Scope MUST be approved by BOTH parties BEFORE the deposit is paid (the pay-deposit button is inactive until then). The tukang views + approves the final scope; the homeowner answers 3 comprehension questions + a "Minta dijelaskan manusia" button (Indonesian UI string; English UI: "Ask a human to explain"). Gate expiry: tukang 24 hours, homeowner 48 hours, then auto-cancel.
- "Done" ("Selesai") = checklist complete + a same-angle photo (recommended, not required) + the homeowner's confirmation + a digital handover. The handover may be asynchronous; both parties need not be present together. "Done" is NOT the tukang's word alone.
- Unsigned handover (C-12): if the homeowner does not sign, the inspection timer starts from the tukang's handover photo evidence. If the homeowner does not sign, raises no objection and does not respond within 3 working days, the job completes automatically, the payout is released in full, and the homeowner gets 1 strike. Funds release at the LATER of the end of the inspection period (counted from the photo upload) and the end of the 3-working-day silence window.
- No work outside the scope without a formal change order, and no payment for work not in the scope. If the original scope cannot be carried out and the change order is rejected: status "Lingkup tidak dapat dilaksanakan" (Indonesian UI string) + a pro-rata stop without strike or penalty.
- Multi-talent (§3.10): a tukang MAY have several verified skills. A package is split into sub-jobs per trade, each with its own price. A lead tukang takes at most 2 subs if another tukang is available for that sub; otherwise all. A missing skill is covered by a FELLOW TUKANG (a skilled worker of another trade), not a kenek.

## Plate-code geography (§1.8, §3.18)
- Operating unit = one vehicle plate code. One plate = one operating region: quota, waitlist, metrics, seeding per plate.
- Expansion order (first 8 plates): D → K → F → Z → B (split into 4 sub-regions: DKI Jakarta; Bekasi; Depok; Greater Tangerang) → H → AB → T. Then E, G, R, AA, AD, then East Java. Metro Surabaya = L + W combined. Core corridor of plate K = Kudus–Jepara–Pati.
- A plate is NOT a hard fence for matching — matching uses radius + ETA. A vehicle plate MUST NOT be the main proof of domicile; location truth = kecamatan from the KTP + GPS check-in.
- Quota: maximum 10 active tukang per category per kecamatan (E-01). Core cluster seeding: 20–50 tukang, first 2–3 categories. A new plate is not opened before the running plate meets H-04.

## Penalties, strikes, cancellation (humane — §1.2, §3.3)
- Money-penalty base = that day's team wages (B-01). Lateness grace: 60 minutes after the arrival window. Late 1–2 hours: 2%. Late 2–4 hours: 5%. Late >4 hours: treated as cancelled — 10% + 1 strike. No-show: 10% + 1 strike. 50% reduction if the tukang gives notice ≥2 hours before the schedule.
- Money-penalty cap (B-07): the funds still in escrow for that job at the time the offence occurs — not the deposit held. If there is no payout to deduct from, the money penalty lapses and only the strike applies (B-08).
- Homeowner cancellation tiers (B-11–B-14):
  - >48 hours before the start: free, full refund, gateway cost borne by the platform.
  - 24–48 hours: 50% of 1 day's team wages, maximum Rp100.000.
  - <24 hours: 1× 1 day's team wages, maximum Rp200.000; materials already bought are reimbursed per receipt.
  - Boundaries: ">48 hours" = more than 48 hours; "24–48 hours" = more than 24 up to and including 48 hours; "<24 hours" = 24 hours or less. Exactly 24 hours falls in the <24 hours tier.
- Forfeiture split (A-19): at EVERY homeowner-cancellation tier (24–48 hours and <24 hours) and for the arrival fee / ghosting (B-15), the forfeited money is split 90% to the harmed team (proportionally between tukang + kenek) and 10% to the platform, with the platform share capped at Rp50.000 per incident. Not reduced by gateway costs. The platform fee itself is returned in full. Payment for work done and other compensation (S-11, S-13, S-24, S-27) stay 100% to the tukang.
- Tukang cancels unilaterally: full refund to the homeowner + 1 strike (B-10). Force majeure (illness, bereavement, disaster) = no penalty and no strike, for the tukang AND the homeowner, with evidence reasonable for informal workers (B-24).
- Strikes: 3 strikes within 90 days = stop receiving jobs until reviewed; review SLA 3 working days; the tukang can still work during an appeal; strikes expire after 90 days without a new violation; 5 clean jobs erase 1 strike; 1 NIK = 1 tukang account; strikes attach to the identity (B-18–B-23). Light strike for refusal after being chosen (B-28).

## Timers, warranty and guarantee (§1.3, §3.2, §4.1)
- Inspection + auto-release (one timer per class, C-01): Light 24 hours; Medium 48 hours; Heavy 72 hours — starting when the handover is signed (or per C-12 when it is not). "Cairkan sekarang" (Indonesian UI string; English UI: "Release now") releases funds sooner; "Perpanjang inspeksi" extends once by 24 hours.
- Warranty: Light 7 days; Medium 30 days; Heavy 30 days (C-05); per-category warranties apply and the longer one wins (C-10). Warranty retention: 10% of team wages held during the warranty period, released automatically without a claim (C-06).
- "Jaminan MyTukang" (Indonesian UI string; the MyTukang Guarantee) is EXACTLY 3 guarantees, no more. If it cannot appear identically everywhere, use "Yang kami jamin" instead:
  1. The deposit is held safely and is only released when the work is finished (per the release rules), always in a licensed Payment Partner's holding account.
  2. Work that does not match the written agreement is fixed free within the applicable warranty period (C-05/C-10); if the rework is not done, the warranty retention (C-06) returns to the homeowner; beyond that via BPSK/court.
  3. Disputes are decided from evidence within 3 working days (Light/Medium) or 5 working days (Heavy).
- 8 things are NOT guaranteed (§4.2): lost items (Rp0); damage outside the work beyond 1× 1 day's team wages / Rp500.000 per incident; accidents (BPJS BPU + Emergency Fund only); work paid outside the app; extra work without a change order; tukang always available; material prices; criminal background checks in the demo.
- Dana Darurat (Emergency Fund, K-4): opening balance Rp2.000.000, filled by 5% of every platform fee, maximum claim Rp1.000.000 per incident.

## Matching and ranking (§1.5, §3.4)
- NOT pure FCFS: the homeowner posts → matching tukang see it in the feed → interested tukang tap "Saya bisa" (Indonesian UI string; English UI: "I can do it") → the homeowner sees the list and CHOOSES one. "Saya bisa" limit: 10 per day; 1 slot per package.
- Maximum 5 candidates per job (E-10): position 1 carries the label "Disarankan" (Indonesian UI string; its English equivalent lives in the i18n files and must not use "best"); one exploration slot at position 3. One tukang = one label, one position (E-23). The retired position-1 label (the Indonesian phrase for "best choice") and the word "best" must NOT appear as user-facing labels anywhere; the §4.8 banned words "terbaik", "dijamin 100%" and "nomor satu" are forbidden in documents, the app and demo materials.
- Ranking score (E-11) = 0,30×P(accept) + 0,25×P(complete) + 0,15×Quality + 0,15×Proximity (ETA) + 0,10×Response + 0,05×FairPrice; capped at 1,0. All components are scaled 0–1:
  - Bayesian rating (E-14) = (sum of stars + 3,5×5) / (number of reviews + 5).
  - Quality = (Bayesian rating − 1) ÷ 4. A new tukang's prior rating 3,5 → Quality 0,625 (E-12).
  - FairPrice = min(1, total compensation ÷ median) (AD-06).
  - New tukang starting values: P(accept) = 0,5; P(complete) = 0,5; Response = 0,5.
- Idle boost +0,10, busy penalty −0,05, never past 1,0 (E-15). "Tidak cocok" with a reason does NOT lower P(accept) (E-16). Collusion cap: at most 3 jobs between the same homeowner–tukang pair in 90 days count toward the rating (E-17).
- Leaderboard (E-25): quality 30%, punctuality 20%, price honesty 20%, warranty-disputes 15%, responsiveness 15%; rolling 90-day window; verified transactions only. A new tukang starts at 50 with the label "Tukang Baru" (Indonesian UI string; English UI: "New Tukang"). The leaderboard is SEPARATE from the profile; the profile shows only the badge + review rating. Eligibility (E-22): see `.kiro/steering/anti-fraud.md`.
