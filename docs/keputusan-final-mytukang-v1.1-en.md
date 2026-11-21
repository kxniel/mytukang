# Keputusan Final MyTukang v1.1 — English Edition

**Document:** Keputusan Final MyTukang v1.1
**Date:** 19 November 2026
**Status:** Single source of truth document for all MyTukang numbers and rules. Amendment of 20 Nov 2026: definition of total order value (A-01), latent-defect cap (C-11), unsigned handover (C-12). Amendment of 20 Nov 2026 (round 2): BPJS with no automatic deduction; the 'Disarankan' label; a 3-working-day failover unit; a 90/10 levy on all cancellation tiers; the SG-06 formula aligned to A-01. Amendment of 20 Nov 2026 (round 3): the Batch 0d external-audit decision package (60 items) applied in full; §6 moved to a separate working document; §3.21–§3.25 replaced with pointers to §1. Amendment of 20 Nov 2026 (round 4): the leaderboard weights adopted as E-25; two-way wage transparency as F-27; the legacy-document blanket rule added to the Rules of use (a rule that appears only in a legacy document and is not adopted into this document has no force). Amendment of 20 Nov 2026 (round 5): the Batch 0 external-audit convergence package (17 items) applied in full — repairs to this document itself, ratified by the project owner on 20 Nov 2026. Amendment of 21 Nov 2026: §3.29 Account sides and cross-side sanctions added (owner decisions of 21 Nov 2026); its sanction classification table was proposed by the implementation session. Amendment of 22 Nov 2026: the §3.29 classification table ratified by the project owner on 22 Nov 2026; S-19, S-21, S-22, S-23, S-25, S-30 and S-33 classified as Service, homeowner side; the "Not classified" row deleted.
**Rules of use:** If this document conflicts with any other document (Specification, Platform Limitations, supplements, research reports, skill), this document prevails. If there is a conflict WITHIN this document, the order that prevails is: §1 tables > §2 flows > §3 rules > §4 limitations; local tie-breaks already written take precedence over this order (C-10: the longer one wins; S-01: the rule that better protects the harmed party wins). Every number in this document is binding. Numbers marked "(provisional — field verification)" are working numbers that apply until field verification is complete. A rule that appears only in a legacy document (Specification, Platform Limitations, supplements, brief) and is not adopted into this document has NO force.
**Edition note:** This is the English edition of the document named above, including the amendments recorded in the Status line. This English edition is the single working version; the Indonesian original is retained as the historical record. In case of ANY discrepancy — in numbers or in wording — the discrepancy must be reported, not resolved silently.

---

## Thesis

**The MyTukang Thesis** — In Indonesia, there is never a shortage of workers (tukang), and there is no end to the homes that need their hands. What is scarce is trust between two people who have never met. As long as work is only promised in words, wages change hands without proof, and a good name lives only by word of mouth, homeowners will keep being let down — and workers will keep going home with wages less than they are owed. MyTukang stands on one conviction: trust can be built. The scope of work is written and agreed before money moves; payment is held in escrow and released only when the work is finished, protecting homeowner and worker with equal strength; and a good name is born only from work that is completed and paid. The platform that makes trust its soul — and fairness its method — will win this market.

---

## 1. Final Numbers Table

### 1.1 Money: deposit, fee, payout, refund

| # | Item | Final value |
|---|---|---|
| A-01 | Deposit | 40% of total order value; maximum Rp1.500.000. Total order value = team wages + materials passing through escrow; the platform fee is not included in the total (paid by the homeowner on top of the wages) |
| A-02 | Job total ≤Rp500.000 | The full value enters escrow up front (1 stage) |
| A-03 | Funding of the next stage | Fully funded into escrow BEFORE that stage is worked; the homeowner may fund several stages at once |
| A-04 | Cash payment | Not the main channel; exception only, with a written warning in the app before the homeowner chooses: "Pembayaran tunai di luar escrow tidak dilindungi — bila terjadi sengketa, platform tidak bisa membantu menagih." (Indonesian UI string) |
| A-05 | Platform fee | 10% of total team wages (worker + helper); paid by the homeowner on top of the wages; worker 0% |
| A-06 | Fee cap | Maximum Rp500.000 per order |
| A-07 | Fee for a new homeowner's first job | 0% (once, for the homeowner's first order) |
| A-08 | (deleted) | — |
| A-09 | Payment Partner | Xendit XenPlatform (split payment + sub-account + programmable escrow balances); alternative DOKU Sub Account (the product name awaits the partner's written confirmation before launch — §3.14) |
| A-10 | Payout | T+1 working day to each person's own account (worker directly, helper directly, platform fee directly); new workers: first disbursement T+2; Phase 1 accepts only QRIS/VA/e-wallets — card payments are not accepted in Phase 1 |
| A-11 | Manual payout review | A new worker's first payout and payouts >Rp5.000.000 are manually reviewed before release |
| A-12 | Disbursement/payout costs | Borne by the platform from the fee; never silently deducted from the worker's wages |
| A-13 | Refund | Made as a new transfer from the platform/Payment Partner account to the homeowner's account; a successful QRIS/VA payment CANNOT be reversed through the payment system; the initial transaction cost is not returned; the refund returns as money, not platform credit |
| A-14 | Refund processing time | Maximum 1×24 hours after the cancellation is confirmed; if the limit is passed, the homeowner receives a status notification + reason |
| A-15 | Gateway cost on refunds | Borne by the platform for cancellations entitled to a full refund |
| A-16 | Chargeback reserve | 0,5% of the fee is set aside as a chargeback reserve (applies if card payments are opened; Phase 1 has no cards — A-10); a false chargeback = account permanently blocked |
| A-17 | (deleted) | — |
| A-18 | Backup Payment Partner | DOKU ready to be activated for payouts if the main Payment Partner is down >24 hours |
| A-19 | Forfeited deposit and ghosting levy | A deposit forfeited as a ghosting/homeowner-cancellation penalty (B-12, B-13, B-15) is split 90% to the harmed team and 10% platform levy (max Rp50.000 per incident); not deducted by gateway costs. Example: forfeited Rp150.000 → platform Rp15.000, team Rp135.000; forfeited Rp200.000 → platform Rp20.000, team Rp180.000. If part of a forfeited deposit returns to the homeowner as a refund, the refund gateway cost is borne by the platform. Payment for work (including auto-completed payout S-11) remains 100% to the worker; other compensation (S-13, S-24, S-27) remains 100% to the worker |
| A-20 | Tax treatment (provisional — tax adviser confirmation) | The VAT treatment of the platform fee and the income-tax treatment of worker/helper payouts follow the applicable rules and are confirmed in writing by a tax adviser before launch; until that confirmation exists, no tax deduction is applied from the fee or from payouts |

### 1.2 Penalties, strikes, and appeals

| # | Item | Final value |
|---|---|---|
| B-01 | Money-penalty base | That day's team wages (worker + helper), not the "job price" |
| B-02 | Worker lateness grace | 60 minutes from the end of the agreed arrival window |
| B-03 | Worker late 1–2 hours (after grace) | 2% of that day's team wages |
| B-04 | Worker late 2–4 hours | 5% of that day's team wages |
| B-05 | Worker late >4 hours | Treated as cancelled: penalty of 10% of that day's team wages + 1 strike |
| B-06 | Penalty reduction for giving notice | The penalty is cut by 50% if the worker gives notice ≥2 hours before the schedule |
| B-07 | Money-penalty cap | Must not exceed the funds still in escrow for that job at the time the offence occurs |
| B-08 | Money-penalty collection | Deducted from the current stage's payout or the next job's payout; if there is no payout to deduct from, the money penalty lapses and only the strike applies |
| B-09 | Worker no-show penalty (no word) | 10% of that day's team wages + 1 strike |
| B-10 | Worker cancels unilaterally | Full refund to the homeowner + 1 strike (no additional money penalty) |
| B-11 | Homeowner cancels >48 hours before the schedule | Free — full refund, gateway cost borne by the platform |
| B-12 | Homeowner cancels 24–48 hours | 50% of 1 day's team wages, maximum Rp100.000; split 90/10 — 90% to the team (split proportionally between worker + helper), 10% platform levy (cap Rp50.000 per incident); platform fee fully returned |
| B-13 | Homeowner cancels <24 hours | 1× 1 day's team wages, maximum Rp200.000; split 90% to the team (proportionally between worker + helper) and 10% platform levy (max Rp50.000 per incident); platform fee fully returned; materials already bought are reimbursed separately per receipt |
| B-14 | Cancellation time boundaries | ">48 hours" = more than 48 hours before the scheduled start; "24–48 hours" = more than 24 hours up to and including 48 hours; "<24 hours" = 24 hours or less (exactly 24 hours falls in the <24 hours tier) |
| B-15 | Arrival fee (homeowner not at the location) | 50% of 1 day's team wages, maximum Rp200.000; paid from escrow; split 90% to the team and 10% platform levy (max Rp50.000 per incident); the remaining deposit is returned to the homeowner |
| B-16 | Waiting timer when the homeowner is absent | The worker waits 30 minutes; the homeowner may extend 1× by 15 minutes via the "15 menit lagi" (Indonesian UI string) phone call in the app; after that the worker may leave |
| B-17 | Homeowner no-show recorded | A homeowner no-show is recorded on the homeowner's profile; 2 no-shows = account restricted |
| B-18 | Strikes | 3 strikes within 90 days = stop receiving jobs until reviewed |
| B-19 | Strike review SLA | Maximum 3 working days; the worker may keep working while an appeal is in progress |
| B-20 | Strike decay | A strike disappears after 90 days with no new violation (rolling) |
| B-21 | Strike recovery | 5 jobs completed without problems erase 1 strike |
| B-22 | Appeals | No limit on new evidence; "silence" does not mean agreement when there is evidence of illness/no signal |
| B-23 | Strikes attach to identity | 1 NIK = 1 worker account; strikes attach to the identity, not the account |
| B-24 | Force majeure | Illness, bereavement, disaster, calamity = no penalty and no strike, for the worker AND the homeowner; evidence that is reasonable for informal workers (not a formal doctor's letter) |
| B-25 | Provoked cancellation | A worker who provokes the homeowner into cancelling = counted as a worker cancellation (full refund + 1 strike) |
| B-26 | Penalties do not stack blindly with strikes | Money penalties and strikes are two different things: late 1–4 hours = money penalty only (no strike); late >4 hours / no-show / unilateral cancellation = money penalty + 1 strike |
| B-27 | Worker cancellation sanction ladder | 1× cancellation: a written warning; 2× cancellations: a ranking demotion (ranking −0,10 for 30 days) + a 3-day limit on taking new jobs; 3× cancellations within 90 days: a 14-day freeze on taking jobs + a review (the B-19 SLA) |
| B-28 | Light strike | Refusal/hold-up after being chosen, before work starts (§3.4): recorded on the worker's history; does not count toward the B-18 three-strike stop; 2 light strikes within 90 days convert to 1 strike; a light strike disappears after 90 days with no new violation |

### 1.3 Timers: inspection, auto-release, warranty

| # | Item | Final value |
|---|---|---|
| C-01 | Inspection period + auto-release (one timer) | Light 24 hours; Medium 48 hours; Heavy 72 hours — starting when the handover is signed |
| C-02 | "Cairkan sekarang" (Indonesian UI string) button | The homeowner may release funds sooner if satisfied |
| C-03 | "Perpanjang inspeksi" (Indonesian UI string) button | The homeowner may extend 1× by 24 hours |
| C-04 | Objections during the inspection period | Photo + reason mandatory; maximum 2 objections per stage; the mediator decides per F-12 (≤3 working days Light/Medium; ≤5 working days Heavy) |
| C-05 | Rework warranty | Light 7 days; Medium 30 days; Heavy 30 days — free rework by the same worker; if the rework is not done, the warranty retention (C-06) returns to the homeowner; beyond that via BPSK/court |
| C-06 | Warranty retention | 10% of team wages is held during the warranty period, released automatically if there is no warranty claim |
| C-07 | Warranty claim window | The same as the warranty period (7/30 days), not 24 hours |
| C-08 | Compensation for property damage | Maximum 1× 1 day's team wages, and no more than Rp500.000 per incident; paid by the worker concerned (deducted from payout/retention); if the worker refuses, the account is frozen and the homeowner is directed to BPSK/court with evidence from the platform. Also applies to damage to the homeowner's tools used by the worker (condition: photos of the tool's condition before and after use) and to property damage caused by electrical work |
| C-09 | Lost goods | NOT compensated by the platform (Rp0); theft procedure in §4.3 |
| C-10 | Warranty per category | Paint 30 days; Ceramics 90 days; Stone 90 days; Wood 60 days; Ceiling 60 days; Odd Jobs (Serabutan) 7 days; Leaks 30 days (latent leak defects in completed work — C-11; leak repair jobs are not offered in Phase 1 — §3.15). If it collides with the per-scale warranty (C-05), the LONGER one applies (provisional — field verification) |
| C-11 | Latent defects | A claim window of 90 days after the warranty period ends (total maximum 120 days from handover — the 120-day cap wins: if the applicable warranty period is more than 30 days, the latent window = 120 days minus that warranty period; e.g. Ceramics/Stone 90 days → latent window 30 days) for defects that could not possibly be seen at handover; claims go through the mediator with a photo + explanation; if proven to be a work defect, the worker reworks (replacement material costs follow §3.12); not from retention and not from the Emergency Fund (provisional — field verification) |
| C-12 | Unsigned handover | This rule is the fallback path for a handover that is NOT signed; if the handover is signed, C-01 applies. The inspection timer starts from the handover photo evidence uploaded by the worker. If the homeowner does not sign, raises no objection, and does not respond within 3 working days, the job completes automatically (the inspection period ending without objection = approval), the payout is released in full, and the homeowner gets 1 strike — per the ghosting-after-handover rule. Funds are released at the LATER of the end of the inspection period (counted from the photo upload) and the end of that 3-working-day silence window |

### 1.4 Rates, transport, minimum price, change orders

| # | Item | Final value |
|---|---|---|
| D-01 | Rate light — Green | 80–120% of the median |
| D-02 | Rate light — Yellow | 70–<80% of the median (the permitted discount band) |
| D-03 | Rate light — Red | <70% of the median: REJECTED by the system |
| D-04 | Rate light — Premium | >120% of the median: permitted, displayed clearly; maximum 200% of the median |
| D-05 | Seed median | The initial median comes from the Wage Supplement until the cell is filled (≥10 transactions and ≥5 workers per cell) |
| D-06 | One price guardrail | Only the rate light applies; there is no ±40% safety range (P10–P90) |
| D-07 | Transport | Rp2.000/km per person per day; free ≤2 km (once per person per day); maximum Rp100.000 per person per day (provisional — field verification) |
| D-08 | Minimum price per order | Rp100.000 |
| D-09 | Change order — de minimis | Additions <Rp50.000 AND <15 minutes: no full procedure; the worker records it in the app, the homeowner approves with 1 tap |
| D-10 | Change order — total cap | Total change orders maximum 50% of the deal price |
| D-11 | Change order — pricing | Calculated by the system from AHSP + rates; AHSP coefficients not yet verified are labelled "belum terverifikasi" (Indonesian UI string) |
| D-12 | Safety change order | A separate type: 72 hours, work pauses temporarily without penalty |
| D-13 | Holiday rate and emergency rate | Public holiday +25%, emergency job +50% of team wages; applies only to the day/hours concerned, not the whole job; displayed separately before booking; if two premiums coincide (e.g. a public holiday that is also an emergency job), only the highest premium applies — premiums do not stack (provisional — field verification) |
| D-14 | Tolls and parking | Petrol is already included in the transport rate; tolls and parking are reimbursed separately with proof (photo of the ticket/receipt) if the route passes a toll road or the location requires paid parking, and it was stated in the Scope before the job |
| D-15 | Re-measurement deviating >10% | The price is recalculated from AHSP; the homeowner may propose a scope reduction; the worker may refuse a reduction that makes the work unviable; if there is no agreement, the job is cancelled without penalty + deposit back (minus the survey if already performed) (provisional — field verification) |
| D-16 | Helper wages — regional floor | Helper wages = the maximum of (65% of the worker's wages, the lower bound of the regional range) and ≤85% of the worker's wages; if the regional range lower bound exceeds 85% of the worker's wages, the lower bound wins — the 85% cap is suspended for that job; the Bandung range lower bound is Rp110.000/day (provisional — field verification) |

### 1.5 Supply, ranking, and "Saya bisa" (Indonesian UI string)

| # | Item | Final value |
|---|---|---|
| E-01 | Supply quota | Maximum 10 active workers per category per subdistrict (kecamatan) |
| E-02 | Definition of "active" | Verified account + open calendar + ≥1 job completed in the last 90 ACTIVE CALENDAR days (Leave/Mudik days do not count — E-03), or joined <90 active calendar days ago |
| E-03 | Eviction from the quota | 0 jobs in 90 ACTIVE CALENDAR days = out of the quota; the place is opened to the waitlist. Days marked Leave/Mudik (homecoming leave) do not count toward those 90 days |
| E-04 | Waitlist | Visible queue + reopening date + notification when opened |
| E-05 | Registration-closing trigger | Offers/jobs >4 for 2 consecutive weeks |
| E-06 | Registration-opening trigger | Match rate >80% OR offers/jobs <1 for 2 consecutive weeks |
| E-07 | "Saya bisa" (Indonesian UI string) limit | 10 per day; 1 slot per package (not per sub-job) |
| E-08 | Withdrawing "Saya bisa" (Indonesian UI string) before being chosen | Free, no penalty |
| E-09 | Repeatedly cancelled "Saya bisa" (Indonesian UI string) | Lowers P(accept) |
| E-10 | Maximum candidates displayed per job | 5 (1 "Disarankan" (Indonesian UI string) + 1 exploration slot at position 3). The exploration worker is the eligible candidate with the fewest completed jobs on the platform (ties broken by longest time since their last job); a worker stops being an exploration candidate after 5 completed jobs. If fewer than 3 candidates are displayed, or no exploration candidate is among them, the exploration slot lapses and positions are filled by score order |
| E-11 | Ranking weights | 0,30×P(accept) + 0,25×P(complete) + 0,15×Quality + 0,15×Proximity (ETA) + 0,10×Response + 0,05×FairPrice; the score is capped at a maximum of 1,0. All components are scaled 0–1: Quality = (the E-14 Bayesian rating − 1) ÷ 4; FairPrice = min(1, total compensation ÷ median) (AD-06); P(accept), P(complete), Proximity, and Response are 0–1 indices |
| E-12 | New worker starting values | P(accept)=0,5; P(complete)=0,5; Quality: prior rating 3,5 → normalised (3,5 − 1) ÷ 4 = 0,625; Response=0,5; Proximity from location; FairPrice from the total compensation (AD-06) |
| E-13 | P(accept)/P(complete) per scale | Separated per scale (Light/Medium/Heavy) |
| E-14 | Bayesian rating | (sum of stars + 3,5×5) / (number of reviews + 5) |
| E-15 | Ranking boosts/penalties | Idle worker +0,10; busy worker −0,05; must not make the score pass 1,0. Idle = AVAILABLE (JK-04) with no job in progress; busy = WORKING (JK-04) or already holding the F-05 daily maximum of jobs |
| E-16 | Rejecting an unsuitable job | Pressing "Tidak cocok" (Indonesian UI string) (with a reason: distance, skill, schedule) does NOT lower P(accept) |
| E-17 | Collusion cap | A maximum of 3 jobs between the same homeowner–worker pair within 90 days count toward the rating; beyond that they add no rating |
| E-18 | Job Perdana (First Job) | The first ≤5 jobs, total ≤Rp500.000 per job, "Job Perdana" (Indonesian UI string) label, supervised; only for genuinely new workers (no portfolio/references) |
| E-19 | Completed jobs counted | Per order, not per sub-job (1 package = 1 "completed job") |
| E-20 | First region | Kota Bandung; dense seeding in Babakan Ciparay + neighbouring subdistricts (one cluster), then expanding within plate D |
| E-21 | Cumulative deposit per address | The system sums the value of all ACTIVE jobs at the same address for the anti-splitting threshold; if the total of active jobs is >Rp500.000, those active jobs are treated as one package for the deposit (40% of the total of active jobs, the Rp1.500.000 cap applies cumulatively) and for the Renovation survey threshold. Jobs already completed and already paid do NOT enter the deposit base |
| E-22 | Leaderboard T1 requirement | ≥5 jobs completed with ≥3 different parties (different homeowners) within 90 days; gaming patterns (the same pair repeating, consecutive micro jobs, mass "Saya bisa" (Indonesian UI string)) add no leaderboard score + a human review flag |
| E-23 | One label, one position | One worker = one label, one position; if an exploration worker (E-10) also has the highest score, they only get the "Disarankan" (Indonesian UI string) label (position 1); the exploration slot at position 3 is given to the next exploration worker (E-10) |
| E-24 | Multi-talent — sub limits | If another worker is available for that sub, the lead worker may take a maximum of 2 subs; if no other worker is available, they may take all. A backup per sub is appointed automatically by the system at booking from the Pool/next-ranked worker; the backup's name is visible to both parties |
| E-25 | Leaderboard | Weights: quality 30%, punctuality 20%, price honesty 20%, warranty-disputes 15%, responsiveness 15%. A rolling 90-day window, from verified transactions only. A new worker starts at a score of 50 (label "Tukang Baru" (Indonesian UI string)). The leaderboard is SEPARATE from the profile: the profile shows only the badge + review rating |

### 1.6 Helpers, availability, and miscellaneous

| # | Item | Final value |
|---|---|---|
| F-01 | Helper wages | 65–85% of the worker's wages; enforced by the system (helper rates below 65% are rejected); exception: if the regional range lower bound (D-16) exceeds 85% of the worker's wages, the regional lower bound applies |
| F-02 | Tier 0 helper cap | Maximum 3 consecutive working days OR Rp500.000 total per order, whichever comes first; after that they must move up to Tier 1 (WhatsApp) or Tier 2 (full account) |
| F-03 | Helper wage confirmation | Via an automated phone call to the helper's own number (not WhatsApp, which the worker could act on their behalf); if no confirmation within 48 hours, the funds are held → mediation. Helper wages never transit through the worker's hands |
| F-04 | Lead worker penalties vs the helper sub-escrow | A lead worker's penalty does NOT deduct from the helper's sub-escrow |
| F-05 | Job limit per worker | 1 main job + 1 Light job (bookable in advance while the main job runs) if the first job finishes before 14.00 + a 1-hour buffer + total ≤8 hours/day |
| F-06 | Definition of 1 job | 1 job = 1 order (not 1 calendar day); a multi-day job = 1 job for its duration; atomic locking when the deposit is paid |
| F-07 | Booking expiry | If the deposit is not paid within 24 hours, the booking is automatically cancelled + the worker's calendar is released |
| F-08 | Default working days | Monday–Saturday; the worker sets their own unavailable dates |
| F-09 | Survey cost | Rp50.000 for every mandatory survey (the Renovation survey and any survey triggered by a "Tidak tahu" (Indonesian UI string) answer — §3.1); paid by the homeowner up front; deducted from the job price if it proceeds; if the survey finds the work must be referred (e.g. a load-bearing wall), the survey cost is still paid — the app states this BEFORE the survey is ordered (provisional — field verification) |
| F-10 | Offer acceptance deadline | 24 hours (price offers and auto-match) |
| F-11 | Mediation — response | ≤1 working day |
| F-12 | Mediation — decision | ≤3 working days (Light/Medium); ≤5 working days (Heavy) |
| F-13 | Dispute appeal | 1× within 3 working days |
| F-14 | BPSK (consumer dispute body) | Free, ≤21 working days |
| F-15 | Small-claims suit | ≤Rp500.000.000, ≤25 working days |
| F-16 | Third-party arbiter | For disputes >Rp1.000.000 — reviewed after Kiroween |
| F-17 | Support | Service hours 08.00–20.00 WIB every day (chat + tickets); a 24-hour emergency phone only for safety/crime incidents, not money disputes; general response SLA ≤4 working hours; the dispute SLA remains 1 day (F-11); an in-app help centre/FAQ (provisional — field verification) |
| F-18 | Failed payout transfer | The funds return to escrow (status returns to HELD with the reason "payout gagal" (Indonesian UI string)) + a "perbarui rekening" (Indonesian UI string) notification + 1× automatic retry after the account is updated (max 3 working days); if not updated within 3 working days, the funds are held and the worker is contacted proactively (by phone) |
| F-19 | Number change and account recovery | Number change: OTP of the old number → OTP of the new number → a 24-hour hold (cannot release escrow/change payout). Old number lost: recovery via support — old number + KTP (KTP photo + selfie) + 1 security question, human verification ≤3 working days, new number active + a 24-hour hold; during recovery payout/retention are HELD |
| F-20 | E-wallet payout | E-wallets (DANA/OVO/GoPay) are accepted as payout accounts — the e-wallet name must match the KTP; if the person has neither a bank account nor an e-wallet, the payout is held in escrow until one is registered (max 30 days, then a human contacts them); cash is NOT used for payouts |
| F-21 | Photos and photo retention | Maximum 10 photos per stage + 5 receipt photos; photos are retained until the applicable warranty period + the latent-defect window have ended (a total maximum of 120 days from the handover, C-11) + 30 days — i.e. a maximum of 150 days after the handover (then deleted, except photos that are dispute evidence — kept until the dispute is resolved + 30 days); job photos do NOT automatically become portfolio — needs the homeowner's permission via the "Izinkan jadi portofolio" (Indonesian UI string) button (default NO) |
| F-22 | Favourites | A heart button on the worker card, a favourites list in Account, favourites appear first in search (in ranking order among favourites) |
| F-23 | Homeowner behaviour history | The ownerRating field (objective behaviour data: cancellations, no-shows, on-time payment) is stored; the "Sering membatalkan" (Indonesian UI string) label appears on the homeowner's card if they cancel >2× within 90 days (a neutral fact, no red colour) |
| F-24 | Identity verification for large-job homeowners | Jobs above Rp5.000.000 require the homeowner to complete additional identity verification (KTP, 1× per account lifetime) before booking; below that, phone + OTP is enough (provisional — field verification) |
| F-25 | Offline mode | Offline actions (check-in, photos, messages, confirmations) are stored in the device queue and sent automatically when the signal returns, with the original timestamp + the label "dikirim terlambat — [waktu kirim]" (Indonesian UI string); if two actions conflict, the first one sent wins — EXCEPT presence facts (check-in): a check-in is decided from its ORIGINAL timestamp, so a check-in recorded on time on the device still applies even if it is sent late; money actions (release, pay, approve payout) CANNOT be created offline; expired actions are rejected with a notification |
| F-26 | Language in chat | No automatic translation; bilingual ID+EN quick replies are available; workers/homeowners may write in any language; mediators use Indonesian |
| F-27 | Two-way wage transparency | Full two-way transparency: the worker sees the helper's nominal wage, and the helper sees the worker's nominal wage (complements F-03 and §3.6) |

### 1.7 Borongan (fixed-price contract) Final Numbers

| # | Item | Final value |
|---|---|---|
| G-01 | Payment system | Daily OR Borongan — chosen by the homeowner per job/sub-job on the posting screen |
| G-02 | Borongan types | Labour-only borongan (the homeowner buys the materials) OR full borongan (the worker buys the materials, receipts verified) |
| G-03 | Borongan price | AHSP (volume × unit price per m²/unit) + transport + a fee of 10% of team wages; a breakdown per person and per component MUST be displayed; there is no "lump-sum borongan price" |
| G-04 | Borongan deal price | LOCKED at booking; does not change because the work overruns |
| G-05 | Borongan down payment (DP) | 40% of the total order value (team wages + materials passing through escrow; the platform fee is not included — A-01); max Rp1.500.000 |
| G-06 | Termin (= stage) | The borongan price is split per stage; each stage is fully funded into escrow BEFORE that stage is worked; the homeowner may fund several stages at once |
| G-07 | Materials money | Materials money is not released in cash to the worker. Material purchases follow the Three Materials Channels (§3.19): Channel A Homeowner Buys It Themselves, Channel B Platform Pays the Store, Channel C reimbursement as an exception |
| G-08 | Receipt verification | The receipt (a photo of the receipt from the app) + a photo of the materials on site are approved before materials funds are released (BH-30); a receipt-vs-estimate difference follows the 10% tolerance (BH-05); >10% needs the homeowner's approval |
| G-09 | Material price increases (full borongan) | The worker bears up to 10% of the TOTAL agreed material price; beyond that it goes through a change order (escrow is topped up before the purchase) |
| G-10 | Material price increases (labour-only borongan) | The homeowner bears 100% |
| G-11 | Borongan overrun penalty | 0,5% of the borongan price per calendar day of lateness, after a grace of 1 day; cap 5% of the borongan price; deducted from the final termin payout; only if the lateness is the worker's fault |
| G-12 | Extra-day wages when overrunning | Rp0 from the homeowner — fixed price; the worker works extra without extra pay. Exception: the helper is still paid per extra day out of the lead worker's payout (the G-15 floor is enforced for those extra days) |
| G-13 | Borongan change orders | The price is calculated by the system from AHSP (volume × unit price); escrow is topped up BEFORE the extra work starts; total change orders max 50% of the deal price; de minimis <Rp50.000 AND <15 minutes |
| G-14 | Worker absconds (borongan) | Refund of the unfinished stage portion (measured by verified sub-tasks) + materials on site belong to the homeowner + the retention of the abandoned work is forfeited (returns to the homeowner if there is no claim within 30 days) + 1 strike + account restricted until reviewed |
| G-15 | Helper wages in borongan | A separate line in the borongan price breakdown; a sub-escrow per person; payout directly to the helper's account; the 65–85% floor is enforced; the lead worker/borongan lead is FORBIDDEN from taking a cut of the helper's wages |
| G-16 | Overrun penalty vs helpers | The overrun penalty is deducted from the lead worker/borongan lead's payout, NOT from the helper's sub-escrow |
| G-17 | Borongan rate light | The borongan median per m²/unit for that type of work (the index cells distinguish daily/borongan); the same bands: Green 80–120%, Yellow 70–<80%, Red <70% rejected, Premium >120% max 200% |
| G-18 | Platform bridging of materials | FORBIDDEN — the platform does not lend/advance money to buy materials |
| G-19 | Borongan per sub-job (Renovation) | Each sub-job has its own borongan/daily price, its own termin, and funds are released per completed sub-job |
| G-20 | Fast money — the fastest path | Stage finished → the homeowner presses "Cairkan sekarang" (Indonesian UI string) → payout T+1 working day; if the homeowner stays silent → auto-release at the end of the inspection period + T+1 (+ 1 homeowner strike per S-11) |

### 1.8 Plate-based geography

| # | Item | Final value |
|---|---|---|
| H-01 | Operating unit = one plate code | One plate = one operating region: quota, waitlist, metrics, and seeding are calculated per plate |
| H-02 | Core cluster seeding | 20–50 workers per core cluster (1 dense subdistrict + neighbouring subdistricts), the first 2–3 categories (Repairs + Finishing first, per K-3) |
| H-03 | Expansion within a plate | If the match rate is >80% OR offers/jobs <1 for 2 consecutive weeks (the E-06 opening trigger) → open the next regency in the same plate |
| H-04 | Moving to the next plate | If all running core clusters in the plate have reached quota + an active waitlist, AND the match rate is >80% for 2 consecutive weeks → open the next plate in the order of §4 |
| H-05 | Quota per subdistrict | 10 active workers per category per subdistrict (E-01) applies per subdistrict within the plate |
| H-06 | Plate B split | Plate B is split into 4 operating sub-regions: DKI Jakarta; Bekasi (City+Regency); Depok; Greater Tangerang (Tangerang City + Tangerang Regency + South Tangerang) |
| H-07 | Metro Surabaya = L + W | L (Surabaya City) + W (Gresik + Sidoarjo) are combined as one operating region |
| H-08 | Tangerang Regency split | Workers in Tangerang Regency are registered by their subdistrict of domicile into the Greater Tangerang sub-region (H-06) — including Balaraja and Kelapa Dua — not by their vehicle plate (a vehicle plate is not the main proof of domicile, §3.18) |
| H-09 | Expansion order | The first 8 plates: D → K → F → Z → B → H → AB → T; after that E, G, R, AA, AD, then East Java. The core corridor of plate K = Kudus–Jepara–Pati |
| H-10 | Ban on opening new plates | A new plate is not opened before the running plate meets H-04 |

### 1.9 The Three Materials Channels, receipts, and reimbursement

| # | Item | Final value |
|---|---|---|
| BH-01 | Three Materials Channels | Channel A Homeowner Buys It Themselves, Channel B Platform Pays the Store, Channel C reimbursement as an exception. Materials money is never released in cash to the worker. |
| BH-02 | Default channel per payment system | Channel A = the daily default; Channel B = the full-borongan default, and the daily default if the homeowner states they cannot shop themselves; Channel C only if A and B are impossible. The system recommends this channel on the posting screen; the homeowner may still choose another before the Scope is locked. |
| BH-03 | Materials and the deposit | Channel A materials do not enter the deposit and do not enter escrow at all; Channel B materials enter stage-1 escrow; Channel C materials are NOT pre-funded — they are funded via a change-order top-up when the finding occurs (BH-19/BH-24); the deposit is calculated as 40% of the total order value (team wages + materials passing through escrow) — the platform fee is not included in the total (A-01). |
| BH-04 | Channel B pays the store | Escrow pays the store directly (transfer/QRIS from the holding account). The store confirms the handover (a digital receipt/photo); the worker only collects the goods with identity + a photo of the materials on site. One-time shopping codes are postponed until a partner-store network exists (Phase 2). |
| BH-05 | Receipt-vs-estimate price tolerance | A difference of ≤10% from the estimate/range is accepted automatically; >10% needs the homeowner's approval (with a photo of the store price); below the estimate, the difference returns to the homeowner. Applies to all channels EXCEPT full borongan — material price increases in full borongan follow G-09 (the worker bears up to 10% of the total material price). |
| BH-06 | Channel C trusted tier | ≥5 jobs completed + rating ≥4,0 + 0 strikes within 90 days (provisional — field verification). |
| BH-07 | Maximum reimbursement per disbursement | Rp250.000 per disbursement; one disbursement = one specific shopping list (provisional — field verification). |
| BH-08 | Chain verification + 12-hour auto-approve | The next disbursement (reimbursement) only after the previous receipt + photo are verified; a receipt not uploaded within 24 hours → the job is frozen + the homeowner is notified + a report button; if the homeowner stays silent for 12 hours after the receipt is uploaded, the receipt is deemed approved. |
| BH-09 | Emergency Fund and cash advances | The Emergency Fund does not cover cash-advance fraud (Rp0). |
| BH-10 | Mandatory basic hand tools | The worker must own the basic hand tools for a trade to take jobs in that trade; for Ceilings, temporarily the General list + drill + waterpass/laser level + small ladder/scaffolding is used (provisional — field verification). |
| BH-11 | Tool verification | Declaration + a photo of the tools per trade at onboarding. No routine check-in photos, no homeowner confirmation as a gate, no public "came without tools" tag. Violations are handled via BH-12 and written reviews. |
| BH-12 | Worker arrives without tools | The first incident = free cancellation + the system finds a replacement + a written warning, no strike and no wages for that day (no additional money penalty); a repeat within 90 days = 1 strike + no wages for that day. Condition: the tools needed must be written explicitly in the Scope — if not written, there is no sanction. |
| BH-13 | PPE | Basic PPE (gloves, mask, safety glasses) belongs to the worker and must be worn; a helmet + safety shoes are mandatory for risky work, bought by the worker themselves; the platform provides no kit (no subsidy, instalments, or rental). The platform provides a PPE list per risk level + price-reference stores as a suggestion. The worker may refuse a risky job if they do not yet have a helmet/shoes, without an unsuitable-rejection penalty. |
| BH-14 | Materials transport | Materials transport is a separate cost line; by default the homeowner pays, with the store's free-delivery thresholds applying first (Mitra10 min Rp3.000.000/radius 25 km; Lamoza free ≤5 km; Klopmart free min Rp500.000 for Jabodetabek). If the worker transports, the delivery cost is reimbursed separately on proof, not as part of the wages. |
| BH-15 | Risk of storing materials on site | The homeowner's risk, except for proven worker negligence by photo — if proven, compensation follows C-08. Theft without proof of worker negligence follows the theft procedure of §4.3 and is not compensated by the platform. |
| BH-16 | Leftover materials | In full borongan, leftover materials belong to the worker, unless the Scope states otherwise. In daily and labour-only borongan, leftover materials belong to whoever paid (generally the homeowner). The handover of leftover materials is recorded in the app when the job finishes. |
| BH-17 | Debris removal | Initial benchmark Rp300.000/trip (Bandung); the price used is the local vendor's price with proof, if it differs from the benchmark. "Buang puing termasuk/tidak" (Indonesian UI string) must be explicit in the Scope (provisional — field verification). |
| BH-18 | Material price estimate validity | 7 days. After 7 days the price is recalculated; a rise of >10% → the homeowner re-approves before booking. |
| BH-19 | Channel C as an exception | Channel C only if: (a) there is an unexpected finding in the field that needs additional material, AND (b) the amount is under the cap (BH-07/BH-21), AND (c) the worker meets the trusted tier (BH-06). What can be predicted in the initial estimate goes to Channel A/B. Channel C is not offered if the conditions are not met — its button does not appear. |
| BH-20 | Homeowner approval before shopping | Homeowner approval BEFORE shopping is mandatory (the list + price estimate are submitted in the app); if the homeowner stays silent for 12 hours, it is approved automatically (K-6). Without this approval, the receipt is not reimbursed no matter the amount. |
| BH-21 | Channel C daily cap | Max Rp250.000/disbursement AND max Rp500.000/day/worker (all jobs combined). Above the cap: escalation to a human, not automatic approval (provisional — field verification). |
| BH-22 | Channel C evidence package | 2 photos from inside the app (receipt + the goods on site, brand/series/quantity visible) + automatic recalculation (BH-34) + the receipt registry (BH-35). A 3rd photo (the goods after installation) is mandatory at the stage handover; if the goods are absent/different at handover, the reimbursement already disbursed is deducted from that stage's payout (with the rebuttal path of BH-26). Gallery photos are not accepted; server-side timestamps. |
| BH-23 | Receipt price cross-check | A receipt whose difference is >20% above a partner store's reference price is flagged for human review before the reimbursement is disbursed. Applies after partner-store reference prices are available; before that, the 10% tolerance vs the estimate applies (BH-05) (provisional — field verification). |
| BH-24 | Channel C is reimbursement | The worker fronts the money themselves first (max Rp250.000/disbursement), shops after the homeowner's approval (BH-20), uploads the evidence package (BH-22); funds are released from escrow only after the receipt passes the checks (automatic recalculation + receipt registry + price cross-check + approval/12-hour auto-approve). There is no Channel C cash advance in any form. A worker who cannot front the money files a one-tap channel switch to Channel A (the homeowner pays the store directly) or Channel B (the platform pays the store). |
| BH-25 | Random receipt audits | 10% of Channel C receipts per week, checked by a human against reference prices; for selected samples, confirmation to the store by phone (was receipt number X for amount Y really issued that day?). |
| BH-26 | Consequences of receipt violations | A receipt that fails → the reimbursement is not disbursed + a written warning; if a reimbursement was already disbursed and is later proven false in an audit, the difference is deducted from the next wage payout. A repeat → tier demotion (loss of Channel C access) + 1 strike. Proven to have received reimbursement but not bought the materials / a fake receipt → account permanently closed. Rebuttal path: the worker may rebut within 3 working days with evidence (the original receipt / store confirmation); while a rebuttal is in progress, the strike is postponed but the reimbursement stays held; the mediator decides within ≤3 working days. |
| BH-27 | What is not built now | Not built now: receipt OCR, 100% human receipt verification, and store-locked vouchers/QR. Built now: 100% automatic recalculation (BH-34), the receipt-number registry (BH-35), reference-price cross-checks (BH-23), 10% random audits (BH-25). Store-locked vouchers/QR become the evolution of Channel B in Phase 2, after a partner-store network exists. |
| BH-28 | Binding Materials Specification | Every material item must state: tier + brand + series/type + colour/colour code + quantity + estimated unit price + reference store. Material substitutions only via a materials change order (the homeowner's written approval). |
| BH-29 | Valid receipt conditions | A receipt is invalid if it has no store name, no date, or suspicious crossings-out; it must be accompanied by a photo of the materials on site (brand/series/quantity visible). A small store without a stamp is still valid if the receipt bears the store name + date + quantity — if in doubt, verification by phone to the store, not automatic rejection. |
| BH-30 | The unverified portion of materials does not disburse | Materials funds stay in escrow until the receipt + photo are approved, or return to the homeowner if the job is cancelled. |
| BH-31 | Heavy machinery / special tools in the Scope | Per job one of these must be written: (a) the worker brings it, (b) the homeowner provides/rents it, (c) rented through the app as a separate cost line. No silent assumptions. |
| BH-32 | Debris removal explicit | "Buang puing termasuk/tidak" (Indonesian UI string) must be written in the Scope; if included, there is a cost line per trip/m³; B3 waste (paint cans, thinner, asbestos) must be separated. |
| BH-33 | Material defects — three paths | (i) Store defect → return within 1–2×24 hours following the store's policy; (ii) factory defect → factory warranty; (iii) damage from wrong installation → the worker's responsibility (free rework within warranty). |
| BH-34 | Automatic recalculation of the receipt total (a format/consistency check) | Receipt lines are keyed in by the worker from the paper receipt (OCR is not built — BH-27). The system recalculates the total from price × quantity per line; a total that does not add up = the receipt is automatically rejected. This check proves arithmetic and data consistency, NOT the receipt's authenticity — authenticity is judged via BH-23, BH-25, and BH-26. |
| BH-35 | Receipt-number registry | Every receipt number is recorded (store + number + date + amount); the same number on two jobs = automatically rejected + an audit flag. A small-store receipt without a sequence number is not automatically rejected — it is flagged for human review. This registry is a consistency check (duplication and data completeness), NOT proof of a receipt's authenticity — authenticity is judged via BH-23, BH-25, and BH-26. |

### 1.10 Shopping List and Price Ranges

| # | Item | Final value |
|---|---|---|
| DB-01 | Shopping List system | The shopping list is suggested from AHSP × Taxonomy; the homeowner chooses the tier/brand, the worker consults (complete/add/remove), locked as the Materials Specification. Launch Paint first (20 work items fully mapped); other trades are opened one by one after their mapping is complete (order: Stone → Wood → Ceramics → Ceiling → Odd Jobs). Until a trade is mapped, that trade is not opened in the app — there is no manual mode as a shortcut. The Shopping List trade open at launch: Paint. Certified exception: the Tier 2 Certified Electricity category (EL-01) opens in Phase 1 outside this Shopping List mapping gate. |
| DB-02 | Price sampling per city | Sampling is done when a city is opened, following the expansion order D → K → F → Z → B → H → AB → T; Bandung first. A city with no samples at all (0 samples) uses the national range widened +10% on both sides + the label "belum ada data kota ini" (Indonesian UI string) (a city with 1–2 samples follows DB-07). |
| DB-03 | Masking tape and protective plastic | Stay on the default list with the status "data tipis" (Indonesian UI string) + a clear label; sampled at the first monthly refresh. |
| DB-04 | Colour price additions (tinting) | Display the note "+Rp0–30.000/kaleng tergantung warna" (Indonesian UI string) as a temporary figure; sample coloured vs white paint at the same store at the first monthly refresh, then set the figure (provisional — field verification). |
| DB-05 | Monthly price refresh | The platform's internal ops team, monthly at the start of the month (Mitra10/monotaro/Tokopedia + the quarterly BPS index); a platform operating cost, borne from the 10% fee — not deducted from the worker's wages, not billed separately to the homeowner. After ≥10 verified receipts for one material in one city, receipts become the primary source for that range (with human verification of the sample). |
| DB-06 | Price honesty principle | The system never displays a single "current" price; what is displayed is always a range (min–max) + a city label + the sample date + the source + the warning "harga dapat berubah — konfirmasi ke toko" (Indonesian UI string) + the 7-day estimate validity (BH-18). |
| DB-07 | Range width and "data tipis" (Indonesian UI string) | If the price range width is >40% → mark "data tipis" (Indonesian UI string) + the warning "harga bervariasi lebar — konfirmasi ke toko" (Indonesian UI string). If samples are 1–2 → "data tipis" (Indonesian UI string) status, the range from the nearest city + a clear label (0 samples follows DB-02: the national range). The national range (a city without samples) is widened +10% on both sides. |
| DB-08 | Comparable prices (VAT) | Prices that exclude VAT are adjusted to VAT-inclusive prices before entering the range. The applicable VAT rate is confirmed from an official source at implementation. |

---

### 1.11 Suguhan (meal money + cigarettes)

| # | Item | Final value |
|---|---|---|
| SG-01 | Suguhan mode | The homeowner chooses one mode at posting (A Sediakan Sendiri (Provide It Themselves) = default, B Uang Suguhan (Suguhan Money) — paid by the homeowner through escrow as a separate line: not wages, not charged the fee, no cash on site, C Tidak Ada (None)); the choice is locked in the Scope and visible to the worker before "Saya bisa" (Indonesian UI string). Borongan: there is no suguhan line (consumption is already included in the contract price). |
| SG-02 | Mode B Suguhan Money per city per pattern | See the price table below. All figures (provisional — field verification). |
| SG-03 | Mode A contents | Default = Pattern A: 1× meal (lunch) + 2× coffee/tea + 2× snacks (morning ~10.00 & afternoon ~15.00) + unlimited drinking water per person per day. Pattern B = an explicit choice in the Scope: 2× meals + 2× coffee/tea + 1× snack + unlimited water. Cigarettes 1 pack/person/day in Mode A only if the homeowner chooses to include them (checkbox). These minimum contents are binding and displayed on the job card. |
| SG-04 | Half-day jobs (<4 hours) | Mode A half day: coffee/tea + 1× snack + water, no lunch. Mode B half day: half the rate of that city's pattern (Pattern A or B per the homeowner's choice). Drinking water remains available. |
| SG-05 | Line name and optional cigarettes | The cost line name = "Suguhan" (Indonesian UI string). Variant sub-labels: "Lengkap (termasuk rokok)" (Indonesian UI string) and "Tanpa Rokok" (Indonesian UI string). Cigarettes are always optional, never mandatory — the homeowner is never obliged to provide cigarettes. |
| SG-06 | Suguhan is not wages | Suguhan is not wages: it does not enter the rate light's BLOCKING test (the blocking test is computed from cash wages alone — AD-01); the band label is still computed from total compensation including the suguhan value (AD-02); it is not charged the 10% platform fee; it does not enter the deposit. Deposit = 40% of the total order value (team wages + materials passing through escrow); the platform fee is not included in the total — it is paid by the homeowner on top of the total (A-01). |
| SG-07 | Enforcement of Mode A/B | The worker marks it in the app. 1× = a reminder to the homeowner. Repeated = affects the homeowner's history and counts as an S-24 violation (1 strike). A mode change mid-job needs both parties' agreement. Mode C: the worker may not demand suguhan in the middle of work. |
| SG-08 | 0× and 3× variants | 0× = Mode C. 3× = a formula: that city's Pattern B figure + 1 meal portion (that city's mid value). There is no 3× figures table in Phase 1. |
| SG-09 | Drinking water | Drinking water is always available on site — a baseline, not negotiable. Drinking water is not part of the package that Mode C can opt out of. |
| SG-10 | The estimate displays the total | Mode A: an estimate; Mode B: an exact amount; Mode C: Rp0 + the note "tukang dapat meminta upah lebih tinggi" (Indonesian UI string). |
| SG-11 | Total on the job card | The "Saya bisa" (Indonesian UI string) card displays three lines: Upah (Wages) RpX + Suguhan ±RpY = Total ±RpZ/day, with the mode label ("Disediakan" / "+Rp[the Mode B value for that job's city and pattern from the SG-02 table]" / "— Tidak ada") (Indonesian UI strings). If Mode A, display the promised minimum contents standard (SG-03). |
| SG-12 | Toilet access | The homeowner must provide toilet access during working hours. If the house has no usable toilet, that must be stated in the posting before the worker accepts the job. |

**Mode B Suguhan Money per city per pattern (per person per day) — all figures (provisional — field verification):**

| City | Pattern A Complete | Pattern A No Cigarettes | Pattern B Complete | Pattern B No Cigarettes |
|---|---|---|---|---|
| Bandung | Rp60.000 | Rp35.000 | Rp65.000 | Rp40.000 |
| Jakarta | Rp70.000 | Rp45.000 | Rp80.000 | Rp55.000 |
| Semarang | Rp55.000 | Rp30.000 | Rp60.000 | Rp35.000 |
| Yogyakarta | Rp55.000 | Rp30.000 | Rp60.000 | Rp35.000 |
| Surabaya | Rp60.000 | Rp35.000 | Rp65.000 | Rp40.000 |
| K corridor (Kudus–Jepara–Pati) | not yet sampled | not yet sampled | not yet sampled | not yet sampled |

Pattern A (1× lunch) is the default; Pattern B (2× meals) is an explicit choice. The K corridor figures are sampled when plate K opens, following DB-02.

### 1.12 Total Fairness

| # | Item | Final value |
|---|---|---|
| AD-01 | Double floor | Cash wages <Rp98.000/day (70% of the applicable cell median; seed median Rp140.000) = Red, blocked by the system — whatever the suguhan mode. Suguhan can never "rescue" wages below the cash floor. |
| AD-02 | Band label from the total | The band label the worker sees is calculated from total compensation (wages + suguhan value). The Mode A value for this calculation = the Mode B figure of the same pattern in that city (SG-02). |
| AD-03 | Mode C penalty | Mode C jobs must pay Rp50.000/day more to enter the same band: Green Mode C = Rp162.000–218.000; Yellow Mode C = Rp148.000–<162.000; Red Mode C = <Rp148.000 blocked (the Rp50.000 figure is provisional — field verification; the penalty structure is final). |
| AD-04 | Label increase cap | Suguhan can only raise the label by a maximum of one tier (Yellow → Green). Red remains blocked by AD-01. |
| AD-05 | Total on the job card | The job card displays total compensation — see SG-11. |
| AD-06 | FairPrice from the total | The FairPrice component (weight 0,05) is calculated from the ratio of the total to the median (total ÷ the applicable cell median — seed Rp140.000, replaced per D-05 once the cell is filled). The weight is not raised. |
| AD-07 | Mode C rejection protection | A rejection is not counted in P(accept) if the job total is <Rp112.000/day (80% of the median), OR a job below the "Total minimum saya" (Indonesian UI string) the worker set themselves (default Rp112.000, adjustable Rp98.000–Rp168.000). Protected rejections are recorded separately ("Tolak terlindungi" (Indonesian UI string)), do not enter the P(accept) numerator/denominator, and are not visible to the homeowner. Max 5 protected rejections/day; if within 30 days a worker rejects >80% of the jobs offered to them (min 10 offers), the protection is deactivated for 14 days + a notification; the protection does not apply to cancellations after a job is accepted (the 5/day cap and the 80%/30-day figures are provisional — field verification). |
| AD-08 | Contents standard and confirmation | The Mode A minimum contents = the SG-03 contents. The standard is written in the Scope and displayed on the job card. After the work, the worker confirms "suguhan sesuai janji" (Indonesian UI string) (yes/no, as a fact, not stars). |
| AD-09 | Homeowner mode history | The homeowner's mode history as a neutral fact on the job card ("8 dari 10 pekerjaan terakhir menyediakan makan" / "biasanya Tidak Ada") (Indonesian UI strings) — no stars, no negative label, no red colour. |
| AD-10 | "Pemilik Unggulan" (Indonesian UI string) badge | A badge if the threshold is met: ≥80% of the last 10 jobs (min 5 jobs) provide Mode A/B + cancellations ≤1 within 90 days + no mediator decision against the homeowner on payment within 90 days + no active behaviour sanction (threshold provisional — field verification). The Homeowner Assessment (AD-12) becomes one input to this threshold. |
| AD-11 | Mode C factual nudge | When the homeowner chooses Mode C, display a factual nudge ("Tukang melihat pekerjaan ini total Rp112.000/hari. Pekerjaan sejenis dengan makan siang biasanya total Rp147.000–177.000 (upah Rp112.000 + suguhan Mode B Bandung Rp35.000–65.000 dari SG-02) — pekerjaan ini mungkin lebih lama mendapat tukang.") (Indonesian UI string). Mode A remains the default. |
| AD-12 | Phase 1 Homeowner Assessment (facts, not stars) | The Homeowner Assessment is present in Phase 1 in the form of facts, not stars. The worker fills it in after the job is finished/cancelled, optional, with no penalty for not filling it in: (a) automatic from system data — paid on time (yes/no, from escrow timestamps), cancellations/no-shows within 90 days (count), suguhan as promised (yes/no, the AD-08 confirmation); (b) asked of the worker (yes/no): clear communication? polite behaviour?; (c) an optional short text review (max 140 characters), moderated — forbidden from containing SARA (ethnicity, religion, race, inter-group) content, threats, or judgements based on gender/religion/ethnicity. Simultaneous disclosure: both parties' assessments stay hidden until both have submitted, or until 48 hours; if one party does not submit within 48 hours, the other party's assessment is published on its own. What the worker sees before accepting a job: neutral facts ("8 dari 10 pekerjaan terakhir menyediakan makan", "Bayar tepat waktu 9 dari 10", "Membatalkan 1× dalam 90 hari") (Indonesian UI strings), the "Pemilik Unggulan" (Indonesian UI string) badge if the threshold is met, an active homeowner strike as a neutral fact, and a maximum of the 3 most recent worker text reviews that passed moderation. A new homeowner (0 jobs): "Pemilik baru — belum ada riwayat" (Indonesian UI string). There is no star score or numeric average for homeowners. Factual answers are cross-checked against system data where possible; repeated unproven answers trigger a review, not an automatic punishment. |
| AD-13 | (deleted) | — |
| AD-14 | Phase 2 access priority | Jobs from homeowners with a good total-compensation history get a small boost in P(accept) or are displayed first to highly ranked workers; chronic Mode C jobs are not blocked, but top workers see them later. Priority is based on TOTAL compensation, not the mode alone. |
| AD-15 | Idle boost and Mode C | The boost still applies to all jobs with a total ≥Rp140.000 and to all Mode A/B jobs whatever their total. Mode C jobs with a total below Rp140.000 do not carry the idle boost. |

### 1.13 Gender — Fair & Safe in Both Directions

| # | Item | Final value |
|---|---|---|
| W-01 | Gender is not a qualification | Wages, work class, and ranking are determined by the system based on skill and work record — never based on gender. |
| W-02 | Gender is not a mandatory field | The worker may state "Laki-laki / Perempuan / Tidak ingin menyebutkan" (Indonesian UI strings) — or not fill it in at all; if not filled in, the profile displays nothing about gender. The system never asks for gender as a verification or registration requirement. |
| W-03 | Gender-blind ranking and matching | The ranking formula has no gender component; gender is never a hard filter in matching. |
| W-04 | Homeowner gender preference | A homeowner may state a preference for a female worker: opt-in (not the default), no need to explain the reason; the system tries to match, but if no female worker is available, the job is still given to the highest-ranked worker regardless of gender; the preference does not act as a permanent rejection of one gender. |
| W-05 | Preference monitoring | Manual review if: (a) one homeowner uses a gender preference on >50% of their postings within 90 days (min 4 postings); or (b) in one subdistrict+category, female workers receive <70% of orders per availability compared to males over 90 days. Action: limit that homeowner's preference to max 3×/30 days, or temporarily deactivate the preference (threshold provisional — field verification). |
| W-06 | The right to refuse for safety | A worker (female or male) who refuses a job because they feel unsafe — for a safety reason — does not lose P(accept), does not lose ranking, and is not recorded as an ordinary rejection. Applies to refusals before accepting as well as to S-35 (leaving mid-job). |
| W-07 | Registered companion | A companion who WORKS (helper/partner) = a normal team member, paid directly via sub-escrow like a helper (the 65–85% floor applies). A companion who ONLY accompanies for safety (does not work) = not paid from the job and not paid by the homeowner; they are recorded and verified on the platform, the team composition is displayed to the homeowner before booking, and their presence is the worker's safety right, not a cost burden on the homeowner. |
| W-08 | A wife as a helper | If a wife works as her husband's helper, she must have her own account, her own wages (directly to her account, the 65–85% floor applies), and her own reputation — she may not "ride along" on her husband's account without a record. |
| W-09 | Emergency button + live location | Phase 1. An emergency button + share live location to a trusted contact while the work is in progress, in both directions (female workers and female homeowners). |
| W-10 | Temporary freeze of an account reported for harassment | The reported account is temporarily frozen during review, maximum 3 working days; what is frozen is only new matching/posting — payouts for completed work are not frozen; if 3 days pass without a decision, the freeze ends automatically; the reporter loses no rating/orders during the process. If proven → S-20. If not proven → the account is reopened, the report is recorded. |
| W-11 | Gender-based reviews are not counted | Double-blind reviews that judge a worker based on gender, religion, or ethnicity ("tukang wanita tidak kuat", "perempuan tidak cocok kerja kasar") (Indonesian example reviews) are reviewed by the platform and not counted toward the Quality score if their content judges a person based on gender, religion, or ethnicity, not based on work results. |
| W-12 | Equal pay for equal work | The rate bands (rate light) and price suggestions apply identically regardless of gender; the system never displays different wage suggestions based on gender. Wage outcomes are monitored per gender (W-14). |
| W-13 | No heavy-work exceptions | The system never blocks a worker from a job because of gender; the work class is determined by the type × scale of the work, not by who does it. If a job needs heavy lifting, capacity is judged from the TEAM (worker + helper), not from one person's gender. |
| W-14 | Measure impact per gender | The platform monitors and periodically reviews: (a) the proportion of female workers; (b) completed jobs per gender; (c) order cancellation rates per gender; (d) average rating per gender; (e) harassment reports per gender. The first review after 90 days of data. |
| W-15 | Profile photo | The profile photo remains displayed before matching. Ranking and "Disarankan" (Indonesian UI string) are calculated gender-blind (W-03); bias is controlled via W-11 (gender reviews are not counted) and W-14 (monitoring). |

### 1.14 Working Hours, Breaks & Availability

| # | Item | Final value |
|---|---|---|
| JK-01 | Default working hours | Work 08:00–17:00, lunch break 12:00–13:00 (1 hour), total ≤8 hours/day. The break is included in the daily wages, not a deduction. Different hours only if explicitly agreed in the Scope before booking. The daily schedule becomes the 11th part of the Scope of Work. |
| JK-02 | Overtime rate | Overtime only with the worker's agreement + a rate agreed up front in the app (change-order pattern), not free work. Rate: +50% per overtime hour (daily wages ÷ 8 × 1,5) (provisional — field verification). |
| JK-03 | Sunday and night work | Sunday: only if the worker activates Sunday availability + agrees per job; premium +50% (provisional). Night 19:00–22:00: premium +50% (provisional), only with the worker's agreement. 22:00–06:00: only Emergency Mode jobs + the worker's explicit agreement + a rate agreed up front (min +50%). |
| JK-04 | Three worker statuses | Three statuses: AVAILABLE (TERSEDIA), WORKING (BEKERJA), ON LEAVE (LIBUR) (Indonesian UI strings). ON LEAVE: manual — only the worker turns the Leave button on and off; the system never forces rest; while On Leave the worker does not appear in the "Tersedia Hari Ini" (Indonesian UI string) row and does not take part in matching. AVAILABLE: automatic when not On Leave and not currently working on a job; appears in "Tersedia Hari Ini" (Indonesian UI string) and receives jobs. WORKING: automatic when there is a job being worked on; the job finishes (handover) → automatically back to Available. A WORKING worker receives no new immediate matching, but may accept one Light job for later the same day under F-05. Leave turned on in the middle of a job takes effect after that job finishes — a running job never breaks off in the middle. A worker On Leave does not lose their quota slot and does not lose ranking (ranking is frozen during leave, does not fall). Eviction from the quota only if 0 jobs in 90 ACTIVE CALENDAR days — days marked Leave/Mudik do not count (E-03). Lebaran homecoming (Mudik): the worker marks "Mudik, kembali tanggal X" (Indonesian UI string) (displayed in the feed); "kembali tanggal X" means the worker is bookable for jobs starting on day X itself (the feed displays "kembali tanggal X — bisa dipesan mulai tanggal X" (Indonesian UI string)); the slot is protected for a max of 30 consecutive days per mudik period, extendable 1×. There is no fixed day off — not Friday, not Sunday. |
| JK-05 | Worship | The system does not regulate worship. The worker arranges their own availability via the Leave status (JK-04); there is no penalty for unavailability at any time; there are no prayer/Friday/Ramadan break rules in the system; the 12:00–13:00 break (JK-01) is a general rest break, not a worship rule. Ramadan: no system adjustment — the worker arranges their own availability and working hours via the Scope and their status. |

### 1.15 Homeowner Behaviour Sanctions

Sanction ladder: Warning → Strike 1 (a neutral fact visible to the worker) → Strike 2 (full deposit 100% + no auto-match + a behaviour-guarantee deposit of Rp100.000, S-37) → Strike 3 within 90 days (account restricted, review SLA 3 working days) → permanent closure (only for proven serious violations). Decay 90 days; recovery: 3 clean jobs erase 1 strike. Sanction money only from the funds still in escrow for that job at the time the offence occurs (cap = those funds still in escrow), 100% to the harmed worker, except the ghosting levy of 10% (max Rp50.000 per incident).

| # | Item | Final value |
|---|---|---|
| S-01 | Mirror of worker sanctions | The thresholds, SLA, decay, recovery, and appeal rights of homeowners follow B-18–B-23 with adjustments as needed (S-02–S-06). If they conflict, the rule that better protects the harmed party applies. |
| S-02 | Homeowner strikes | 3 strikes within 90 days = account restricted (cannot post new jobs until reviewed). Jobs in progress are still completed. |
| S-03 | Restriction review SLA | Maximum 3 working days. If not reviewed within 3 working days, the restriction ends automatically and the homeowner can post again. |
| S-04 | Strike decay | A strike disappears after 90 days with no new violation (rolling). |
| S-05 | Strike recovery | 3 jobs completed without problems erase 1 strike. |
| S-06 | Force majeure | Illness, bereavement, disaster, calamity = no penalty and no strike, for the worker AND the homeowner, with evidence that is reasonable for ordinary users (see B-24). |
| S-07 | Strikes attach to identity | 1 phone number + 1 bank/e-wallet account = 1 account; a restricted homeowner may not create a new account with the same number or bank/e-wallet account. After the first strike, the homeowner must verify their KTP before posting again (explicit consent, secure storage per the PDP Law). |
| S-08 | Sanction money to the worker, except the ghosting levy | All homeowner sanction money flows 100% to the harmed worker/helper, EXCEPT the ghosting levy of 10% (max Rp50.000 per incident) from a deposit forfeited as a ghosting/cancellation penalty (B-12, B-13, B-15). |
| S-09 | Money-penalty cap | If the loss exceeds the funds still in escrow, the difference is settled via mediation → a small-claims suit/court with evidence from the platform (BPSK is the homeowner-as-consumer path, not the worker's path); the homeowner's account is restricted until the difference is settled or decided. |
| S-10 | Worship | There is not a single rule about worship. The system does not regulate, monitor, or sanction anything about anyone's prayers, Fridays, Ramadan, or religious holidays. |
| S-11 | Ghosting after handover | If the worker submits completion and the homeowner does not sign the handover, raises no objection, and does not respond within 3 working days, the job completes automatically (the inspection period ending without objection = approval), the payout is released in full, and the homeowner gets 1 strike. |
| S-12 | Refusing the handover checklist without a reason | A homeowner who delays signing more than 2 times without a verifiable reason gets 1 strike; the third consecutive delay on the same job = the job completes automatically as in S-11. |
| S-13 | Proven false dispute | A dispute decided to be baseless from the evidence (photos, checklist, Scope) = 1 strike for the homeowner; if that dispute held the worker's payout past the mediation SLA, the homeowner compensates the delay loss from their deposit: 1 day's team wages × the number of days the payout was held past the SLA, cap Rp200.000 (provisional — field verification). There is no separate flat penalty — this compensation is the penalty. |
| S-14 | Repeated "tolong sekalian" (Indonesian UI string) | The first request for work outside the Scope without a change order = a written warning + a reminder of the change-order button. If the homeowner repeats it on the same job or on the next job within 90 days = 1 strike. A worker who does the extra work without a change order still is not paid for that extra work — but the homeowner who asked for it is still punished. |
| S-15 | Lying about the scope in the posting | If the actual scope differs materially from the posting (volume, scale, access, conditions) and the worker cancels on site because of it, the cancellation is counted as a HOMEOWNER CANCELLATION (the B-13 penalty applies) + 1 strike — not a worker cancellation. |
| S-16 | Forcing unpaid overtime | Work past the agreed hours without the worker's agreement and without additional pay = 1 strike. |
| S-17 | Changing material choices without a change order | The price difference already spent by the worker is reimbursed from the deposit (if there is a receipt). |
| S-18 | Asking for work outside the guardrail | A worker who refuses to do work outside the guardrail (structural, >2 floors, work above 2 metres without the safety equipment stated in the Scope — §3.1) gets no strike and is not labelled as "refusing". |
| S-19 | Shouting at/insulting/belittling | A first report without supporting evidence (chat/photo) = a warning + a record. A report with chat evidence, or a second report within 90 days = 1 strike. A Homeowner Assessment answer of "perilaku tidak sopan = tidak" (Indonesian assessment text) 2× within 90 days triggers a review (not an automatic strike). |
| S-20 | Proven sexual harassment | Permanent closure. A harassment report is filed confidentially from the job/chat screen (W-10); the reported account is temporarily frozen during review (maximum 3 working days); the reporter loses no rating/orders. If proven (an admission, chat/photo evidence, or a suspect determination/court decision), the account is permanently closed + the identity is blocked. If not proven, the account is reopened and the report is recorded. Harassment remains a separate confidential path, not a review. |
| S-21 | Discrimination after matching | A homeowner who cancels a worker already chosen/arrived because of gender/religion/ethnicity gets 1 strike + the B-13 cancellation penalty. An opt-in gender preference at the start (W-04) is not discrimination and is not punished. |
| S-22 | Hiding a known hazard | A homeowner who does not disclose a hazard they know of gets 1 strike; the costs arising from that hazard (damage, delays) are borne by the homeowner as far as they can be enforced from the deposit — the rest via mediation/BPSK. The platform does not guarantee safety and does not pay hospital costs. |
| S-23 | Withholding drinking water / toilet access | A warning the first time, 1 strike if repeated. Drinking water always being available is a baseline; toilet access is the homeowner's obligation. |
| S-24 | Refusing the agreed suguhan | The suguhan mode is locked in the Scope and visible to the worker before accepting the job; a homeowner who chooses Mode A/B and then provides nothing breaches the written agreement = 1 strike. The value of the suguhan not provided is reimbursed from the deposit (if Mode B — the suguhan money was agreed as a figure). |
| S-25 | Withholding the worker's KTP/tools/phone | 2 strikes at once. The practice of holding identity documents or work tools as "collateral" is a serious violation. |
| S-26 | Proven rating extortion | A review resulting from extortion is annulled; the party proven to have extorted ("diskon atau bintang 1") (Indonesian example) gets 1 strike. A repeat = up one tier. Applies in both directions: a worker who extorts a homeowner with a threat of a bad assessment gets 1 strike + annulment. |
| S-27 | Proven false theft accusation | If a theft accusation is decided to be baseless (no evidence / a suspect determination / an admission), the accuser gets 1 strike; a worker whose account was frozen during the examination is compensated for their lost income from the accuser's funds still in escrow (cap = the funds still in escrow; the daily amount = that day's team wages × the number of days frozen, maximum 3 days) (the 3-day cap is provisional — field verification). |
| S-28 | Provoking the worker into cancelling | A homeowner who insults/threatens/obstructs until the worker cancels = a homeowner cancellation: the B-13 penalty applies + 1 strike; the worker gets no strike. |
| S-29 | Splitting jobs to avoid the deposit | If the same homeowner posts several small consecutive jobs at the same address that are actually one job, the system combines their deposits (40% of the combined total, see E-21) and the homeowner gets 1 strike. |
| S-30 | Repeated fake postings | A homeowner with a pattern of posting without ever choosing a worker (e.g. 3 consecutive postings without a selection within 90 days) gets a warning; if it continues = 1 strike. |
| S-31 | A new account to evade a restriction | If a restricted homeowner is proven to have created a new account (the same address, device, or bank/e-wallet account), both accounts are permanently closed. |
| S-32 | Proven rating collusion | Collusion reviews are annulled; a homeowner proven to have colluded gets 1 strike. |
| S-33 | Off-app contact after the job finishes | The phone number is only open while the job is running + 7 days after it finishes; after that the "Pesan lagi" (Indonesian UI string) button in the app is the only repeat-order path. Contacting off-app to order directly = bypass = 1 strike. |
| S-34 | Contacting outside working hours | A warning the first time, 1 strike if repeated. The official path for warranty/complaints is the app — not a midnight phone call. |
| S-35 | Worker leaves an unsafe job | The worker may leave the location and cancel the job without a strike and without a penalty if the homeowner behaves rudely/harasses/threatens — on condition they press the "Tinggalkan job — pemilik berperilaku tidak pantas" (Indonesian UI string) button in the app, which immediately records the time/GPS and opens a report. Funds for work already done are paid pro-rata; the B-13 homeowner-cancellation penalty applies to the portion not yet worked; the remaining deposit after that penalty returns to the homeowner. The time/GPS record from this button enters as a Homeowner Assessment fact and triggers an S-19/S-20 review. |
| S-36 | Incident-procedure anti-exploitation | All eight mechanisms of §4.10 apply to all incident, loss, and damage procedures. |
| S-37 | Behaviour-guarantee deposit | A homeowner with 2 strikes must place a behaviour-guarantee deposit of Rp100.000 before their next job; held until the job finishes without problems, then returned in full. If that job is problematic and the homeowner gets a 3rd strike, the guarantee deposit is used for compensation (cap = the funds still in escrow, S-09) and the rest is returned (provisional — field verification). |

### 1.16 Certified Electricity

| # | Item | Final value |
|---|---|---|
| EL-01 | Tier 2 enters the Phase 1 app | A "Listrik Bersertifikat" (Indonesian UI string) category in the app — only workers whose certificates are verified via the official registry. Tier 3 remains the Phase 2 partner directory. "Listrik mati" (Indonesian UI string) becomes a Tier 2 emergency job in the app (diagnosis + repair if the cause is inside the house; refer to PLN 123 if the cause is outside the house). |
| EL-02 | Tier 1 and Tier 2 certificates | Tier 1 (like-for-like replacement, without changing the circuit): a training path + 3 supervised jobs. Tier 2 (new points, MCB replacement, short circuits, new circuits): a formal certificate is mandatory without exception — SKTTK IPTL Level 2+ / BNSP "Teknisi Instalasi Listrik dan Energi" / SKK Konstruksi for the electrical field. |
| EL-03 | Certificate verification | Verification at onboarding for the electricity category, borne by the platform as an operating cost (from the fee). The worker fills in the certificate number + name + issuer + scheme/level + validity period + a photo of the certificate (supporting, not the main evidence); the ops team checks the number + name against the official portals (BNSP, SKTTK, LPJK, SIUJANG) and stores a screenshot + date + the checker's name. The NIK is requested only for identity checks (including portal searches that require it); the platform stores ONLY a keyed hash (HMAC) of the NIK — to enforce 1 NIK = 1 account (B-23) and the re-registration blocklist (§3.16) — the NIK number itself is not stored. A certificate younger than <14 days gets the status "menunggu verifikasi" (Indonesian UI string). The badge deactivates automatically when the certificate expires; the system flags it 30 days beforehand. |
| EL-04 | Electricity warranty | 30 days for Tier 2; Tier 1 follows the per-scale warranty (Light 7 days). The warranty covers function (does not work, MCB trips without cause) — not damage from excess load added by the homeowner afterwards. |
| EL-05 | SLO/NIDI | Reminder + referral only in Phase 1. A written warning in the Tier 2–Tier 3 booking flow: this work needs a NIDI from an accredited installation business entity + an SLO from a Technical Inspection Institution (Lembaga Inspeksi Teknik) (not PLN, not MyTukang) before PLN connects/adds power — accompanied by a list of the nearest LITs (name + contact). The platform does not arrange it, does not accompany the arrangement, and does not charge a fee for it. |
| EL-06 | ELCB/RCD | Offered as a Tier 2 job AND a mandatory written warning. If the house does not yet have an ELCB/RCD in a risky area (bathroom, kitchen, outdoors), the worker must remind the homeowner in writing in the app; the homeowner may order its installation as a Tier 2 job (certificate mandatory). |
| EL-07 | "Listrik mati" (Indonesian UI string) emergency response | 2 hours — to RESPOND (confirmation + ETA), not to arrive at the location. If there is no response within 2 hours, the job is passed to the next Tier 2 worker (provisional — field verification). |
| EL-08 | Bandung per-point prices | The median is calculated per type of work per city from per-point service prices (2026 market seed), and the rate light is applied to the per-point price: Green 80–120%, Yellow 70–<80%, Red <70% rejected, Premium >120% max 200%. After a cell is filled (≥10 transactions and ≥5 workers), the median is replaced by real transaction data. Bandung figures, labour only (provisional — field verification): light point Rp65.000 (range Rp50.000–80.000); power socket Rp70.000 (Rp55.000–85.000); switch Rp62.500 (Rp50.000–75.000); AC/water heater point Rp85.000 (Rp70.000–100.000); MCB box Rp125.000 (Rp100.000–150.000); fuse replacement Rp75.000; cable service Rp90.000/point; grounding Rp400.000/metre. Total job = labour (per point) + materials (Shopping List) + transport + fee 10%; Channel A materials do not enter the deposit. |
| EL-09 | Compensation for electrical damage | Property damage from electrical work follows C-08 (max 1× 1 day's team wages, max Rp500.000/incident). The T&Cs contain the clause "platform bukan penanggung instalasi — instalasi di dalam rumah adalah tanggung jawab pemilik" (Indonesian UI string). |

## 2. Final Money Flow

### 2.1 Principles that close every gap

1. Funds are never held by the platform in its own account — always in a licensed Payment Partner's holding account.
2. Every stage is fully funded into escrow BEFORE that stage is worked. No work is done without funds already held.
3. Helper money never transits through the worker's hands — a sub-escrow per person, payout directly to each person's own account.
4. `buyer_price` (what the homeowner pays) and `seller_payout` (what the worker/helper/platform receives) are calculated ONCE at booking and recorded — never recalculated at payout.
5. The deposit status on the server is the only truth — not a screenshot of a payment proof.
6. Money transactions are immutable; refunds/clawbacks/chargebacks are NEW rows that refer to the old row (append-only).
7. Every money movement has an idempotency key — the same key is never processed twice.
8. Refunds return as money (a new transfer), not platform credit.
9. A successful QRIS/VA cannot be reversed through the payment system — a refund is a new transfer, and the initial transaction cost is not returned.

### 2.2 Worked example (EXAMPLE — a ceiling job of 24 m², 2 days, 1 worker + 1 helper, Bandung)

| Component | Total | Per stage (4 stages × 25%) |
|---|---|---|
| Worker wages (Rp200.000 × 2 days) | Rp400.000 | Rp100.000 |
| Helper wages (Rp130.000 × 2 days) | Rp260.000 | Rp65.000 |
| Transport (Rp20.000 × 2 people × 2 days) | Rp80.000 | Rp20.000 |
| Materials | Rp450.000 | Rp112.500 |
| Platform fee 10% (of team wages Rp660.000) | Rp66.000 | Rp16.500 |
| **TOTAL** | **Rp1.256.000** | **Rp314.000** |
| DP 40% | **Rp444.000** (40% × Rp1.110.000 = team wages Rp660.000 + materials Rp450.000; the fee is not included — A-01) | — |
| Warranty retention 10% of team wages (per stage Rp16.500; total Rp66.000) | held until the warranty period ends without a claim | worker Rp10.000 + helper Rp6.500 per stage |

This example uses materials passing through escrow (Channel B/C). If the materials are bought by the homeowner themselves (Channel A), the materials do not enter the escrow total and do not enter the deposit.

**Fee cost breakdown (from the example above — fee Rp66.000):**

| Cost charged to the fee | Amount |
|---|---|
| Emergency Fund — 5% of the fee (§4.5 point 3) | Rp3.300 |
| QRIS deposit gateway cost — ±0,7% × Rp444.000 (§2.3 step 2) | ±Rp3.100 |
| Chargeback reserve — 0,5% of the fee (A-16; only if card payments are opened — Phase 1 has no cards) | Rp330 |
| Partner disbursement/payout cost | Borne by the platform from the fee (A-12); the per-transaction figure awaits the partner's written confirmation (§3.14) |
| Fee remainder for platform operations | ±Rp59.270 (before disbursement costs) |

### 2.3 The happy path — step by step

1. The homeowner posts; the system creates the Scope of Work (11 parts); both parties approve (the worker views + approves the final scope BEFORE the deposit; the homeowner answers 3 comprehension questions + the "Minta dijelaskan manusia" (Indonesian UI string) button). The pay-deposit button is NOT active before both parties approve.
2. The homeowner pays the DP of Rp444.000 via QRIS/VA/e-wallet to the Payment Partner. The money enters the Payment Partner's holding account, not the platform's account. Status in the app: `HELD` (held). Both parties can see this status. Stage 1 (Rp314.000) is fully funded from the DP; the remaining DP of Rp130.000 is applied to stage 2. The deposit gateway cost via QRIS of ±Rp3.100 (0,7% × Rp444.000) is borne by the platform from the fee.
3. The worker + helper check in with GPS + photo + time, each of them. Without the helper's check-in, the helper's sub-escrow is not released.
4. Stage 1 is finished → the worker uploads before/after photos (the app's camera, GPS + time stamp) → the homeowner confirms or raises an objection (photo + reason mandatory).
5. The inspection period runs (this job is Medium Scale: 48 hours, starting when the handover is signed). The homeowner presses "Cairkan sekarang" (Indonesian UI string) if satisfied — stage-1 funds are released: worker Rp90.000 (wages Rp100.000 − retention Rp10.000) + transport Rp10.000 = Rp100.000; helper Rp58.500 (wages Rp65.000 − retention Rp6.500) + transport Rp10.000 = Rp68.500; materials Rp112.500 (proven by receipt); platform fee Rp16.500; warranty retention Rp16.500 stays held. Total moved: Rp297.500 (the retention of Rp16.500 stays held — it does not move). If the homeowner stays silent without an objection, the funds are released automatically at the end of the inspection period (48 hours).
6. Before stage 2 starts, the homeowner adds Rp184.000 so that stage 2 is fully funded (Rp314.000). The homeowner may fund several stages at once (e.g. the rest of stage 2 + stage 3 + stage 4 at once, Rp812.000). If the next stage is not funded, the work stops — it is not continued on a promise.
7. Stages 2, 3, 4 run in the same pattern. After stage 4, the order is "Selesai" (Indonesian UI string). Reviews open (double-blind, 48 hours).
8. After the warranty period (30 days, Medium Scale) ends without a warranty claim, the total warranty retention of Rp66.000 is released automatically: worker Rp40.000, helper Rp26.000.
9. Totals received: worker Rp400.000 (wages) + Rp40.000 (transport) = Rp440.000; helper Rp260.000 + Rp40.000 = Rp300.000; platform Rp66.000 (fee); materials Rp450.000 (proven by receipt). Total Rp1.256.000 — the money flow closes with no remainder.

### 2.4 Disputes

The homeowner presses "Sengketa" (Indonesian UI string) during the inspection period (photo + reason mandatory, maximum 2 objections per stage). Only the funds of the disputed portion are frozen — portions that are already correct are still released. The mediator decides within 3 working days (Light/Medium) or 5 working days (Heavy) based on written criteria: the Scope of Work + before/after photos + the checklist + the in-app chat (evidence from outside the app is not accepted as primary evidence). If the photos show the work matches the scope, the funds go to the worker. If not, the worker reworks for free within the warranty period; if the rework is not done, the warranty retention returns to the homeowner (C-05); beyond that via BPSK/court. If only part is problematic (e.g. 1 of 3 rooms), only that portion's funds are held/returned; portions that are already correct are still paid. If mediation passes the SLA, the system releases the funds for the verified portion of the work (checklist + photos) and holds only the disputed remainder for mediation; the disagreeing party may escalate: the homeowner to BPSK (free, ≤21 working days) then a small-claims suit (≤Rp500 million, ≤25 working days); the worker directly to a small-claims suit (F-15). After the funds are released and the warranty period is over, there are no refunds — what remains is BPSK/court.

### 2.5 Cancellations

**Homeowner cancels >48 hours before the schedule.** A full refund (in the example: Rp444.000 if only the DP has been paid) as a new transfer; the gateway cost is borne by the platform. The worker gets a notification, no strike; the job returns to the feed.

**Homeowner cancels 24–48 hours.** A penalty of 50% of 1 day's team wages, maximum Rp100.000, split 90% to the team (split proportionally between worker + helper) and 10% platform levy (max Rp50.000 per incident); the platform fee returns in full to the homeowner; materials already bought are reimbursed separately per receipt. In the example (1 day's team wages Rp330.000): penalty Rp100.000 (cap) — team Rp90.000 (worker ±Rp55.000, helper ±Rp35.000), platform levy Rp10.000.

**Homeowner cancels <24 hours.** A penalty of 1× 1 day's team wages, maximum Rp200.000, split 90% to the team (split proportionally between worker + helper) and 10% platform levy (max Rp50.000 per incident); the fee returns in full; materials already bought are reimbursed per receipt. In the example: penalty Rp200.000 (cap) — team Rp180.000 (worker ±Rp109.000, helper ±Rp71.000), platform Rp20.000. The remaining deposit returns to the homeowner; the materials portion returns to the homeowner (not yet bought); the fee returns in full.

**Worker cancels unilaterally.** A full refund to the homeowner (a new transfer; the gateway cost is borne by the platform) + 1 strike for the worker. The system offers the homeowner a replacement worker (with the same funds, without paying again) or a full refund.

**Force majeure (illness, bereavement, disaster, calamity).** A full refund, no penalty and no strike — for the worker AND the homeowner — with evidence that is reasonable for informal workers (not a formal doctor's letter).

**Cancellation after the work has started.** The funds of stages already completed are paid to the worker; the funds of stages not yet started are returned to the homeowner; materials already bought (with a receipt) are reimbursed per receipt.

### 2.6 No-shows

**Worker no-show (does not arrive, no word).** All lateness hours are measured from the end of the agreed arrival window: a grace of 60 minutes (B-02), then the late penalties of 1–2 hours (B-03) and 2–4 hours (B-04). If the worker has not checked in and has given no word by the B-05 threshold (late >4 hours), the system automatically marks a no-show (treated as cancelled — B-05) and offers the homeowner: a full refund OR a replacement worker (the funds are transferred to the replacement worker, without paying again). The worker: a penalty of 10% of that day's team wages (in the example Rp33.000, deducted from the next job's payout if any) + 1 strike.

**Homeowner no-show (the worker has arrived).** The worker + helper check in with GPS at the location; the homeowner is absent, cannot be reached. The worker waits 30 minutes (a timer in the app; the homeowner may extend 1× by 15 minutes via the "15 menit lagi" (Indonesian UI string) phone call). After that the worker may leave. The homeowner pays an arrival fee of 50% of 1 day's team wages, maximum Rp200.000 (in the example Rp165.000) from escrow — split 90% to the team (Rp148.500: worker Rp90.000, helper Rp58.500) and 10% platform levy (Rp16.500); the remaining deposit is returned to the homeowner. The worker gets no strike. A homeowner no-show is recorded on the homeowner's profile (2 times = account restricted).

### 2.7 Half finished

"Half" is measured from sub-tasks that are completed and verified, not from time spent. Every stage has a checklist + photos; a sub-task whose checklist is complete and whose photos are approved = completed (its funds are released); one that is not = not released. Example: a worker completes 3 of 4 sub-tasks of stage 1 and then falls ill — 75% of stage-1 team wages + transport are released to the worker/helper (75% × (Rp165.000 + Rp20.000) = Rp138.750; a warranty retention of 10% of the verified wages stays held from that wage portion); materials are NOT pro-rated — materials already bought are reimbursed in full per receipt, materials not yet bought return to the homeowner; the platform fee is calculated only on the verified wages; the remaining stage-1 funds (the unworked 25% of wages + transport, the unbought materials portion, and the remaining fee) return to the homeowner. The next day/stage: the homeowner chooses a replacement worker (the funds are transferred) or cancels + a refund.

### 2.8 Change orders

The worker discovers a new condition in the middle of the work (e.g. a rotted wooden frame behind the ceiling) and files a change order via the official button in the app — not via chat — with a mandatory photo. The price is calculated by the system from AHSP + rates (in the example: replacing a wooden frame of 4 m² = Rp320.000; unverified coefficients are labelled "belum terverifikasi" (Indonesian UI string)). The homeowner approves in the app. **Escrow is topped up BEFORE the extra work starts:** the homeowner pays Rp320.000 + a platform fee of Rp32.000 = Rp352.000 into escrow (the fee is paid by the homeowner on top of the change-order price — worker 0%, A-05). After completion + photos + confirmation, the change-order funds are released: the worker receives Rp320.000 minus a warranty retention of 10% (Rp32.000 held until the warranty period ends; Rp288.000 is disbursed to the worker); the platform fee of Rp32.000 goes to the platform. If the homeowner rejects the change order, the extra work is NOT done; the original work continues per the Scope. Additions of <Rp50.000 AND <15 minutes fall under de minimis (the worker records it in the app, the homeowner approves with 1 tap, no full procedure). Total change orders maximum 50% of the deal price. A safety change order (e.g. a frayed cable) is a separate type: 72 hours, work pauses temporarily without penalty.

### 2.9 Escrow state machine (permitted statuses)

```
DRAFT → MENUNGGU_DEPOSIT → HELD → IN_PROGRESS → SUBMITTED → RELEASED → PAID
    ↘ DISPUTED → RESOLVED_RELEASE / RESOLVED_REFUND / RESOLVED_SPLIT
    ↘ NEGOSIASI → SUBMITTED (sepakat) / DISPUTED (naik ke mediasi)
    ↘ CANCELLED → REFUNDED
    ↘ EXPIRED (deposit tidak dibayar dalam 24 jam) → DIBATALKAN OTOMATIS
RELEASED → HELD (payout gagal — F-18)
PAID → RETENSI_DITAHAN → RELEASED (retensi dilepas setelah masa garansi)
IN_PROGRESS → LINGKUP_TIDAK_DAPAT_DILAKSANAKAN → REFUNDED (setelah penyelesaian pro-rata)
```

| From → To | Trigger | Who may | Money moves |
|---|---|---|---|
| DRAFT → MENUNGGU_DEPOSIT | Both parties approve the Scope of Work | System (automatic) | No money yet |
| DRAFT → CANCELLED | An approval gate expires (worker 24 hours / homeowner 48 hours — §3.1) | System (automatic) | No money moves; the worker's calendar is released |
| MENUNGGU_DEPOSIT → HELD | The gateway confirms the deposit has arrived | System (gateway webhook, verified) | Homeowner → the Payment Partner's holding account |
| HELD → IN_PROGRESS | Worker + helper check in with GPS + photo + time at the location | Worker (check-in) | Not moved yet; the funds stay held |
| IN_PROGRESS → SUBMITTED | The worker presses "Selesai" (Indonesian UI string) + before/after photos | Worker | Not moved yet; the inspection/auto-release clock starts (when the handover is signed) |
| SUBMITTED → RELEASED | The homeowner presses "Konfirmasi selesai" / "Cairkan sekarang" (Indonesian UI strings) OR the inspection period ends without an objection | Homeowner / system (automatic) | Escrow → payout instruction |
| RELEASED → PAID | The Payment Partner transfers to each person's account | Payment Partner | Worker + helper + platform (T+1 working day) |
| SUBMITTED → DISPUTED | The homeowner/worker presses "Sengketa" (Indonesian UI string) during the inspection period or the warranty period | Homeowner / worker | The disputed funds are frozen in escrow |
| DISPUTED → RESOLVED_RELEASE / RESOLVED_REFUND / RESOLVED_SPLIT | The mediator decides | Mediator | Escrow → payout / refund / split |
| HELD → CANCELLED → REFUNDED | Cancellation before work | Homeowner / worker / system | Escrow → refund (full or partial, per §2.5) |
| MENUNGGU_DEPOSIT → EXPIRED | The deposit is not paid within 24 hours | System (automatic) | No money moves |
| SUBMITTED → NEGOSIASI | Direct settlement is opened during the inspection period (§3.13) | Homeowner / worker | The funds stay in escrow |
| NEGOSIASI → SUBMITTED | An agreement is reached in direct settlement | Homeowner / worker (the agreement is recorded) | The funds stay in escrow |
| NEGOSIASI → DISPUTED | 7 calendar days without an agreement, or a party escalates to formal mediation (§3.13) | Homeowner / worker / system | The disputed funds are frozen in escrow |
| RELEASED → HELD | The payout transfer fails — the funds return to escrow with the reason "payout gagal" (Indonesian UI string) (F-18) | System (the failure is reported by the Payment Partner) | The payout is cancelled; the funds return to escrow; the worker is asked to update their account |
| PAID → RETENSI_DITAHAN | The stage payout is complete; a warranty retention of 10% of team wages stays held (C-06) | System | The retention stays in escrow — it does not join the stage payout |
| RETENSI_DITAHAN → RELEASED | The warranty period ends without a warranty claim | System (automatic) | Escrow → a payout instruction for the retention to the worker + helper |
| IN_PROGRESS → LINGKUP_TIDAK_DAPAT_DILAKSANAKAN | The original scope cannot be carried out and the change order is rejected (§3.1, §3.11) | System (after the change-order rejection is recorded) | A pro-rata stop without strike/penalty (§2.7) |
| LINGKUP_TIDAK_DAPAT_DILAKSANAKAN → REFUNDED | The pro-rata settlement is complete | System | Escrow → a refund of the remainder to the homeowner |

**System gates that must not be violated:** (1) Transitions may only occur from the listed statuses — other transitions are rejected by the system. (2) Every transition records who, when, from what status, to what status (audit log). (3) Every money movement has an idempotency key — the same key is never processed twice. (4) `buyer_price` and `seller_payout` are calculated once at booking and recorded — never recalculated at payout. (5) Money transactions are immutable; refunds/clawbacks/chargebacks are NEW rows referring to the old row. (6) Escrow balances are changed in strict database transactions with row-level locks — no two processes can reduce the same balance at the same time. (7) The deposit status on the server is the only truth — a screenshot never changes a status.

### 2.10 Borongan Money Flow

1. The homeowner chooses the **Borongan** payment system + its type (labour only / full) on the posting screen; the system calculates an AHSP estimate as a comparison.
2. The worker submits a borongan offer (a fixed price + a breakdown per person and per component); the homeowner compares and chooses one; the deal price is LOCKED.
3. The homeowner pays the **DP of 40%** (max Rp1.500.000) into escrow. Before work starts, the homeowner funds **Stage 1 in full** (DP + top-up).
4. Day one (full borongan): Stage-1 materials are bought via Channel A (the homeowner buys them themselves, the materials are already at the house before work) or Channel B (escrow pays the store directly; the worker collects the goods with identity + a photo of the materials on site). The shopping list is approved by the homeowner before shopping; if the homeowner stays silent for 12 hours, it is approved automatically (K-6). No materials cash is released to the worker.
5. The worker + helper check in with GPS + photo; the stage is worked; the worker presses "Selesai tahap" (Indonesian UI string) + before/after photos.
6. The homeowner confirms ("Cairkan sekarang" (Indonesian UI string)) or raises an objection (photo mandatory, max 2 per stage); the inspection period runs (Light 24 hours / Medium 48 hours / Heavy 72 hours); the funds are released automatically at the end of the inspection period if there is no objection.
7. Payout T+1 working day to each person's account (worker, helper, platform); a retention of 10% of team wages is held until the warranty period ends.
8. Before the next stage starts, the homeowner funds that stage in full. If not funded, the work stops.
9. After the final stage + a digital handover, the order is "Selesai" (Indonesian UI string); reviews open (double-blind, 48 hours); the retention is released automatically after the warranty period without a claim.

**Worked example (EXAMPLE — borongan painting of 3 rooms, Finishing Package, Heavy Class, Bandung):** Dewi and Agus are fictitious example persons; any resemblance to real persons is coincidental.

| Component | Calculation | Amount |
|---|---|---|
| Dewi's wages (lead worker, Paint) | Rp200.000 × 3 days | Rp600.000 |
| Agus's wages (helper) | Rp130.000 × 3 days | Rp390.000 |
| Team wages | | **Rp990.000** |
| Transport | 2 people × Rp20.000 × 3 days | Rp120.000 |
| Materials — skim coat + primer | 2 cans of skim coat + 2 cans of primer, Standard | Rp350.000 |
| Materials — finishing paint | 3 cans (white, light green, cream), Standard | Rp550.000 |
| Total materials | | **Rp900.000** |
| Platform fee 10% of team wages | 10% × Rp990.000 | Rp99.000 |
| **TOTAL BORONGAN PRICE** | | **Rp2.109.000** |

Termin (= stage): Stage 1 (Days 1–2, skim coat + primer) Rp1.156.000 (team wages Rp660.000 + transport Rp80.000 + materials Rp350.000 + fee Rp66.000); Stage 2 (Day 3, finishing paint + handover) Rp953.000 (team wages Rp330.000 + transport Rp40.000 + materials Rp550.000 + fee Rp33.000). DP 40% = Rp756.000 (40% × total order value Rp1.890.000 = team wages Rp990.000 + materials Rp900.000; the fee is not included — A-01) enters escrow at booking; before work starts the homeowner tops up Rp400.000 so Stage 1 is fully funded (Rp1.156.000); before Stage 2 starts the homeowner funds Rp953.000.

**The happy path (the money closes in full):** Day 1 morning — the Stage-1 materials (Rp350.000) are paid by escrow directly to the store (Channel B); Dewi collects the goods with identity + a photo of the materials on site; the receipt + photo are uploaded. Stage 1 finished → the homeowner presses "Cairkan sekarang" (Indonesian UI string) → Stage-1 payout: Dewi Rp400.000 (wages Rp400.000 − retention Rp40.000 + transport Rp40.000); Agus Rp274.000 (wages Rp260.000 − retention Rp26.000 + transport Rp40.000); platform fee Rp66.000; retention Rp66.000 stays held. Stage 2: materials of Rp550.000 are paid by escrow directly to the store on the morning of Day 3 (receipt of Rp550.000 uploaded); finished + digital handover → Stage-2 payout: Dewi Rp200.000; Agus Rp137.000; fee Rp33.000; retention Rp33.000 stays held. After a warranty period of 30 days without a claim: retention of Rp99.000 is released (Dewi Rp60.000, Agus Rp39.000). **Closing verification: Dewi Rp660.000 + Agus Rp450.000 + platform Rp99.000 + materials Rp900.000 = Rp2.109.000 — the same as what the homeowner paid.** Dewi receives her first income (Rp400.000) T+2 working days after Stage 1 is finished and confirmed (a new worker's first disbursement, after manual review — A-10/A-11).

**If the worker absconds after the DP (the SAME EXAMPLE):** Stage-1 escrow Rp1.156.000; materials of Rp350.000 have been paid to the store and are at the homeowner's house (the homeowner's property); verified completed work of 50% of Stage-1 sub-tasks → the team is paid the verified wages: 50% wages of Rp330.000 minus a retention of 10% of the wages (Rp33.000) + 50% transport of Rp40.000 = Rp337.000 disbursed to the team; the platform fee of 50% (Rp33.000) is paid separately to the platform (not part of the team payout); a retention of Rp33.000 is held (returns to the homeowner if there is no claim within 30 days); refund to the homeowner Rp403.000. Verification: 350.000 (materials) + 337.000 (team) + 33.000 (fee) + 33.000 (retention) + 403.000 (refund) = Rp1.156.000. The homeowner's net loss is Rp0 (other than time). Sanction: 1 strike + account restricted until reviewed (review SLA 3 working days).

**If the worker absconds BEFORE shopping (the SAME EXAMPLE — Stage 1 Rp1.156.000, stage materials Rp350.000):** Channel A: Rp0 — the homeowner buys it themselves, the materials are already at the homeowner's house; the worker absconding = no materials money is lost. Channel B: Rp0 — escrow pays the store directly; the worker never holds the money; if they abscond, the materials are on site or have not yet been paid to the store. Channel C (reimbursement, cap Rp250.000/disbursement): Rp0 of absconded money — no advance is released; a worker who absconds after shopping leaves the materials on site and their reimbursement is not disbursed without evidence — the loss is their own fronted money, not the homeowner's money; if the worker takes away materials already bought, that is theft of goods worth a maximum of Rp250.000, which follows the theft procedure of §4.3 + payout deduction/strike, not a cash loss. Absconding after partial shopping (all channels): the homeowner's loss is Rp0 on the portion already verified (materials on site, the homeowner's property); the portion not yet bought never leaves escrow (BH-30) and returns to the homeowner.

**If materials rise in price by 18% (the SAME EXAMPLE):** the finishing paint rises from Rp550.000 → Rp650.000 (+Rp100.000). Full borongan: the worker bears the first 10% (Rp55.000); the excess of Rp45.000 is filed as a change order (with a photo of the store price) — the homeowner approves → escrow increases by Rp45.000 before the purchase; the total the homeowner pays is Rp2.154.000. If the homeowner rejects the change order: the worker completes with the agreed materials, or the status "Lingkup tidak dapat dilaksanakan" (Indonesian UI string) if those materials are no longer available. Labour-only borongan: the homeowner bears 100% of the increase; the worker's borongan price does not change.

**If the work overruns by 3 days (the SAME EXAMPLE):** a grace of 1 day → the days penalised = 2 days; penalty 2 × 0,5% × Rp2.109.000 = Rp21.090, deducted from the final termin payout; the cap of 5% × Rp2.109.000 = Rp105.450 is not reached. Besides the penalty, the worker works 3 extra days without extra pay (fixed price); the helper is still paid per extra day out of the lead worker's payout (G-12). If the cause is the homeowner: no penalty, the deadline is extended. If force majeure: no penalty/strike, the deadline is extended (§3.3).

---


## 3. Final Rules per Area

### 3.1 Scope of Work (contract) and approval

- The Scope of Work is one document per order with 11 parts (task list, "NOT included" list, materials, team, schedule, price, completion criteria, warranty, change rules, daily schedule, safety). The system creates it automatically from the posting answers + the AHSP estimate.
- The Materials Specification is binding in the Scope: every material item states the tier + brand + series/type + colour/colour code + quantity + estimated unit price + reference store; replacing materials is only via a materials change order (the homeowner's written approval). "Buang puing termasuk/tidak" (Indonesian UI string) must be written in the Scope; if included, there is a cost line per rit/m³; B3 (hazardous) waste (paint cans, thinner, asbestos) must be separated.
- Heavy machinery / special tools are stated explicitly in the Scope per job: (a) the worker brings them, (b) the homeowner provides/rents them, (c) rented through the app as a separate cost line; no silent assumptions. If the worker's tool breaks while used on the job, the worker bears it, unless the damage was caused by a site condition the homeowner hid — then the homeowner shares the cost (mediation).
- A safety checklist is in the Scope per trade (recommended PPE, check ladders/scaffolding, switch off the MCB for electricity) — the worker ticks it before starting; a written warning is displayed if the job contains a risk (height, asbestos, electricity) before the worker accepts the job; a job involving work above 2 metres must state in the Scope who provides the safety equipment (ladder/scaffolding/harness) — without that, the job cannot be posted. The platform does not supervise PPE use in the field and does not verify the checklist.
- The homeowner must state in the posting if there are small children, an elderly person living alone (with a family emergency contact), or pets in the house; small children may not be in the work area without adult supervision; pets are secured (cage/separate room) during the work.
- The Scope must be approved by BOTH parties BEFORE the deposit is paid (a blocking gate — the pay-deposit button is not active before both parties approve). The worker views + approves the final scope BEFORE the deposit; the homeowner answers 3 comprehension questions + the "Minta dijelaskan manusia" (Indonesian UI string) button (not scroll-then-Agree — a false formality for elderly/illiterate homeowners).
- Gate expiry: the worker confirms within 24 hours, the homeowner approves within 48 hours; if exceeded, the order is cancelled automatically + the worker's calendar is released.
- "Tidak tahu" (Indonesian UI string) is always allowed in a posting — a "Tidak tahu" (Indonesian UI string) answer triggers a survey, not an empty scope.
- "Selesai" (Indonesian UI string) = the checklist is complete + a same-angle photo (a recommendation, not a hard requirement) + the homeowner's confirmation + a digital handover (can be asynchronous, the two parties do not have to be together). "Selesai" (Indonesian UI string) is NOT the worker's word alone.
- There is no work outside the scope without a formal change order, and no payment for work that is not in the scope. Additional work without an official order = outside the platform's responsibility.
- Scope templates: 6 templates per trade (Stone, Wood, Paint, Ceramics, Ceiling, Odd Jobs), not 3 examples for 129 work items.
- If the original scope cannot be carried out and the change order is rejected: a new status "Lingkup tidak dapat dilaksanakan" (Indonesian UI string) + a pro-rata stop without strike/penalty (see §2.7).
- If the homeowner does not understand the scope: 3 comprehension questions + the "Minta dijelaskan manusia" (Indonesian UI string) button — not scroll-then-Agree.

### 3.2 Unified timers

- One timer per scale: auto-release = the inspection period (Light 24 hours / Medium 48 hours / Heavy 72 hours), starting when the handover is signed — not when the work is claimed "finished" (if the handover is not signed, the C-12 fallback path applies). An inspection period ending without objection = approval.
- All system timers (scope approval, offer acceptance, booking expiry, inspection, warranty, mediation, appeal) are recorded in one and the same timer table — no timer collides with another.
- An order status with no way out is FORBIDDEN: every status must have a defined exit transition (automatic time-based and/or a user action). A stuck "menunggu kedatangan" (Indonesian UI string; "waiting for arrival") status is resolved automatically based on time + evidence (no GPS check-in = worker no-show).
- If the worker submits completion and the homeowner does not sign the handover, raises no objection, and does not respond within 3 working days, the job completes automatically (the inspection period ending without objection = approval), the payout is released in full, and the homeowner gets 1 strike (S-11). A homeowner who delays signing more than 2 times without a verifiable reason gets 1 strike; the third consecutive delay on the same job = the job completes automatically (S-12).

### 3.3 Humane penalties, strikes, and appeals

- The basis of money penalties = that day's team wages; the scale rises 2% → 5% → 10% cancellation; a grace of 60 minutes; cap = the funds still in escrow for that job; a 50% reduction if word is given ≥2 hours before the schedule; a late homeowner also has rules (arrival fee + a 30-minute timer + a 15-minute extension).
- Force majeure (illness, bereavement, disaster, calamity) = no penalty and no strike, for the worker AND the homeowner, with evidence that is reasonable for informal workers (not a formal doctor's letter).
- A worker sick on the day: the "Sakit" (Indonesian UI string) status + the replacement inherits the deposit/price + no strike if there is evidence.
- A worker who gives word and finds a replacement the homeowner approves = no penalty/strike.
- Strikes: 3 within 90 days = stop receiving jobs until reviewed; review SLA 3 working days; the worker can still work during the appeal; decay 90 days; recovery: 5 clean jobs erase 1 strike; appeals with no limit on new evidence; 1 NIK = 1 account.
- The language in the app and documents treats the worker as a partner: the honesty rules are called "Aturan Kejujuran" (Indonesian UI string) and violations are called "pelanggaran" (Indonesian UI string); verification is designed as a welcome, not an interrogation.
- A "Tidak aman di lokasi" (Indonesian UI string) cancellation category without sanction (no penalty, no strike) for a worker OR a homeowner cancelling for a reasonable safety reason (a photo/evidence if possible; informal evidence is accepted). Emergency numbers displayed on the app's emergency screen: 112 (national emergency service), 110 police, 113 fire brigade, 119 medical (Kemenkes PSC — verified from official Kemenkes sources, 20 Nov 2026). The app's emergency button calls the emergency contact + displays the live location.

### 3.4 Ranking and anti-farming

- Ranking formula: Score = 0,30×P(accept) + 0,25×P(complete) + 0,15×Quality + 0,15×Proximity (ETA) + 0,10×Response + 0,05×FairPrice; the score is capped at a maximum of 1,0; all components are scaled 0–1 — Quality = (the E-14 Bayesian rating − 1) ÷ 4 (E-11); distance is counted once (not twice); the idle boost of +0,10 and the busy penalty of −0,05 may not push the score past 1,0.
- New worker starting values: P(accept)=0,5; P(complete)=0,5; Quality: prior rating 3,5 → normalised (3,5 − 1) ÷ 4 = 0,625; Response=0,5.
- P(accept)/P(complete) are separated per scale (Light/Medium/Heavy); micro jobs do not raise the ranking the same way as large jobs.
- Bayesian rating: (total stars + 3,5×5) / (number of reviews + 5). Double-blind 48 hours (aligned across documents). A right of reply/review dispute. Reviews open only after the handover; only from accounts that paid a deposit; helper reviews are separate from homeowner reviews.
- Two-sided rating in Phase 1, in a different form on each side. The worker is rated by the homeowner with 1–5 stars, double-blind, + a text review. The homeowner is rated by the worker with a fact-based structured Homeowner Assessment, simultaneous disclosure (AD-12): automatic facts from system data + two yes/no questions (clear communication? polite behaviour?) + an optional short text review (max 140 characters, moderated). There is no star score or numeric average for homeowners. The worker's rating of the homeowner does not affect the worker's P(accept), and a refusal for safety remains protected (W-06). Repeated factual answers trigger a review, not an automatic strike: "perilaku tidak sopan = tidak" (Indonesian assessment text) 2× within 90 days → an S-19 review. S-35 (the worker leaving a job) + the time/GPS record enter as facts and trigger an S-19/S-20 review. S-20 harassment remains a separate confidential path, not a review.
- Collusion cap (E-17): a maximum of 3 jobs between the same homeowner–worker pair within 90 days count toward the rating.
- Pattern detection: repeated jobs between the same pair, consecutive micro jobs, mass "Saya bisa" (Indonesian UI string) without follow-up (not counted in offers/jobs), and homeowner–worker pairs who cancel and then never transact again on the platform while both remain active — all are flagged for review (not automatic evidence for a sanction).
- Two-way rating extortion ("diskon atau bintang 1" / "bintang 5 dulu baru garansi") (Indonesian examples): an extortion report button + a rule annulling reviews resulting from extortion.
- Reviews only from verified transactions. A worker using someone else's photo as a portfolio: portfolio verification (photo + location + a contactable reference). A homeowner rating before the work is finished: reviews open only after the handover.
- The rate is locked when the worker is chosen; a rate change after being chosen = cancellation + a penalty (bait-and-switch). A refusal after being chosen = a light strike (B-28) + an automatic backup worker (hold-up).
- Price bargaining cannot break through the Red light: the system rejects an agreement below 70% of the median, even if both parties agree. There are no bargaining exceptions.
- The FairPrice component (weight 0,05) is calculated from the ratio of total compensation to the median (total ÷ the applicable cell median — AD-06). Rejection of low-total jobs is protected: a rejection is not counted in P(accept) if the job total is <Rp112.000/day, OR a job below the "Total minimum saya" (Indonesian UI string) the worker set themselves (default Rp112.000, adjustable Rp98.000–Rp168.000); max 5 protected rejections/day (AD-07).
- Gender-blind ranking: the ranking formula has no gender component; reviews that judge a worker based on gender are reviewed and not counted toward the Quality score; the rate bands and price suggestions apply identically regardless of gender. The platform monitors impact per gender periodically (W-14).
- Leaderboard T1 requirement: ≥5 completed jobs with ≥3 different parties within 90 days; gaming patterns do not add leaderboard score + a human review flag. The ownerRating field (objective behaviour data: cancellations, no-shows, paying on time) is stored; the label "Sering membatalkan" (Indonesian UI string) is displayed on the homeowner's card if cancellations are >2× within 90 days.
- Deliberately dragging out daily work: daily work is limited by a day estimate; dragging out needs the homeowner's approval. Materials replaced with cheaper ones (the Hemat tier claimed as Standard): a receipt photo + brand verification; the material difference returns to the homeowner.

### 3.5 Supply, quota, and job feed

- Quota: a maximum of 10 active workers per category per subdistrict; the definition of "active" is in §1.5 (E-02); eviction only if 0 jobs in 90 ACTIVE CALENDAR days — days marked Leave/Mudik do not count (E-03, JK-04); a visible waitlist + a reopening date + notification (E-04); close/open triggers with hysteresis (E-05/E-06).
- Bandung seeding: recruit via worker gathering points (go in person, register on the spot), worker-to-worker referral, banners at building-material stores. Incentives: a "Tukang Perintis Bandung" (Indonesian UI string) badge (displayed on the profile + display priority for the first 30 days) + human onboarding assistance. Referrals do not use money incentives. Commitment criteria: willing to be active ≥3 days/week in the first 90 days + complete ≥1 job within the first 30 days (provisional — field verification).
- Job feed (Worker Mode): the Worker Mode Home is a job feed ("Pekerjaan di dekatmu" (Indonesian UI string), filtered by trade, sorted by distance + fit). The system is NOT pure FCFS: the homeowner posts → matching workers see it in the feed → an interested worker presses "Saya bisa" (Indonesian UI string) → the homeowner sees the list of interested workers (rating, distance, rate) and CHOOSES one. Urgent jobs: the homeowner may activate "auto-match".
- Worker Mode nav (4 tabs): Beranda (Home — job feed) / Permintaan (Requests — incoming direct bookings) / Pesanan (Orders) / Chat. Earnings move to the drawer (checked weekly/monthly).
- A job with no "Saya bisa" (Indonesian UI string) for 24 hours: aging (a boost from the start deadline, not from posting) + radius escalation + a notification to the homeowner if nobody takes it.
- The only worker in a category is on leave: display "tukang kembali tanggal X" (Indonesian UI string) + an offer of the nearest other worker, not "tidak ada hasil" (Indonesian UI string; "no results").
- The job feed only displays jobs on days the worker is available. The job feed card = 15 elements (title, trade, package, scale, location/subdistrict, distance, schedule, price estimate, materials, number of stages, photo, description, homeowner (homeowner rating), start deadline, status).
- Weekly metrics per subdistrict+category (12 metrics): a metric owner + a dashboard + a weekly review schedule. Metric thresholds are proposed internal targets, not public promises.

### 3.6 Helper (kenek)

- The booking unit = the TEAM. The platform pays the helper DIRECTLY via a sub-escrow per person — the helper's money never transits through the worker's hands.
- Tier 0 helper (no account): wages are disbursed directly to the helper ONLY after the helper confirms receipt via an automated phone call to the helper's own number; if there is no confirmation within 48 hours, the funds are held → mediation. The helper's wages never transit through the worker's hands. T0 cap: a maximum of 3 consecutive working days OR Rp500.000 total per order; after that they must rise to Tier 1 (WhatsApp) or Tier 2 (full account). Minimum T0 KYC: the helper shows a KTP and has a bank account/e-wallet in their own name, verified at the first payout — this is the verified helper identity meant by the §3.14 preflight gate for Tier 0 helpers.
- Helpers must have a KTP (adult, 18+). If a wife works as her husband's helper, she must have her own account, her own wages (directly to her account), and her own reputation.
- Helper wages = the maximum of (65% of the worker's wages, the lower bound of the regional range) and ≤85% of the worker's wages; if the regional lower bound exceeds 85% of the worker's wages, the lower bound wins — the 85% cap is suspended (D-16); the Bandung range lower bound is Rp110.000/day (provisional — field verification).
- E-wallets (DANA/OVO/GoPay) are accepted as a payout account — the e-wallet name must match the KTP; if they have neither an account nor an e-wallet, the payout is held in escrow until one is registered (max 30 days, then a human contacts them); cash is not used for payouts.
- Tier 1 (WhatsApp) and Tier 2 (full account) helpers: paid directly to their own account.
- The helper wage floor of 65–85% of the worker's wages, enforced by the system. Fictitious helpers are prevented: GPS check-in + photo + time per team member; without check-in, the helper's sub-escrow is not released. A helper who never checks in gets no payout.
- Disputes per person: a complaint about the worker's result does NOT hold the helper's sub-escrow. One silent helper does not freeze the whole team. The lead worker's penalty does not deduct the helper's sub-escrow.
- A helper who steals or causes damage: the lead worker bears it (the lead worker's responsibility for their helper, written clearly in §4.5 point 5).
- The helper reviews the lead worker: helper reviews are separate from homeowner reviews.
- An "Upah saya dipotong" (Indonesian UI string) button on the helper's receipt, which directly opens a dispute with the receipt as automatic evidence. Random phone audits ask the helper directly whether the wages were received in full.
- A fellow worker (not a helper — a skilled worker of another trade): must be verified + paid directly via sub-escrow; the lead worker is the responsible party. A helper only does rough assistance — not skilled work of another trade.
- The helper receives a share of a forfeited deposit (homeowner cancels ≤24 hours): split proportionally like the sub-escrow from the team's share (90%); the platform levy is 10% (max Rp50.000 per incident) — the helper also loses the working day they had reserved.

### 3.7 Anti-bypass (payment outside the platform)

- Phone numbers and addresses are hidden until the booking is confirmed (leaking a number/address before confirmation follows the tiered sanctions below — account termination only at the top tier of the ladder).
- A number filter in chat: a regex for Indonesian phone numbers + letter-spelling variants ("nol delapan satu dua..." (Indonesian example)) + the keywords "WA", "WhatsApp", "transfer", "rekening" (Indonesian keywords). A message containing a number is flagged + an automatic warning appears: "Pesan ini mengandung nomor kontak. Koordinasi tetap di aplikasi agar pekerjaan Anda terlindungi." (Indonesian UI string). A real filter needs a backend — it enters P7 as a gate; in the demo, the filter behaviour is displayed as a simulation.
- A warning message on the booking screen and the chat screen: "Pekerjaan yang dibayar di luar aplikasi tidak dilindungi escrow, tidak bergaransi, tidak bisa dimediasi, dan tidak menambah rating Anda." (Indonesian UI string).
- A ban on DPs outside the app — written firmly in the T&Cs and on the booking screen: "Jangan pernah membayar DP di luar aplikasi. Dana bahan tidak pernah dilepas tunai ke tukang — pembelian bahan mengikuti Tiga Jalur Bahan (§3.19)." (Indonesian UI string) + a report button ("Tukang meminta DP di luar aplikasi" (Indonesian UI string)) that directly opens a report + freezes the job while it is reviewed.
- The official path for materials funds: materials purchases follow the Three Materials Channels (§3.19) — no materials cash is released to the worker. Requests for materials funds outside the app are forbidden.
- Phone numbers are only open while the job is running + 7 days after it finishes; after that the "Pesan lagi" (Indonesian UI string) button in the app is the only repeat-order path. Contacting off-app to order directly = bypass = 1 strike (S-33). Contacting outside working hours to disturb/demand = a warning the first time, 1 strike if repeated (S-34).
- Tiered sanctions (locked in the T&Cs, enforcement needs a backend + a team — post-Kiroween): warning → temporary freeze → account closure, with a one-time appeal path. Asking for payment outside the platform before the booking is confirmed = a serious violation (straight up one tier). This sanctions ladder applies to violations BEFORE the booking is confirmed; off-app contact AFTER the job finishes follows S-33 (1 strike).
- The cancellation fee still applies if the homeowner cancels and then re-orders off-app with the same worker; a worker who accepts the re-ordered job off-app is sanctioned if proven.
- 1-tap rebook ("Pesan lagi" (Indonesian UI string)) in the order history — with the worker, rate, and schedule pre-filled. Reputation/leaderboard only from on-platform transactions.
- Phase-1 telephony: the telephony features Phase 1 needs (the F-03 automated helper-confirmation calls, the SMS/phone check-in of §3.27, the §4.5 emergency-contact calls, the F-18 proactive calls) are displayed as SIMULASI in the demo and depend on a third-party telephony provider in production. Call masking (a proxy number per job): post-Kiroween (needs a third-party telephony service + a backend). An Upwork-style conversion fee (a legal exit to move off-platform): reviewed post-Kiroween if repeat-order volume is large.

### 3.8 Electricity — 3 tiers

- Tier 1 — like-for-like replacement: replace a component with exactly the same electrical specification (brand/type may differ) without changing the circuit (e.g. replace a switch, socket, lamp fitting of the same kind). Requirement: an "Electrical Competence" badge.
- Tier 2 — new points, MCB replacement, short circuits, new circuits: a formal certificate is mandatory (EL-02). A "Listrik Bersertifikat" (Indonesian UI string) category in the Phase 1 app — only workers whose certificates are verified via the official registry (EL-03).
- Tier 3 — new installations, new panels: licensed contractors. Channelled through the partner directory (Phase 2).
- "Like-for-like replacement" is defined as: replacing a component with exactly the same electrical specification without changing the circuit. If the specification differs or the circuit changes, that is Tier 2.
- The "Kompetensi Listrik" (Indonesian UI string; "Electrical Competence") badge: evidence = an electrical competence certificate (BNSP/LSP) OR a training completion letter + 3 supervised jobs; issuer = a recognised certification body; validity = follows the certificate's validity (maximum 3 years). A "Kompetensi Terbukti" (Indonesian UI string; "Proven Competence") path for those not yet certified: 3 supervised jobs + an exam registration within 90 days.
- "Listrik mati" (Indonesian UI string) is a Tier 2 emergency job in the app: diagnosis + repair if the cause is inside the house; refer to PLN 123 if the cause is outside the house. A response limit of 2 hours — to respond (confirmation + ETA), not to arrive at the location; if there is no response within 2 hours, the job is passed to the next Tier 2 worker (provisional — field verification).
- A renovation containing Tier 2 Electricity or Plumbing is REFERRED to the correct path (Tier 2 in-app per EL-01; Tier 3 to the Phase 2 partner directory) — not left stuck. A brand-new electrical installation from 0 (a newly built house) = Tier 3 (the Phase 2 partner directory, a licensed business entity, NIDI + SLO). A new kitchen connection / new room is not automatically Tier 3: only points on an existing circuit (the panel is still sufficient, no panel replacement, no power upgrade) = Tier 2; a new panel / panel replacement / power upgrade = Tier 3.
- Odd Jobs is NOT a back door for electricity/plumbing: a description containing electricity/plumbing keywords is diverted automatically: Tier 2 work to the in-app certified category (EL-01), Tier 3 work to the Phase 2 partner directory.
- If the house does not yet have an ELCB/RCD in a risky area (bathroom, kitchen, outdoors), the worker must remind the homeowner in writing in the app; the homeowner may order its installation as a Tier 2 job. A written warning in the Tier 2–Tier 3 booking flow: this work needs a NIDI from an accredited installation business entity + an SLO from a Technical Inspection Institution (Lembaga Inspeksi Teknik) (not PLN, not MyTukang) before PLN connects/adds power — accompanied by a list of the nearest LITs (name + contact). The platform does not arrange it, does not accompany the arrangement, and does not charge a fee for it.
- Electricity warranty: 30 days for Tier 2; Tier 1 follows the per-scale warranty (Light 7 days). Bandung per-point prices and the per-point rate light: see EL-08. Property damage from electrical work follows C-08 (EL-09).
- Partner directory: provide 5 example partners clearly labelled "SIMULASI — contoh tampilan, bukan mitra sungguhan" (Indonesian UI string) (a generic name + trade + the city of Bandung + an example contact number, not a real number). In production, the directory only displays verified partners; if empty, display "Belum ada mitra di wilayah ini" (Indonesian UI string) + an opening date.
- A survey before the Tier 2 launch: the number of certified electricians (SKTTK/BNSP) in Bandung; the cost + place of the Bandung electrical certification exam. If verified Tier 2 workers in Bandung are <5 people, Tier 2 still opens with the label "ketersediaan terbatas" (Indonesian UI string).

### 3.9 Stone — BT-06 and BT-08 (dead zones)

- BT-06 concrete slab casting (cor dak): ≤4 m² allowed; 4–9 m² a survey is mandatory, allowed if the survey states it is non-structural; >9 m² referred to an SBU-licensed partner. The limit is enforced cumulatively per address (a 12 m² slab may not be split into 3 "small 4 m² slab" jobs).
- BT-08 foundations: fences/terraces allowed; a 1-room foundation requires a survey, allowed if non-structural; a foundation of >1 room or 2 floors is referred to an SBU-licensed partner.
- Definition of the stone worker's role (for the trade card, skill registration, and the Scope of Work header): a stone worker does light structural work and non-structural wall/floor finishing — brick/block laying, plastering, skim coating, small concrete slab casting (cor dak), fence/terrace foundations, and damp-wall repair — only within the Renovation/Finishing/Repairs packages, not building from zero.
- Standalone waterproofing is Paint work, not Stone; a stone worker only does waterproofing as part of a damp-wall repair.

### 3.10 Packages and multi-talent

- Packages: Renovation, Finishing, Repairs. Building a house from zero is outside MyTukang. The package is chosen on posting screen 0, before choosing the trade; the package up/down rules appear in the summary + when an answer changes.
- Renovation limits: the Three Questions Test (does it touch a load-bearing structure? does it add a floor/a 2nd floor? is it >Rp200 million or >25 workers? — ONE yes = a large project, outside MyTukang) + the One Room, One Floor Rule (attached to an already-standing house, one room/fence, one floor, non-structural, survey mandatory). A house not yet standing (empty land) = building from zero = outside MyTukang. A new kitchen (the main house already exists, no kitchen yet) = Renovation. A new room + a layout change = Renovation. A new masonry fence = Renovation; repairing a fence = Repairs. If the survey finds a load-bearing wall, the order is referred and the survey fee is still paid (the app states this before the survey is ordered).
- If the homeowner asks for building from zero: the app directs them to the SBU-licensed partner directory (Phase 2), not a dead end.
- Multi-talent: a worker MAY have several skills on their profile (verified per skill). A package is split into sub-jobs per trade, each with its own price. A multi-talent worker MAY take ALL the sub-jobs they master — paid per sub-job (more skills worked = more pay). If another worker is available for that sub, the lead worker takes a maximum of 2 subs; if no other worker is available, they may take all. A backup per sub is appointed automatically by the system at booking from the Pool/the next-ranked worker; the backup's name is visible to both parties; if the lead worker is unavailable, the backup is contacted first before the job is cancelled. If the worker lacks a needed skill, they bring a FELLOW WORKER (a skilled worker of another trade, from a regular team or the Pool) and become the lead worker (the responsible party) — NOT a helper (a helper is only rough assistance).
- Class vs package: "Numbers follow the class, requirements follow the package." The work class (Light/Medium/Heavy) determines the numbers: warranty (days) and the inspection timer. (The deposit is not determined by class — it stays 40% of the total order value, A-01; penalties are not determined by class — they are based on that day's team wages, B-01.) The class is assigned by the system at posting from trade × work scale (duration, team size, and complexity per the per-trade classification table in the Appendix to this document); the class is shown in the Scope and approved by both parties before the deposit — without a class assignment, the C-01 timer cannot run. The package (Renovation/Finishing/Repairs) determines the requirements: the mandatory Renovation survey, the Three Questions Test, the package up/down rules. If both state the same thing, the class is used.
- Odd Jobs enters the Repairs package by default; when posting Odd Jobs, the system asks: "Apakah pekerjaan ini menambah/mengubah struktur atau ruangan?" (Indonesian UI string) Yes → Renovation; no → Repairs. If Odd Jobs is finishing (small paint, polishing) → Finishing (chosen by the homeowner on screen 0).
- The lead worker is chosen: the highest rating, then whoever accepted first. The lead worker assigns the sub-jobs; a sub-job is NOT a "job" for ranking (completed jobs are counted per order).
- The deposit is calculated from the package total; funds are released per sub-job after that sub is finished.

### 3.11 Renovation Survey

- A survey is MANDATORY for Renovation. The survey fee is Rp50.000 (provisional — field verification), paid by the homeowner up front, deducted from the job price if it proceeds; if the survey finds the work must be referred, the survey fee is still paid.
- Order: the survey is paid first → the survey result → booking. Not the reverse (a survey needs payment, payment needs booking, booking needs a survey is a circle that cannot run).
- The survey is done by the worker the homeowner chose (or the one the system assigns). A mandatory survey = cannot be refused without cancelling. The payment channel if referred: via escrow (not cash).
- If the original scope cannot be carried out and the change order is rejected: the status "Lingkup tidak dapat dilaksanakan" (Indonesian UI string) + a pro-rata stop without strike/penalty.

### 3.12 Warranty and retention

- Warranty: Light 7 days; Medium 30 days; Heavy 30 days. Free rework by the same worker; if the rework is not done, the warranty retention returns to the homeowner (C-05); beyond that via BPSK/court.
- Warranty retention: 10% of team wages is held during the warranty period, released automatically if there is no warranty claim (see §1.3 C-06).
- The warranty claim window = the warranty period (not 24 hours).
- The warranty for defective replacement materials follows each category's rules (written per category in Specification §18; if that rule does not yet exist, the reference to that rule is removed).
- Warranty per category: Paint 30 days; Ceramics 90 days; Stone 90 days; Wood 60 days; Ceiling 60 days; Odd Jobs 7 days; Leaks 30 days (latent leak defects in completed work — C-11; leak repair jobs are not offered in Phase 1 — §3.15). If it collides with the per-scale warranty, the one that applies = the LONGER one (C-10, provisional — field verification).
- Warranties are distinguished by cause. Free rework ONLY if the defect comes from the worker's work (wrong installation method, not following the specification). NOT free if: (a) materials chosen by the homeowner that are not among the worker's recommendations (written in the Scope); (b) another party changes/disturbs the work after completion; (c) a condition the worker already reported in writing but the homeowner refused to repair. In cases (a)–(c), the worker may offer a paid repair (a new price, a change order); the retention is not used to cover a defect that is not the worker's fault. Proof: photos + Scope + chat.
- Warranty per sub-job: a fellow worker bears the warranty/penalty of their own sub-job (deducted from that fellow worker's payout/retention, not the lead's). The lead worker remains the main responsible party toward the homeowner; if the fellow worker cannot be contacted/does not finish, the lead bears it — then the lead may bill the fellow worker off-platform. The overrun penalty remains the lead's alone (G-16).
- Defective replacement materials: if the defect is due to the worker's work → the worker pays for the replacement materials; if it is a material defect (factory/store) → a claim to the store/factory; if it cannot be claimed, the homeowner pays for the materials, the worker reworks for free.
- Latent defects: a claim window of 90 days after the warranty period ends (a total maximum of 120 days since the handover — the 120-day cap wins: if the applicable warranty period is more than 30 days, the latent window = 120 days minus that warranty period; e.g. Ceramics/Stone 90 days → a latent window of 30 days) for defects that could not possibly be visible at handover (leaks, tiles coming loose, paint peeling due to application). Claim: the homeowner files with a photo + an explanation; the mediator decides from the evidence (before/after photos, the Scope, the rainy season); if a work defect is proven → the worker reworks (the cost of replacement materials follows the rules above). Not from the retention and not from the Emergency Fund — if the worker refuses, the homeowner goes to BPSK/court with evidence from the platform (C-11, provisional — field verification).
- Determining the cause of a material defect vs a work defect: (1) the homeowner reports with a photo; (2) the worker gives a written explanation within 3 working days; (3) the mediator decides from: a photo of the installed material (brand/series visible), the store receipt, the Scope (the agreed tier/brand), and the defect pattern (an even defect = material; a localised defect = work); (4) if it cannot be decided from photos, the mediator may ask the opinion of the materials store (by phone) or another worker as a second assessor (paid by the platform Rp50.000 — provisional). Split: a material defect → a store/factory return/warranty (BH-33); a work defect → the worker reworks for free + the replacement materials are borne by the worker; neither proven → the repair cost is split 50/50 (materials the homeowner's, the worker's labour free).

### 3.13 Disputes and mediation

- Internal mediation is FREE for both parties — stated firmly (not only implied).
- The mediator = the platform's internal mediation team, deciding based on written and published criteria: the Scope of Work + before/after photos + the checklist + the in-app chat. Evidence from outside the app (WA screenshots) is not accepted as primary evidence — only as supporting evidence.
- A response ≤1 working day; a decision ≤3 working days (Light/Medium) or ≤5 working days (Heavy); an appeal 1× within 3 working days.
- A dispute freezes ONLY the funds of the disputed portion, not the whole escrow. Disputes are per stage/sub-job, not per package (a dispute over one stage does not stop a multi-day renovation; money for materials already installed is not held along with it).
- If mediation passes the SLA, the system releases the funds for the verified portion of the work (checklist + photos) and holds only the disputed remainder for mediation; the disagreeing party may escalate: the homeowner to BPSK (free, ≤21 working days) then a small-claims suit (≤Rp500 million, ≤25 working days); the worker directly to a small-claims suit (F-15).
- A third-party arbiter for disputes >Rp1.000.000: reviewed post-Kiroween.
- The dispute window: during the inspection period OR during the warranty period. After the funds are released and the warranty period is over, there are no refunds — what remains is BPSK/court.
- False disputes (an objection without a photo, a "not finished" claim to delay payment past auto-release): an objection requires a photo + a limit on the number of objections + a decision deadline. A dispute decided to be baseless from the evidence = 1 strike for the homeowner; if that dispute held the worker's payout past the mediation SLA, the homeowner compensates the delay loss from their deposit: 1 day's team wages × the number of days the payout was held past the SLA, cap Rp200.000 (provisional — field verification) (S-13).
- Direct settlement: 7 calendar days for direct settlement (homeowner–worker negotiation in the app) before formal mediation; if 7 days do not resolve it, either party may rise to mediation. This timer does not hold funds (the funds stay in escrow); while direct negotiation is open, the inspection period and auto-release PAUSE (status NEGOSIASI, §2.9) and resume when the negotiation closes or escalates to mediation.
- The worker has the right to see ALL the evidence used against them (photos, checklist, chat) before the mediator decides; evidence not shown to the worker may not be used by the mediator.
- A party who stays SILENT during mediation (does not respond within 3 working days after being asked for evidence) → the mediator decides from the available evidence, without waiting; silence does not cancel the mediation.

### 3.14 Money security (the P7 gate)

- An explicit escrow state machine (§2.9); an audit log per transition (who, when, from what status, to what status); an idempotency key on every money transaction; webhook dedup; atomic balances (row-level locks); two independent money legs; immutable transactions + append-only adjustments; escrow isolation per stage/sub-job.
- The platform defines the escrow metadata and verifies its status, but the money is moved by the Payment Partner — the platform itself does not hold funds and the app must not be able to move money itself.
- A preflight verification before work: the Scope approved by both parties + stage 1 funded (the `HELD` status on the server) + the worker's and helper's identities verified (for Tier 0 helpers: the §3.6 minimum KYC). If one fails, the work does not start.
- Account validation at registration (reject if the account number is not found; a 5-minute lock after 3 failed attempts to enter account info within 1 minute). The payout account must be in the same name as the verified KTP.
- The payout account = a whitelist: changing the payout account / phone number / a new device requires a step-up OTP + a 24-hour hold; a new device cannot release escrow / change the payout within the first 24 hours. A banner + the login screen: "MyTukang tidak pernah meminta OTP" (Indonesian UI string).
- Display in the app: "Login baru dari HP [model] pada [tanggal/jam]. Bukan kamu? Ketuk Laporkan." (Indonesian UI string).
- Kill switch: if an abnormal outflow from escrow is detected, the system automatically freezes ALL payouts — automatic and manual — until reviewed by a human.
- A daily automatic escrow reconciliation: the total funds in the holding account = the total recorded escrow liabilities (an invariant check that runs continuously).
- An incident communication plan: who notifies the worker/homeowner, through what channel, within how many hours — if a payout disruption or a security incident occurs.
- Double/late payments: one order may have many gateway payment attempts, but only one success per logical sequence counts; an overpayment is refunded in full (a new transfer).
- Idle funds: escrow funds sit in the Payment Partner's holding account, separate from its operational assets; the Fund Holding Agreement must state explicitly that the holding funds are not the Payment Partner's assets and must be returned to the fund owners if the Payment Partner is liquidated — this agreement must be reviewed by legal counsel before production.
- Slow/down Payment Partner reconciliation: automatic polling every 15 minutes up to 2 hours (not only waiting for a webhook); if a payout is delayed >1 working day, the platform contacts the worker proactively (not waiting to be asked); if >3 working days, payout fails over to the backup Payment Partner (A-18).
- A failed payout transfer: the funds return to escrow (the status returns to HELD with the reason "payout gagal" (Indonesian UI string)) + a notification to the worker "perbarui rekening" (Indonesian UI string) + 1 automatic retry after the account is updated (max 3 working days); if not updated within 3 working days, the funds are held and the worker is contacted proactively (by phone) (F-18).
- Payment Partner verification before launch (a written answer from the Xendit team, not verbal): (a) the disbursement/payout fee per transaction; (b) the maximum limit of funds that may be held in the Xendit escrow balance; (c) commercial terms, sub-account KYC, settlement times. Provisional values until the verification is complete: the disbursement fee is borne by the platform from the fee; if Xendit limits the escrow balance below operational needs, DOKU is activated as a backup (A-18).
- Number change: OTP of the old number → OTP of the new number → a 24-hour hold (cannot release escrow/change the payout). If the old number is lost: recovery via support — the old number + KTP (a KTP photo + a selfie) + 1 security question, human verification ≤3 working days, the new number active + a 24-hour hold; during recovery, payouts/retention are held (F-19).

### 3.15 Availability, posting, and the Earnings screen

- Availability: default working days Monday–Saturday + unavailable dates the worker sets themselves; a booking expires if the deposit is not paid within 24 hours; the job feed only displays jobs on available days; atomic calendar locking when the deposit is paid.
- Posting: 19 core questions + 4–8 questions per trade. Emergency Mode: a short posting + a same-day start (for urgent jobs). The minimum start date is tomorrow for a normal posting.
- Two P3 problems outside the Phase 1 scope MUST be diverted, not offered as Phase 1 jobs: A leaking roof → Phase 2; A clogged drain → Plumbing (Phase 2). "Listrik mati" (Indonesian UI string) is NOT diverted — it becomes a Tier 2 emergency job in the app (§3.8).
- The Earnings screen: a monthly calendar (violet = there are earnings, grey = no job, red = a penalty) + a bottom sheet per day + a job list. No platform deduction line (the worker's fee is 0%) — only penalties. Red ONLY for real penalties, not for days without a job (a day without a job = grey; a rest day is not a loss).
- The worker dashboard: ranking position, where their money is, how much their penalty is — visible on one screen (the position dashboard + the Earnings screen + the Payout entity in the specification).
- Search for a worker by name: a name search field on the Find a Worker screen + a name index; search results are still sorted by ranking as usual, and name matches are displayed first within the ranking order. Favourites: a heart button on the worker card, a favourites list in Account, favourites appear first in search (in ranking order among favourites).
- The Yellow light is explained in everyday language on screen. For the homeowner: "Harga ini di bawah rata-rata Bandung (70–80%). Tukang boleh pasang harga ini — tapi pastikan upahnya masih cukup untuk kerja yang bagus." (Indonesian UI string). For the worker: "Harga di bawah rata-rata — cek lagi sebelum ambil." (Indonesian UI string).
- Support: service hours 08.00–20.00 WIB every day (chat + tickets); a 24-hour emergency phone only for safety/crime incidents; a general response SLA of ≤4 working hours; the dispute SLA stays 1 day (F-11; §3.13, provisional — field verification). Chat: no automatic translation; quick bilingual ID+EN messages are available; the mediator uses Indonesian.
- Offline mode: offline actions (check-in, photos, messages, confirmations) are stored in the device queue and sent automatically when the signal returns, with the original timestamp + the label "dikirim terlambat — [waktu kirim]" (Indonesian UI string); if two actions conflict, the first one sent wins — except check-in, which is decided from its original timestamp (F-25); money actions cannot be made offline (F-25).
- Photos: a maximum of 10 photos per stage + 5 receipt photos; photo retention until the warranty period + the latent-defect window end (a total maximum of 120 days from the handover, C-11) + 30 days — a maximum of 150 days after the handover (then deleted, except photos that are dispute evidence — kept until the dispute is finished + 30 days); job photos do not automatically become a portfolio — they need the homeowner's permission (default NO) (F-21).
- A lost/stolen phone: (1) contact support from another number/phone + state the old number; (2) KTP verification (a KTP photo + a selfie) + 1 security question (e.g. the last helper's name / the last job's address); (3) human verification ≤3 working days; (4) the new number active + a 24-hour hold. During recovery, payouts/retention are held. If the phone is stolen: the old account is temporarily frozen on request; the homeowner/worker is advised to report to the police.
- The homeowner's rating is displayed before the worker accepts a job; rejecting a job does not lower the score if it uses "Tidak cocok" (Indonesian UI string); blocking prevents re-matching with the same homeowner.

### 3.16 The PDP Law and data

- Users can delete their account + personal data including chats; chats are retained only while a job/dispute is active.
- A deleted identity is not stored whole — a keyed-hash (HMAC) blocklist is used to prevent re-registration after an account is closed, without storing the full identifier (the same mechanism for the NIK — EL-03).
- One phone number = one homeowner account. One NIK = one worker account.
- Re-verification only if there is a risk signal (not on every device change). Rankings are not lost because a worker rests.
- Jobs above Rp5.000.000 require the homeowner to undergo additional identity verification (KTP, 1× for the account's lifetime) before booking; below that, a phone + OTP is enough (F-24, provisional — field verification). After the first strike, the homeowner must verify their KTP before they can post again (S-07).

### 3.17 Borongan rules

- Two payment systems (Daily/Borongan) are chosen per job/sub-job; two borongan types (labour only/full) are chosen explicitly.
- The borongan price comes from AHSP + a breakdown per person/component; locked at booking; it does not change because of overruns.
- Termin = stage; each stage is fully funded before it is worked; materials purchases follow the Three Materials Channels (§3.19) — no materials cash is released to the worker.
- Heavy rain that stops outdoor work = the working day is shifted to the next agreed working day, without a penalty for the worker. If the worker has checked in and worked ≥2 hours before the rain stops it: half a day's wages, paid from the running stage's escrow as part of that day's wages (homeowner-funded — §3.27). If <2 hours: no wages for that day, no penalty. A rain day is not counted as a day of delay for the borongan overrun penalty (G-11); the 1-day grace of G-11 still applies. The worker marks the rain day in the app with a photo of the conditions (sky/wet location) — as a note, not forensic evidence. Light rain that does not stop the work (indoor work) = a normal working day.
- Overrun penalty 0,5%/day (a grace of 1 day, a cap of 5% of the borongan price, only if the worker is at fault); extra days' wages Rp0 from the homeowner — except the helper, who is still paid per extra day out of the lead worker's payout (G-12).
- Material price increases: full borongan — the worker up to 10%, the rest a change order; labour-only borongan — the homeowner 100%.
- A worker who absconds: a refund of the unfinished portion + the materials belong to the homeowner + the retention is lost + 1 strike + a replacement with the returned funds.
- Helpers: a separate line in the breakdown, a direct sub-escrow, a floor of 65–85%, the lead worker is forbidden from taking the difference, the overrun penalty does not deduct the helper's sub-escrow.
- Materials bridging by the platform is FORBIDDEN.
- The rate light uses the borongan median per m²/unit (not the daily median).

### 3.18 The plate-based geography model

- The operating unit = one vehicle plate code (H-01). One plate = one operating region: quota, waitlist, metrics, and seeding are counted per plate.
- The first region = plat D (Bandung); the core cluster Babakan Ciparay + neighbouring subdistricts; then expanding within plat D (Cimahi → West Bandung → Bandung Regency), and only then moving to the next plate (H-04).
- Core cluster seeding: 20–50 workers, the first 2–3 categories (H-02). Expansion within a plate follows the opening trigger E-06 (H-03). Moving plates follows H-04.
- The expansion order of the first 8 plates: D → K → F → Z → B (split, H-06) → H → AB → T (H-09; K as the second plate, the core corridor Kudus–Jepara–Pati).
- Plat B is split into 4 operating sub-regions (H-06). Metro Surabaya = L + W combined (H-07). Tangerang Regency is registered per subdistrict (H-08).
- A plate is NOT a hard fence for matching — matching uses radius + ETA; jobs within the same plate are prioritised (the Proximity weight E-11).
- A vehicle plate may NOT be the main proof of domicile; location truth = the subdistrict from the KTP + GPS check-in; the plate code is derived by the system from the subdistrict; an STNK (vehicle registration) is optional as supporting evidence.
- The boundaries of each plate code in Java: D = Bandung City, Bandung Regency, Cimahi, West Bandung; K = Pati, Kudus, Jepara, Rembang, Blora, Grobogan; F = Bogor, Cianjur, Sukabumi; Z = Sumedang, Garut, Tasikmalaya, Ciamis, Banjar, Pangandaran; B = DKI Jakarta, Bekasi, Depok, Tangerang, South Tangerang; H = Semarang, Salatiga, Kendal, Demak; AB = DIY; T = Purwakarta, Karawang, Subang.

### 3.19 Three Materials Channels

- Materials purchases follow the Three Materials Channels (BH-01–BH-35). Materials money is never released as cash to the worker.
- Channel A — Homeowner Buys It Themselves (the daily default): the homeowner buys the materials themselves at a store; the materials do not enter the deposit and do not enter escrow (BH-03). The worker only collects/receives the materials on site; a photo of the materials on site is uploaded (brand/series/quantity visible).
- Channel B — Platform Pays the Store (the full-borongan default; the daily default if the homeowner states they cannot shop themselves): escrow pays the store directly (a transfer/QRIS from the holding account); the store confirms the handover; the worker only collects the goods with identity + a photo of the materials on site (BH-04).
- Channel C — Reimbursement (an exception): only for unexpected findings in the field, amounts below the cap, and workers who meet the trusted tier (BH-19). The worker fronts it first with their own money, shops after the homeowner's approval (BH-20), uploads the 2-photo evidence package (BH-22); funds are released from escrow only after the receipt passes the check. Max Rp250.000/disbursement and max Rp500.000/day/worker (BH-21, provisional — field verification). A worker who cannot front it files a one-tap channel switch to Channel A or Channel B — they do not lose the job.
- The shopping list is approved by the homeowner before shopping; if the homeowner stays silent for 12 hours, it is approved automatically (K-6). A receipt that does not pass the check is not disbursed; a random audit of 10% of Channel C receipts per week (BH-25); receipt violations follow BH-26.
- Leftover materials: full borongan belongs to the worker (unless the Scope states otherwise); daily and labour-only borongan belong to whoever paid; the handover of leftovers is recorded in the app (BH-16).
- Materials transport is a separate cost line; the default is the homeowner pays, the store's free-delivery threshold applies first (BH-14).

### 3.20 Shopping List and Price Ranges

- The Shopping List + Price Ranges system (DB-01–DB-08): the shopping list is suggested from AHSP × Taxonomy; the homeowner chooses the tier/brand, the worker consults (complete/add/remove), locked as the Materials Specification.
- Launch per trade: Paint first (20 work items fully mapped); other trades are opened one by one after their mapping is complete (order: Stone → Wood → Ceramics → Ceiling → Odd Jobs). A trade not yet mapped is not opened; there is no manual mode.
- The price displayed is always a range (min–max) + a city label + the sample date + the source + the warning "harga dapat berubah — konfirmasi ke toko" (Indonesian UI string) + a 7-day estimate validity. The system never displays a single "current" price (DB-06).
- A monthly price refresh by the internal ops team, at the start of each month; the cost is borne from the 10% fee (DB-05).

### 3.21 Suguhan

- The full package SG-01–SG-12: see §1.11.

### 3.22 Total Fairness

- The full package AD-01–AD-15: see §1.12.

### 3.23 Gender — Fair & Safe in Both Directions

- The full package W-01–W-15: see §1.13.

### 3.24 Working Hours, Breaks & Availability

- The full package JK-01–JK-05: see §1.14.

### 3.25 Homeowner Behaviour Sanctions

- The full package S-01–S-37: see §1.15.

### 3.26 Cleanliness, Waste & Neighbours

- The worker must clean the work area every day before going home (sweep + dispose of work waste at the place the homeowner designates); a clean final handover is a condition of "Selesai" (Indonesian UI string) (the final photo shows a clean area).
- Debris removal must be explicit in the Scope (BH-32); if included, a cost line per rit — an initial benchmark of Rp300.000/rit (provisional — field verification).
- Noise hours: 08.00–17.00 WIB for noisy work (grinders, demolition hammers, drills); outside those hours only quiet work; Sundays and national holidays: noisy work only if agreed in writing with the homeowner and stated in the Scope (provisional — field verification).
- Dust to neighbours: the worker must cover/limit dust (tarpaulin/plastic) when working at the house boundary. A proven noise-hours violation = a first warning, a repeat = 1 strike.

### 3.27 Field Conditions

- **Rain:** heavy rain that stops outdoor work = the working day is shifted to the next agreed working day, without a penalty for the worker. If the worker has checked in and worked ≥2 hours before the rain stops it: half a day's wages, paid from the running stage's escrow as part of that day's wages (homeowner-funded — for this ≥2-hour case, the shifted day is not without additional cost). If <2 hours: no wages for that day, no penalty. A rain day is not counted as a day of delay for the borongan overrun penalty (G-11). The worker marks the rain day in the app with a photo of the conditions — as a note, not forensic evidence. Light rain that does not stop the work (indoor work) = a normal working day. Rain is not force majeure (B-24).
- **An emergency in the middle of work** (fire/flood/gas leak/structural collapse): whoever first sees the danger calls the fire brigade/emergency — the app displays the numbers 112/110/113/119 (medical) on the job screen + a 1-tap "Darurat" (Indonesian UI string) button. Everyone gets out first, belongings later; the worker and homeowner inform each other. The emergency day's wages are paid IN FULL for that day if the worker had checked in and worked before the emergency; if the emergency occurs before work starts, no wages for that day, no penalty for either party. Damage from a pre-existing condition (a fragile slab, old cables): not the worker's responsibility if that condition was already reported/outside the Scope; the homeowner bears its repair (a change order or a referral); if the worker caused the emergency through their negligence, it follows C-08 + mediation. Job status: "Ditunda darurat" (Indonesian UI string) — no overrun penalty, the deadline is extended by the number of emergency days. The emergency status is recorded with the time + location + a photo if possible; belongings lost during the emergency follow the theft procedure of §4.3 (report max 24 hours).
- **Transport:** petrol is included in the transport rate of Rp2.000/km; tolls and parking are reimbursed separately with evidence (a photo of the ticket/receipt) if the route passes a toll or the location requires paid parking, and it was stated in the Scope before the job (D-14). A motorcycle breaking down on the road: the worker gives word immediately (chat/phone); the grace of 60 minutes (B-02) applies; if they cannot come that day, it counts as a cancellation due to force majeure (no penalty/strike) if there is evidence (a photo of the motorcycle/workshop); workshop costs are borne by the worker. A traffic accident on the way to the location is treated like an accident on site for the Emergency Fund (a hospital claim of max Rp1.000.000) if proven to be on the way to a confirmed job (a trip check-in in the app). A worker without a motorcycle must state it on their profile ("tidak bermotor" (Indonesian UI string)); jobs that need hauling materials/heavy tools are not offered to a worker without a motorcycle; hauling materials from the store = the responsibility of the party buying the materials (Channel A: the homeowner; Channel B/C: as agreed in the Scope, shipping as a separate line).
- **Children, the elderly, pets:** small children may not be in the work area without adult supervision; if there are children in the house, the homeowner must state it in the posting and keep the children outside the work area. An elderly person living alone: the homeowner/family must state it and appoint a family emergency contact. Pets: the homeowner must state the pets in the house + secure the pets (cage/separate room) during the work; if a pet bites/scratches the worker, the homeowner is responsible for the treatment cost (outside C-08, mediation if disputed); if a pet escapes because the worker opened a door during the work, the worker must help search + report immediately; if the homeowner did not secure the pet despite being warned, the risk is on the homeowner. The worker must keep sharp tools/dangerous materials out of children's reach.
- **E-wallets and access:** e-wallets (DANA/OVO/GoPay) are accepted as a payout account (F-20). The app must be openable on low data (photos compressed, text chat); OTP via SMS still works; if the worker cannot access the app on site (no signal), check-in can be via SMS/phone to the system (a check-in code) — recorded as a check-in with the label "via telepon" (Indonesian UI string). A worker without a smartphone cannot be a lead worker in Phase 1 — their entry path is the T0 helper (WhatsApp/phone).
- **A lost/stolen phone, a changed number:** see F-19 and §3.15.
- **A worker's family emergency:** the one who looks for a replacement is the SYSTEM (not the grieving worker) — the system offers it to the backup per sub (already appointed at booking) then to the Pool. The homeowner's veto right: the homeowner may reject a replacement 1× with a reason (skills do not fit); a 2nd rejection must be accompanied by a strong reason, the mediator decides if disputed. Emergency pause: the status "Jeda darurat" (Indonesian UI string) — the job may be delayed for a max of 7 calendar days without a penalty (no overrun penalty, no strike); if >7 days and there is no replacement, the homeowner may cancel + a refund of the unfinished portion, without a penalty for the worker.
- **Field language/dialects:** a regional glossary — a list of field terms (Sundanese/Javanese) + their Indonesian equivalents in the app, starting from the 30 most common terms (aci, plester, ngaci, bobok, ngedak, etc.) — displayed when that term appears in the Scope. A voice note as a contract supplement: the worker/homeowner may record a voice note explaining the Scope (max 2 minutes) attached to the Scope — the voice note is a SUPPLEMENT, not a replacement for the text (the text remains binding if they conflict). Worker comprehension verification: before accepting a job, the worker answers 2 short comprehension questions about the Scope — if wrong, the system displays an explanation + they may try again.
- **Work tools:** basic hand tools = the worker's property (working capital); special/heavy tools are stated explicitly in the Scope (BH-31). A worker's tool breaking while used on the job: borne by the worker, unless the damage was caused by a site condition the homeowner hid — then the homeowner shares the cost (mediation). Tool rental: if rented through the app, its cost is a separate line in the price (paid by the homeowner, enters escrow); if the worker rents it themselves without stating it, the cost is borne by the worker. A worker's tool damaging the homeowner's property: enters C-08 (max 1× 1 day's team wages, max Rp500.000).
- **Assisted ordering (the elderly/illiterate/without a smartphone):** family as a representative — a child/family member may order on behalf of an elderly homeowner; the account is in the REPRESENTATIVE's name, with the note "dipesan oleh [nama wakil] untuk [nama pemilik]" (Indonesian UI string); the representative's approval of the Scope and payment are VALID as the homeowner's approval if the representative states the family relationship and the homeowner agrees verbally/in writing (recorded in the app); legal responsibility (payment, disputes) lies with the REPRESENTATIVE as the orderer, not with the elderly person who does not use the app. Assisted phone: phone support helps fill in the posting (Phase 1, service hours F-17); a full order by phone without the app = Phase 2. The "Minta dijelaskan manusia" (Indonesian UI string) button remains.

### 3.28 Demo Mode

- Demo Mode is a simulation mode for the demo and judging (Kiroween): NO real money moves — there is no real escrow, no real Payment Partner (Xendit/DOKU are not connected), and no real payout.
- Every screen displaying simulated data or flows MUST be clearly labelled "SIMULASI" (Indonesian UI string).
- Demo OTP: 123456 (fixed, valid only in Demo Mode).
- Simulated in the demo: the example partner directory labelled SIMULASI (§3.8), the chat-filter behaviour (§3.7), the Phase-1 telephony features (§3.7), and other example data labelled SIMULASI. Verification in the demo is KTP + account + references — there is NO criminal background check, and the demo states this honestly (§4.2 point 8).
- The numbers and flows displayed in the demo still follow this document; only the movement of money and its third-party services are simulated.

### 3.29 Account sides and cross-side sanctions (ratified 21 Nov 2026)

**Relation to §1.2 and §1.15.** This section interprets §1.2 and §1.15 for an account that holds two sides. It adds no penalty. On any conflict, §1 governs (Rules of use).

**Account sides.**
- One account per phone number. An account holds one or two sides: the homeowner side and the worker side.
- The worker side is anchored to one NIK (B-23, §3.16): one NIK can activate the worker side on only one account. The NIK is never stored whole; a keyed hash (HMAC) is stored, and the blocklist check runs against hashes (§3.16, EL-03). In Demo Mode the key is a demo key and the raw NIK exists only in the form field.
- At the first login, after OTP, the user chooses a side: "Saya mencari tukang" or "Saya tukang" (Indonesian UI strings). Choosing "Saya tukang" creates the account with the worker side active and its worker profile in draft. A draft profile is not listed in search or on the leaderboard until its KTP/NIK hash, payout account and references are completed (all SIMULASI in Demo Mode, §3.28), through the same form used to add a side later.
- The other side is added later from Account, through that same form. Switching to a side that is not active asks first: "Mode Tukang belum aktif, aktifkan?" (Indonesian UI string).
- Later logins enter the last-used side, remembered per device. After any switch, an arrival line shows on both Home screens for the first 3 sessions (a session is one app load until the tab or browser is closed). The phrase "daftar sebagai" (Indonesian; "register as") is banned.
- Demo accounts: the demo number +62 812-0000-1234 has both sides active and enters the homeowner side on its first open. A fresh number has no side and goes through the side choice. Accounts from earlier builds are migrated with both sides active.

**Sanction state per side.** One function computes, per side: active | restricted (jobs in progress finish, no new jobs, S-02) | suspended with an end date where §1 sets one (B-27: 3 days and 14 days) | closed (permanent). It also returns, per side, whether work may continue during an appeal (B-19, §3.3) and the reasons.

**Three classes.** Every class carries a written reason, a right of rebuttal and an appeal (§4.8; SIMULASI in Demo Mode).
- **Fraud:** affects both sides. The class decides which sides are affected; §1 decides the penalty. A fraud strike is counted on both sides' strike counts, so a restriction or suspension reached under §1 applies to both sides. A code whose §1 penalty is closure closes both sides. No penalty beyond §1 is added.
- **Service:** affects only the side that earned it, still attached to the identity: the NIK for the worker side, the phone and bank account for the homeowner side (B-23, S-07).
- **Safety / permanent closure:** closes the affected side, or both sides where the code says so.
- A KTP already verified for the worker side satisfies the S-07 KTP requirement for the homeowner side.

**Classification table — ratified by the project owner on 22 Nov 2026.**

| Class | Codes | Sides |
|---|---|---|
| Service | B-03, B-04 (money only); B-05, B-09, B-10, B-25 (strike); B-27 (ladder); B-28 (light strike) | worker side |
| Service | B-12, B-13, B-15, S-17 (money only); B-17, S-02, S-09 (restriction); S-11, S-12, S-14, S-16, S-21, S-22, S-24, S-28, S-33, S-34 (strike); S-25 (2 strikes at once); S-19, S-23, S-30 (a warning first, then a strike, as §1.15 states); S-37 (behaviour deposit) | homeowner side |
| Fraud | S-13, S-15, S-27, S-29, S-32 (strike); S-26 (strike, both sides by its own text); S-31 (both accounts closed) | both sides |
| Safety / permanent closure | S-20 (permanent closure and identity blocked: both sides); the §1.15 ladder's final tier, permanent closure for proven serious violations (the affected side) | as stated |
| Not sanction codes (rules, procedures, protections) | B-01, B-02, B-06, B-07, B-08, B-11, B-14, B-16, B-18, B-19, B-20, B-21, B-22, B-23, B-24, B-26; S-01, S-03, S-04, S-05, S-06, S-07, S-08, S-10, S-18, S-35, S-36 | — |

---

## 4. Final Platform Limitations

The MyTukang platform is a marketplace that brings homeowners together with workers — NOT a contractor, NOT an employer, NOT a bank, NOT an insurance company, NOT the police. This section is written in simple language so that it is read by ordinary homeowners and workers, not only legal counsel. If there is a conflict between this section and a legal clause in Platform Limitations v1.0, this section prevails for the meaning promised to users.

### 4.1 What "Jaminan MyTukang" guarantees (exactly 3 things — no more)

The phrase "Jaminan MyTukang" (Indonesian UI string) may only be used if its content is exactly the three guarantees below — no more. If it cannot be guaranteed to appear identically everywhere (the Account menu, the confirmation page, ads, the demo), that phrase is deleted and replaced with "Yang kami jamin" (Indonesian UI string).

1. **Your deposit is held safely and is only released when the work is finished** (or according to the release rules in §1.3 and §2). Funds are never held by the platform in its own account — always in a licensed Payment Partner's holding account.
2. **Work that does not match the written agreement is repaired free within the applicable warranty period (C-05/C-10)**; if the rework is not done, the warranty retention (C-06) is returned to the homeowner; beyond that via BPSK/court.
3. **Disputes are decided from evidence within 3 working days** (Light/Medium) or 5 working days (Heavy) — from the Scope of Work + before/after photos + the checklist + the in-app chat.


### 4.2 What is NOT guaranteed (8 things)

1. **Lost items are not replaced (Rp0).** The platform does not replace valuable items lost in your home — see the theft procedure in §4.3.
2. **Property damage outside the work is compensated at a maximum of 1× 1 day's team wages, and no more than Rp500.000 per incident** — paid by the worker concerned (C-08) (see §4.4). Damage larger than that is resolved via mediation → BPSK → court, with evidence from the platform.
3. **Accidents are not the platform's legal responsibility.** The main protection is BPJS BPU + the Emergency Fund (§4.5). The platform does NOT bridge wages while the worker cannot work.
4. **Work paid for outside the app is protected by nothing** — no escrow, no warranty, cannot be mediated, does not add to your rating.
5. **Additional work without an official change order is not warranted** and is outside the platform's responsibility.
6. **The platform does not guarantee a worker will always be available** — availability depends on the workers registered in your subdistrict; if there is no worker, the app displays when a worker returns + an offer of the nearest other worker.
7. **The platform does not guarantee material prices** — material prices are estimates from the nearest store with a city/date label; the actual price follows the store receipt.
8. **There is no criminal background check in the demo.** Verification in the demo is KTP + account + references — not a criminal record check. Label it honestly in the demo: "belum ada background check kriminal" (Indonesian UI string).

### 4.3 Theft — procedure

1. The homeowner presses "Laporkan kehilangan" (Indonesian UI string) in the app (a maximum of 24 hours after the worker goes home; the report must state the item, its estimated value, and the last location seen).
2. The platform temporarily freezes the suspected accounts (the worker and/or helper who worked at that location that day), for a maximum of 3 working days and only if there is supporting evidence (§4.10).
3. The platform provides the evidence it has: before/after photos (the app's camera, GPS + time stamps), check-in logs (who entered when), and the in-app chat.
4. The platform helps the homeowner report to the police (not replacing the police — theft is handled by the police).
5. If proven (a suspect determination/court decision or an admission), the account is permanently closed + the identity is blocked (cannot re-register).
6. If not proven, the account is reopened and the report is recorded (repeated false reports = the reporter's account is restricted).
7. This procedure applies to ALL roles — the lead worker, the helper, and the fellow worker (the old procedure only existed for the helper).
8. Lost items are NOT replaced by the platform. The only compensation is if the perpetrator is proven and willing to compensate, or via a court decision.

### 4.4 Damage — procedure

1. The homeowner presses "Laporkan kerusakan" (Indonesian UI string) with a photo of the damage (from the app, a time/GPS stamp) — compared with the "before" photo that must be taken from the app before the work starts.
2. The compensation limit: a maximum of 1× 1 day's team wages, and no more than Rp500.000 per incident. Example: a TV worth Rp7.000.000 broken because of the worker — maximum compensation Rp500.000 (if 1 day's team wages are Rp330.000, maximum compensation Rp330.000). This limit is written with a worked example in the document and in the app — not hidden. It also applies to damage to the homeowner's tools used by the worker (on condition of a photo of the tool's condition before and after use) and to property damage from electrical work.
3. Compensation is paid by the worker concerned (deducted from their payout/warranty retention); if the worker refuses, the account is frozen and the homeowner is directed to BPSK/court with evidence from the platform.
4. Damage exceeding the limit: the homeowner may claim via mediation → BPSK (free) → court; the platform helps with evidence.
5. A homeowner who damages it themselves and then claims: the "before" photo from the app is the comparison; a claim without a valid "before" photo is rejected, naming the evidence used (the absence of a valid in-app "before" photo) and the objection path (mediation, §3.13).
6. An insurance scheme with a partner: there is NO insurance partner yet. If an insurance partner exists, its coverage and limits are written here. Until then, the limit above applies — and the app may not write as if there is insurance.

### 4.5 Accidents — who pays the hospital that very day + the Emergency Fund

1. If a worker/helper has an accident on site: the emergency button in the app calls the emergency contact + displays the live location + a check-out timer (if the worker does not check out on time, the system contacts the emergency contact).
2. That day's hospital costs are borne by: the Emergency Fund (a maximum of Rp1.000.000 per incident, claimed with hospital evidence) + the worker's BPJS BPU (if registered). The rest is borne by the worker/family. The platform does NOT bridge wages while the worker cannot work. A traffic accident on the way to the location is treated like an accident on site for the Emergency Fund if proven to be on the way to a confirmed job (a trip check-in in the app).
3. **Emergency Fund: an initial balance of Rp2.000.000 (the platform's operational funds), filled by 5% of every platform fee, a maximum claim of Rp1.000.000 per incident, claimed with hospital evidence (a receipt/costs). If the balance runs out, claims are postponed until the fund is refilled — the emergency fund balance is visible in the app.** The Emergency Fund does not cover materials advance fraud — there is no materials cash advance that can be absconded with (§3.19).
4. BPJS BPU: paid by the worker themselves (Rp16.800/month); only mandatory for risky work. There is NO automatic deduction from payouts — the platform only facilitates registration and information. If a 50% discount applies, display its end date explicitly along with its source; if the end date is not officially confirmed, display only the full price of Rp16.800/month (provisional — field verification).
5. Helpers: the lead worker bears their helper's accidents (the lead worker's responsibility for their helper). BPJS BPU: each person pays their own contribution — the lead worker pays their own BPJS contribution, the helper pays their own BPJS contribution (Rp16.800/month, the same as point 4); the platform only facilitates registration and information for both. BPJS costs are NOT borne from the team wages and are NOT deducted from anyone's payout.
6. The homeowner as the party responsible for the location: the homeowner must communicate known hazards at the location (e.g. a fragile roof, frayed cables, asbestos) before the work starts; if the homeowner hides a hazard they know of, the homeowner shares the responsibility.

### 4.6 Homeowner obligations (checklist before work)

Before the worker arrives, the homeowner MUST:
1. **Store valuable items** (money, jewellery, phones, laptops, important documents) in a locked place — MyTukang does not replace lost valuable items.
2. **Photo the house's condition before the work** — the "before" photo must be taken from the app (not the gallery) + a time/GPS stamp; this photo is the comparison if there is a damage claim.
3. **Never pay a DP outside the app** — materials funds are never released as cash to the worker; materials purchases follow the Three Materials Channels (§3.19).
4. **Provide correct access and information** — the address, the site conditions, known hazards (a fragile roof, frayed cables, asbestos), and who is in the house during the work.
5. **Do not add work without a change order** — additional work is only valid via the official button in the app and is funded into escrow before it is worked.
6. **Do not ask the worker to work outside the Scope of Work** — "tolong sekalian" (Indonesian UI string) without a change order is not warranted.
7. **Provide drinking water and toilet access** — drinking water is always available on site; toilet access during working hours. If the house has no usable toilet, state it in the posting before the worker accepts the job.
8. **State children, the elderly, and pets in the house** — small children are kept outside the work area; an elderly person living alone is accompanied by a family emergency contact; pets are secured (cage/separate room) during the work.

### 4.7 Worker obligations

1. Arrive on time (a grace of 60 minutes) or give word ≥2 hours before the schedule if late/cancelling.
2. GPS check-in + photo + time, per team member, on site.
3. Work according to the Scope of Work; no work outside the scope without a formal change order.
4. Before/after photos from the app's camera (GPS + time stamps) for every stage.
5. Never ask for a DP, a wage advance (kasbon), or payment outside the app.
6. Never bring an unregistered person (a substitute/joki): the person who arrives must be the registered person; if the one who arrives is not the registered one, the order is cancelled + a strike.
7. Guard the homeowner's belongings; do not open drawers/wardrobes/rooms unrelated to the work.
8. Report hazards found on site (frayed cables, cracked structures) via a safety change order — not stay silent and continue.
9. Bring basic hand tools per trade; wear basic PPE (gloves, a mask, safety glasses); a helmet + safety shoes are mandatory for risky work.
10. Clean the work area every day before going home; a clean final handover is a condition of "Selesai" (Indonesian UI string).

### 4.8 Other things that must be written clearly

- **Wage advances (kasbon) and advances outside the app are FORBIDDEN** — for workers AND homeowners. A report button is available in the app.
- **A substitute (joki) (the person who arrives is not the registered person):** a check-in photo + identity verification on site; if the one who arrives is not the registered one, the order is cancelled + a strike for the registered worker.
- **Deposited items:** tools and materials left on site are recorded in the app; responsibility for them lies with the location's owner (not the platform) while they are deposited.
- **An account taken over:** changing the payout account / phone number / a new device requires a step-up OTP + a 24-hour hold; if the takeover happened because the user gave away the OTP, the loss is borne by the user; if because of a system flaw, the platform bears it from operational funds (a maximum of Rp500.000 per incident — this limit awaits review by legal counsel before it is final); the platform helps with account recovery and reporting to the police.
- **A dishonest homeowner:** claiming to have paid (when they have not) — digital payment proof is the only proof; damaging it themselves and then claiming — the "before" photo from the app is the comparison.
- **Disputes:** free internal mediation (a response ≤1 working day, a decision ≤3 working days Light/Medium, ≤5 working days Heavy), an appeal 1× within 3 working days, then free BPSK (≤21 working days) or a small-claims suit (≤Rp500 million, ≤25 working days). Mediation does not close the legal path.
- **Account deactivation:** only with a written reason + a right of rebuttal. No unilateral deactivation without a reason.
- **Worship:** the system does not regulate worship; availability is arranged via the Leave status (JK-04/JK-05).
- **Banned words:** "terbaik", "dijamin 100%", "nomor satu" (Indonesian prohibited words; English equivalents: "best", "one hundred percent guaranteed", "number one") — forbidden in documents, the app, and demo materials.

### 4.9 Borongan limitations

- **Labour-only vs full borongan:** if you choose "tukang yang belikan bahan" (Indonesian UI string) (full borongan), the materials are paid by escrow directly to the store (Channel B) or you buy them yourself (Channel A) — no materials cash is released to the worker; material prices follow the receipt (within a 10% tolerance; beyond that it needs your approval). If you choose "saya beli bahan sendiri" (Indonesian UI string) (labour-only borongan), you buy the materials yourself and the worker is only paid wages. Unexpected material needs in the field follow Channel C reimbursement (max Rp250.000/disbursement, provisional — field verification).
- **The platform does not bridge materials.** MyTukang does not lend money to buy materials. Materials funds come from your deposit already in escrow — not from the platform's money.
- **The borongan price does not change because the work overruns.** If the worker overruns through their own fault, they are charged an overrun penalty (0,5% of the borongan price per day, max 5%) — and they work the extra days without extra pay. If the overrun is because of you (e.g. you change a choice in the middle of the work), the deadline is extended without a penalty.
- **If the worker does not finish the work:** the money for the unfinished portion returns to you; materials already bought with escrow money and at your house are yours; the worker is only paid for the portion already finished and verified.

---

### 4.10 Anti-exploitation of incident procedures

These eight mechanisms apply to all incident, loss, and damage procedures (S-36):

1. Two-way reports (the other party is notified + a 24-hour window to add evidence/their version).
2. Evidence first, freeze sparingly (without supporting evidence only a review, no payout freeze; a freeze only on the disputed portion).
3. A freeze limited to 3 working days, expiring automatically.
4. A before/after item list (an inventory checklist: the homeowner's valuable items in the work area + the worker's tools/materials brought in, confirmed by both parties before and after the work).
5. No cash on site (all money goes through escrow).
6. A check-out protocol with automatic confirmation in 30 minutes.
7. A proven false report = a strike + compensation (from the funds still in escrow for that job, cap = those funds still in escrow).
8. Incidents do not stop recording (check-in/check-out, photos, chats remain recorded; deliberately avoiding recording during an incident is recorded as an aggravating fact).

## 5. Decisions K-1–K-9

| # | Decision | Final value |
|---|---|---|
| K-1 | Platform fee | 10% of total team wages, paid by the homeowner, the worker 0%, cap Rp500.000 per order, a new homeowner's first job 0%. |
| K-2 | First region | Bandung City; dense seeding in Babakan Ciparay + neighbouring subdistricts (one cluster), then expanding outward as supply grows. |
| K-3 | Demo categories | Repairs + Finishing first; Renovation as a second flow if there is time before 25 Nov. |
| K-4 | Emergency Fund | An initial balance of Rp2.000.000 + 5% of every platform fee, a maximum claim of Rp1.000.000 per incident. |
| K-5 | "Jaminan MyTukang" (Indonesian UI string) | Exactly the 3 guarantees in §4.1. (The damage compensation limit of Rp500.000 per incident is a §4.2 limitation — paid by the worker concerned per C-08 — not a fourth guarantee.) |
| K-6 | Shopping list and receipt approval | The shopping list and reimbursement receipts are approved by the homeowner; if the homeowner does not respond within 12 hours, they are approved automatically. |
| K-7 | Borongan overrun penalty | 0,5% of the borongan price per calendar day of delay, after a grace of 1 day; cap 5% of the borongan price. |
| K-8 | Expansion order | K as the second plate; the core corridor of plat K = Kudus–Jepara–Pati (≈3,53 million people). |
| K-9 | Plat B | Split into 4 operating sub-regions: DKI Jakarta; Bekasi (City+Regency); Depok; Greater Tangerang. |

---

## 6. Document Fix List

The document fix list has been moved to a separate working document (daftar-perbaikan-dokumen.md) — a working list, not part of this binding document.

---

## Appendix — Work-Class Classification Table

Adopted on 20 Nov 2026 (round 5) from the legacy Specification (§6, Definition of Scale, and §7, Scale Determination Formula); the values below are the Specification's, unchanged. The class is computed from five factors, the same for everyone: measured volume of work, technical difficulty, risk and hazard, tool and labour needs, and site condition and access. What determines the scale is the volume and the stages, not the name of the task.

| Scale | General characteristics | Examples | Typical duration |
|---|---|---|---|
| Light | A single work point, basic tools, low risk, finished in one visit | Replace a tap, repair a door hinge, patch a hairline crack, replace a lamp and MCB, a light drain blockage | Under 3 hours |
| Medium | Several points or one whole surface, some special tools, needs precision and stages | Paint one whole room, tile one bathroom, repair one side of a leaking roof, install a ceiling in one room | 3 hours – 2 days |
| Heavy | Large volume, staged and multi-day, heavy or special tools, higher risk, often needs a team | Paint a whole house inside and out, total kitchen or bathroom renovation, cast a roof slab, replace a roof frame, tile a whole house | More than 2 days |

Worked example that must hold: painting a whole house is Heavy work. The area of exterior and interior walls, scraping old paint, repairing cracks, skim coating, primer, two finishing coats, height, and the number of rooms make it staged and multi-day work; the system must not classify it as Light merely because the task is called painting.
