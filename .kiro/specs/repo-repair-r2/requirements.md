# Repair R2: Requirements — full repair against Keputusan Final v1.1

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** It is the single source of truth; the rebuilt `.kiro/steering/`
agrees with it. Where any spec, steering file or code disagrees with the Final,
the Final wins. Branch `feat/leaderboard-escrow` (PR #23), after merging `main`
(R1 steering rebuild, PR #24). The repo stays 100% English; UI strings stay
bilingual (id + en). People are named by role only ("the project owner").

## R1 Platform fee (A-05, A-06, A-07, §2.1 point 4)
1. `FEES` holds the decided values: 10% of the total team wage (tukang + kenek),
   at most Rp500.000 per order, 0% on a new homeowner's first job.
2. buyer_price = deal price + fee; seller_payout = deal price (tukang 0%); both
   computed once at booking, never recomputed.
3. The booking screen shows the real fee amount; no "not decided yet" path.

## R2 Deposit (A-01, A-02, BH-03, E-21)
1. Base = team wages + materials passing through escrow (no fee, no transport,
   no Channel A materials). 40%, at most Rp1.500.000, NO minimum.
2. Address total <= Rp500.000: the full value into escrow up front (1 stage).
3. Active jobs at the same address are summed for the threshold and the cap.

## R3 Stage plan (§2.10)
A stage is a termin with its own cost composition. The deposit counts toward
Stage 1; the homeowner tops up the shortfall so Stage 1 is fully funded before
work starts. No "stage 1 = the deposit" model.

## R4 Retention per stage (C-06, §2.9)
10% of each person's wage is carved out at EVERY stage release; each stage goes
PAID -> RETENSI_DITAHAN; released per person when the warranty ends.

## R5 Per-person money (F-03, §2.1)
Releases and cancellation forfeits are per person; kenek money never passes
through the tukang; forfeits split the team share proportionally.

## R6 State machine (§2.9) and dispute scope (§3.13)
1. States NEGOSIASI, RETENSI_DITAHAN, LINGKUP_TIDAK_DAPAT_DILAKSANAKAN; edges
   RELEASED -> HELD and PAID -> RETENSI_DITAHAN; no IN_PROGRESS -> DISPUTED.
2. A dispute freezes only the disputed stage; undisputed stages still release.
3. The ledger never records unfunded money as funded (no `balance` row).

## R7 Cancellation (B-10..B-15, A-19)
Exactly 24 h is the < 24 h tier; 90/10 (platform cap Rp50.000) at every tier;
a tukang cancelling = full refund + 1 strike; one money model only (the legacy
100%-held / 24 h full-refund quote retired).

## R8 Scope of Work (§3.1): 11 parts incl. the daily schedule and safety.
## R9 Warranty per category (C-10), the longer of class and category wins.
## R10 Change orders (D-11, D-12, §2.8)
System-priced from the AHSP basis (or extra team days at the locked rates);
funding = price + fee on the wage part; photo mandatory; safety type pauses
work 72 h without penalty.

## R11 Chat (§3.7) and offers (§3.4, G-04)
The full fixed anti-bypass sentence; offers bounded by the median (never below
70%); the rate locks when the tukang is chosen; nothing re-plans after booking.

## R12 No demo fallback (DB-01): unmapped jobs show "price not yet verified" and cannot be booked.
## R13 Matching: Quality = (Bayesian rating - 1) / 4; FairPrice = min(1, total / median).
## R14 Leaderboard (E-25, E-22)
Profiles show only the badge + review rating; the E-22 gate (>= 5 eligible jobs
from >= 3 homeowners after the pair cap); progress line on the own standing
view; zero eligible jobs = 50 + "Tukang Baru"; the quality component uses the
E-14 Bayesian rating; unit tests for the gate.
## R15 Orders empty state (tukang mode) and Beranda entry cards (both roles); the
   owner card reads "Peringkat tukang di kotamu" / "Top-rated tukang in your city".
## R16 Labels: "Disarankan" / "Recommended"; SIMULASI on the leaderboard and
   search screens (§3.28); no invented beginner label.
## R17 Material prices as ranges with city, sample date and source + the DB-06 warning.
## R18 "Listrik mati" is an in-app Tier 2 job (EL-01, §3.15).
## R19 Privacy scrub; R20 reference images archived outside the repo + photo provenance.
## R21 English enum identifiers in code, specs, steering, STATUS and tests.
## R22 Sub-jobs (G-19): only if the stage machinery fits; otherwise a recorded gap.

## Acceptance
`node --test` and `node tests/smoke.mjs` fully green, with new tests for R1, R2,
R6, R7, R13, R14. The affected specs cite the Final as their governing source.
