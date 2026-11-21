---
inclusion: fileMatch
fileMatchPattern: ["lib/pricing/**", "lib/estimate.js", "lib/config.js", "lib/escrow/**", "lib/change-order.js", "lib/scope.js", "lib/format.js", "data/ahsp.js", "data/ahsp-se47-2026.json", "data/prices.js", "tests/pricing.test.mjs", "tests/properties.test.mjs"]
---
# Pricing rules — MyTukang
Source of truth: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final v1.1, round 5). If this file and the Final disagree, the Final wins. A rule found only in a legacy document has no force.

## Number format
- Indonesian style everywhere money or decimals appear in UI and docs: Rp150.000 (dot as thousands separator, no space after "Rp"), decimal comma (0,5%; 3,5). Code stores integer rupiah; formatting happens only at display.

## AHSP-based pricing
- Prices come from AHSP (Permen PUPR 8/2023 + SE 47/SE/Dk/2026 only): estimate = sum of volume × unit price, labour coefficients per role (worker / tukang / head tukang / foreman). Coefficients not verified from the official text are labelled "belum terverifikasi" (Indonesian UI string) and never enter final totals (D-11). Never invent a coefficient.
- Change orders and borongan prices are calculated by the system from AHSP + rates (D-11, G-03, G-13); a borongan price shows a per-person and per-component breakdown; there is no lump-sum price.
- Material prices are shown as a range (min–max) + city label + sample date + source + "harga dapat berubah — konfirmasi ke toko" (Indonesian UI string); never a single "current" price (DB-06). An estimate is valid 7 days (BH-18).

## Platform fee (A-05–A-07, K-1)
- 10% of total team wages (tukang + kenek). Paid by the homeowner on top of the wages; the tukang pays 0%.
- Cap: Rp500.000 per order.
- A new homeowner's first job: 0% (once).
- Not charged on suguhan, transport or materials.

## Deposit (A-01, A-02, E-21)
- 40% of the A-01 base. Base = team wages + materials passing through escrow (Channel B; Channel C only once funded by a change-order top-up). The platform fee and transport are NOT in the base; Channel A materials are not in the base.
- Maximum Rp1.500.000. NO minimum.
- Orders totalling ≤Rp500.000: the full value enters escrow up front (1 stage).
- Cumulative per address: if the ACTIVE jobs at one address total >Rp500.000, they are one package for the deposit (40% of the active total, the Rp1.500.000 cap applied cumulatively). Completed and paid jobs are excluded.
- The deposit counts toward Stage 1; the homeowner tops up any Stage-1 shortfall before work starts; every later stage is fully funded before it is worked (A-03).
- Worked example (§2.2): team wages Rp660.000 + materials Rp450.000 = Rp1.110.000 → deposit Rp444.000; fee Rp66.000 is outside the base.

## Rate light (traffic light — D-01–D-06)
| Band | Range vs the cell median | System behaviour |
|---|---|---|
| Green | 80–120% | Recommended band |
| Yellow | 70–<80% | Permitted discount band, explained in everyday language |
| Red | <70% | REJECTED by the system, even if both parties agree; no bargaining exception |
| Premium | >120% up to 200% | Permitted, shown clearly; above 200% is not allowed |
- Seed median: Rp140.000 (AD-06) from the Wage Supplement until the cell reaches ≥10 transactions AND ≥5 tukang (D-05).
- Only the rate light applies; there is no ±40% (P10–P90) range (D-06).
- Double floor (AD-01): cash wages below Rp98.000/day (70% of the seed median) are Red and blocked whatever the suguhan mode. The blocking test uses cash wages only; the band label uses total compensation (AD-02); suguhan raises the label at most one tier (AD-04).
- Borongan uses the borongan median per m²/unit with the same bands (G-17).

## Transport (D-07, D-14)
- Rp2.000/km per person per day.
- Free for ≤2 km (once per person per day).
- Maximum Rp100.000 per person per day (provisional — field verification).
- Petrol is included; tolls and parking are reimbursed separately with a ticket/receipt photo if stated in the Scope before the job.

## Other price rules
- Minimum price per order: Rp100.000 (D-08).
- Holiday rate +25%, emergency rate +50% of team wages, only for the day/hours concerned; premiums do not stack — the highest applies (D-13, provisional).
- Kenek wage: 65–85% of the tukang wage, regional floor per D-16 (Bandung lower bound Rp110.000/day, provisional); below 65% is rejected (F-01).
- Change orders: de minimis <Rp50.000 AND <15 minutes; total change orders at most 50% of the deal price; escrow topped up (price + 10% fee) before the extra work (D-09, D-10, §2.8).
- `buyer_price` and `seller_payout` are calculated once at booking and recorded, never recalculated at payout (§2.1).
