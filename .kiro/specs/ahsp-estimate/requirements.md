# AHSP Estimate Engine (P4): Requirements (Feature Spec, Requirements-First)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: no demo fallback for unmapped jobs (DB-01); material prices as ranges with city, sample date and source (DB-06); the pay key `daily` (was `harian`) and the AHSP roles `head` / `foreman` (were `kepala` / `mandor`).

Sources: `.kiro/steering/` (tech.md "AHSP estimator", "Pricing rules";
structure.md data model `Estimate`, `Material`, `TeamMember`), STATUS.md, the
owner brief for P4, `data/catalog.js`, `data/prices.js` and
`data/ahsp-se47-2026.json` (18 items extracted from SE Direktur Jenderal Bina
Konstruksi Nomor 47/SE/Dk/2026, Lampiran VI).

Coefficient rule: `data/ahsp-se47-2026.json` is the ONLY coefficient source.
No coefficient is invented, edited or taken from Permen PUPR 1/2022 (revoked).
Prices come only from `data/prices.js`; wages only from the seed tukang in
`data/tukang.js`. No new price or wage number is invented.

Language note: the repo is English only. Indonesian words in quotes are UI
strings and live only in `lib/i18n/id.js`.

## User stories
- As a homeowner, I want a price estimate built from the official AHSP
  coefficients, so that I can see what a fair full-team price looks like.
- As a homeowner, I want to see every role, every material and every rounding,
  so that I trust the number and can compare tukang offers.
- As a tukang, I want the deal price to include my kenek and transport, so that
  the price is never just my own wage.

## A. Job to AHSP item mapping (EARS)
A1. THE SYSTEM SHALL map catalog jobs to AHSP items as follows (codes from
    `data/ahsp-se47-2026.json`):
    - paint_interior -> 3.8.10.1 when the condition is "new_area" (new wall),
      else 3.8.11.1 (old wall); plus 3.8.2 (washing) when the wall was painted
      before.
    - paint_exterior -> 3.8.10.2 (new wall) / 3.8.11.2 (old wall), same rule.
    - ceiling_paint -> 3.8.20.1 (interior) or 3.8.20.2 (exterior: room
      "terrace" or "yard").
    - paint_wood_metal -> 3.8.4 when the surface is wood; metal or unknown
      surface stays on the demo estimate.
    - brick_wall, fence_wall -> 3.6.1.8.
    - wall_plaster, wall_crack -> 3.7.4 + 3.7.8.
    - floor_tiles, broken_tiles -> 3.9.8.6 when the tile answer is 40x40
      ("plain_40"), else 3.9.8.4 (default).
    - bathroom_tiles -> 3.10.1.4.
    - ceiling_new, ceiling_damaged -> 3.5.2.2.1, plus 3.5.2.6 per metre of
      perimeter when the homeowner chooses a ceiling list (cornice).
    - door_install -> 3.11.1.11 + 3.11.3.4.
A2. "Painted before" SHALL be derived from the painting condition: "faded",
    "peeling" and "damp_mould" mean the wall carries old paint. "new_area"
    means a new wall; "unknown" means an old wall that is not washed (the
    survey is mandatory for "unknown" already).
A3. WHERE a job is not in A1 (or the A1 rule falls back) THE SYSTEM SHALL show
    "Harga belum terverifikasi" (Indonesian UI string; English "Price not yet
    verified") instead of a price, SHALL never add a demo figure to an AHSP
    total, and the job CANNOT be booked (DB-01: no demo fallback, no manual
    mode); STATUS.md lists the job as not yet verified.
A4. Material prices are RANGES (DB-06): every price item carries a min-max per
    tier, the city, the sample date and the source; every screen shows the
    range + city + sample date + source + "harga dapat berubah — konfirmasi ke
    toko" (Indonesian UI string) and the 7-day validity (BH-18). The range
    midpoint is only the arithmetic basis of a total, never shown as "the price".

## B. Volume
B1. Volume SHALL follow the existing posting basis rules
    (`lib/estimate.js` `quantity`): area = length x width; wall = length x
    height; roomWalls = 2 x (length + width) x `POSTING.wallHeight`.
B2. WHERE an AHSP item is priced per metre (3.5.2.6) THE SYSTEM SHALL use the
    perimeter 2 x (length + width) of the measured area.
B3. WHERE a job is counted in points but its AHSP item is per m2 or per metre
    (door_install, paint_wood_metal) THE SYSTEM SHALL convert with a stated
    geometry assumption from `lib/config.js` (`AHSP_GEOMETRY`), shown on screen.
B4. WHEN a volume is 0, negative or not a number THEN THE SYSTEM SHALL reject
    it (no estimate), as the posting flow does today.

## C. Pricing engine (pure functions, `lib/pricing/`)
C1. Labour SHALL be listed per role: Pekerja (kenek), Tukang, Kepala Tukang,
    Mandor. For each item: coefficient (OH per unit) x volume = OH; per role:
    total OH x daily wage = cost.
C2. Wages SHALL come from the seed tukang only, as low / mid / high with a
    reason: Tukang = seed "builder" rates whose skills match the job (all
    builders when none match); Kepala Tukang = seed "head_builder" rates;
    Mandor = seed "foreman" rates; low = lowest, mid = median, high = highest.
C3. The kenek (Pekerja) wage SHALL be a separate line, starting from the seed
    "helper" rate and clamped to 65%-85% of the Tukang wage of the same band
    (floor 65%), with the reason shown when it is raised or lowered.
C4. Transport SHALL be a separate line per person per working day
    (`PRICING.transportPerPersonDay`). WHILE the rate is not set (null) THE
    SYSTEM SHALL show the line as "not set yet" and SHALL not add it.
C5. Materials: quantity = coefficient x volume. WHERE `data/prices.js` defines
    a package size THE SYSTEM SHALL round up to whole packages (cement 50 kg
    bag, paint 5 kg pail); bricks are bought by the whole piece and priced per
    1000; sand is priced per m3 with no package. A material with no price in
    `data/prices.js` SHALL be shown with its quantity and "not in the example
    price list" and add nothing.
C6. Equipment lines SHALL be shown when an item lists equipment (none of the
    18 items does).
C7. Materials SHALL be priced in three tiers, Hemat / Standar / Premium
    (economy / standard / premium), with the brand examples already in the app.
    Switching the tier SHALL update all totals at once.
C8. WHERE a price in `data/prices.js` is more than 30 days older than today
    THE SYSTEM SHALL mark the line "belum terverifikasi", exclude it from the
    total and show the excluded amount.
C9. THE SYSTEM SHALL compute BOTH a Harian (daily) and a Borongan (lump sum)
    total from the same AHSP basis:
    - Borongan labour = sum over roles of OH x wage (the AHSP unit price).
    - Harian labour = whole working days for the on-site team (Tukang and
      kenek OH divided by the team size, rounded up) x the team's daily wages,
      plus the Kepala Tukang and Mandor OH x wage.
    Both add the same materials and transport. The deal price is the full team
    price.
C10. Every estimate SHALL carry its AHSP item codes and the source
     "SE 47/SE/Dk/2026 Lampiran VI".

## D. Traffic light (Keputusan Final D-03)
D1. For a price P and the median M (the AHSP mid-wage total of the chosen tier
    and pay system): Green 80%-120%; Yellow 70% to below 80%; Red below 70%
    (blocked); Premium above 120% up to 200% (allowed); above 200% blocked.
D2. THE SYSTEM SHALL show the bands as rupiah ranges on the estimate.

## E. Screens
E1. WHEN a mapped job reaches the summary step THEN THE SYSTEM SHALL show the
    AHSP breakdown (codes, volume, labour per role, kenek, transport,
    materials with tiers and packages, excluded lines, Harian and Borongan
    totals, traffic-light bands) and the sticky total SHALL be the AHSP total
    of the chosen pay system and tier.
E2. WHEN a mapped job is published THEN its post SHALL store the AHSP result,
    and Pesanan and the job page SHALL show the AHSP summary (codes, total,
    excluded amount). Unmapped jobs keep today's SIMULASI demo presentation.
E3. The posting flow SHALL ask the extra answers the mapping needs: ceiling
    list yes/no (ceiling_new, ceiling_damaged) and surface wood/metal
    (paint_wood_metal), on the design step.
E4. Every AHSP screen keeps the SIMULASI label: the prices are demo store
    prices and the wages are demo seed rates, not a quote.

## F. Tests
F1. Property tests (seeded, at least 100 iterations each), tagged
    `// Feature: ahsp-estimate, Property N: <title>`:
    1. total Hemat <= Standar <= Premium;
    2. total is non-decreasing in area (fixed team and answers);
    3. material quantity = volume x coefficient before package rounding;
    4. kenek wage always within 65%-85% of the Tukang wage;
    5. the traffic light is never Red at >= 70% of the median and always
       blocks below 70%.
F2. Unit tests pin 3.6.1.8 and 3.8.11.1 to the exact coefficients in
    `data/ahsp-se47-2026.json`.
F3. Worked example: paint_interior, one 3 x 4 m room, old wall -> breakdown
    cites 3.8.11.1, labour 0.0500 / 0.0500 / 0.0050 / 0.0017 OH per m2 and
    materials 0.120 kg primer + 0.180 kg interior wall paint per m2, scaled by
    the wall area (42 m2).
