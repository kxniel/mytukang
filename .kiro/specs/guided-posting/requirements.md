# Guided Posting (revised, P3): Requirements (Feature Spec, Requirements-First)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: "Listrik mati" is an in-app Tier 2 emergency job (EL-01), not a redirect; no demo price for unmapped jobs (DB-01); price ranges (DB-06).

Revision of `.kiro/specs/archive/guided-posting-v1/` (superseded). Sources:
`.kiro/steering/` (product.md, design.md, tech.md, structure.md), the final
approved mockup `mockup/index.html` (nav source of truth) and the owner brief
for this session (Package screen 0, Daily/Borongan, 3 redirected problems,
4-tab nav, three-state availability JK-04).

Language note: the repo is English only. Quoted Indonesian words are UI
strings and live only in `lib/i18n/id.js` (marked "(Indonesian UI string)").
Every string exists in Bahasa Indonesia AND English; English mode shows no
Indonesian text.

## User stories
- As a homeowner who is not good with apps, I want to describe a job by
  tapping big cards, so that tukang get a clear, measurable job and I never
  type a long message.
- As a homeowner, I want my published job to show up in Pesanan (Orders) with
  its status, so that I can find it again.
- As a tukang, I want my status to be Tersedia / Bekerja / Libur without
  managing it all day, and to take a day off only when I choose to.

## A. Posting flow (EARS)
A1. WHEN the homeowner starts a posting THEN THE SYSTEM SHALL show screen 0
    first: choose a Package — Renovasi, Finishing or Perbaikan (UI word
    "Paket" (Indonesian UI string); English "Package") — before any trade.
A2. WHEN the homeowner asks to build a house from scratch THEN THE SYSTEM SHALL
    NOT offer it as a package and SHALL open a referral screen to the
    SBU-licensed partner directory (Phase 2) with a way back (never a dead end).
A3. WHEN a package is chosen THEN THE SYSTEM SHALL show the 6 trades as big
    cards with one example sentence each: Batu, Kayu, Cat, Keramik, Plafon,
    Serabutan (English: Masonry, Carpentry, Painting, Tiling, Ceiling,
    Handyman), using the final trade icons from `mockup/assets/icons/`.
A4. WHEN a trade is chosen THEN THE SYSTEM SHALL show everyday-language jobs
    from the job catalog for that trade and package, the most common first,
    the rest under "See all" with a search box.
A5. WHEN the homeowner picks or searches for a leaking roof or a clogged drain
    THEN THE SYSTEM SHALL redirect: leaking roof -> Phase 2 (Roofing); clogged
    drain -> Plumbing (Phase 2). These two SHALL never be offered as a Phase 1
    job (no draft, no publish).
A5a. "Listrik mati" (power outage) is NOT redirected (EL-01, §3.8, §3.15): it is
    a Tier 2 "Listrik Bersertifikat" emergency job inside the app
    (`#/power-out`). One question decides the path: the cause is outside the
    house (neighbours / street lights out too) -> PLN 123 guidance only; inside
    the house (or not sure) -> diagnosis + repair by a tukang with a verified
    Tier 2 certificate, response within 2 hours (EL-07), Bandung per-point
    labour ranges (EL-08), 30-day warranty (EL-04), the NIDI/SLO warning
    (EL-05). New installations, new panels and power upgrades stay Tier 3: the
    certified partner directory (Phase 2).
A6. WHEN a job is chosen THEN THE SYSTEM SHALL ask guided questions, one topic
    per screen, as big choice cards, in this order (a topic is skipped only
    when it does not apply):
    1. work type: install new / repair / replace fully / demolish;
    2. photo of the condition: REQUIRED for repair, replace, demolish (and
       "don't know"); optional for install new;
    3. room and floor;
    4. size: length x width or length x height (diagram + presets +
       "Tidak tahu — minta tukang mengukur" (Indonesian UI string; English
       "Don't know — ask the tukang to measure")), or a count for point jobs;
    5. current condition, specific to the trade;
    6. materials: a tier per material — Hemat / Standar / Premium / Tidak
       tahu (English Economy / Standard / Premium / Don't know) with example
       brands and a picture (skipped when the job has no listed material);
    7. design (only for jobs where design matters: paint colour, tile look,
       ceiling model, door model);
    8. payment system: Harian (Daily) / Borongan (Lump sum), each with when
       it fits. Borongan SHALL be offered only when the scope is clear and
       measured (size known, condition known, work type known); it SHALL
       never be selectable for a repair whose condition is unknown;
    9. team size: the system suggests 1, 2 or 3; the homeowner can change it;
    10. schedule: a start date from tomorrow to today + 60 days, and an
        arrival window 08.00–10.00 / 10.00–12.00 / 13.00–15.00 / Fleksibel;
    11. access and location;
    12. meals and survey, only for Medium and Heavy jobs.
A7. "Tidak tahu" (Don't know) SHALL always be allowed where it makes sense.
    A "don't know" on work type, size or condition SHALL make a survey
    mandatory and SHALL never produce an empty scope (the scope then says
    what the survey decides).
A8. There SHALL be no long typing anywhere: answers are cards, steppers,
    chips, a date picker and the photo. The only text box is the short job
    search on the job screen.
A9. WHEN all questions are answered THEN THE SYSTEM SHALL show an expandable
    summary of 12 lines — package, trade, job, work type, size, class,
    duration, materials, team, wage, total, schedule — each with a "Change"
    link, before publishing.
A10. (Superseded by P4 and repair R2.) A job with an AHSP mapping shows the
    AHSP estimate; a job without one shows "price not yet verified" and cannot
    be booked (DB-01). Material prices are ranges (DB-06). No AHSP coefficient
    is ever invented.
A11. Every tap SHALL save the draft at once (auto-save, as in v1). Closing and
    reopening the app SHALL restore the answers and the step. A draft is
    deleted only after a confirmation sheet.
A12. WHEN the package is Renovasi THEN THE SYSTEM SHALL ask the Three-Question
    Test (touches a load-bearing structure? adds a floor? over Rp200 million
    or over 25 workers?) and the One Room, One Floor rule (existing standing
    house, one room, one floor). ONE "yes" (or "no" on One Room, One Floor)
    SHALL refer the job out of MyTukang (referral screen, Phase 2 partner
    directory).
A13. WHEN a survey is mandatory (always for Renovasi; on any "don't know"
    from A7; or when the homeowner asks for one) THEN THE SYSTEM SHALL state
    the survey fee Rp50.000 (proposal), paid by the homeowner in advance and
    deducted from the job price if the job goes ahead, and that the fee is
    still paid if the survey finds a load-bearing wall and the job is
    referred — BEFORE the survey is ordered. Booking a tukang for that job
    SHALL be blocked until the survey is done.
A14. WHEN a job is published THEN THE SYSTEM SHALL list it in the homeowner's
    Pesanan (Orders) with its status: "Menunggu survei" / "Survei
    dijadwalkan" / "Mencari tukang" (English "Waiting for survey" / "Survey
    scheduled" / "Finding a tukang"). (v1 never listed published jobs.)
A15. After publishing, the app SHALL show the matching tukang (by skill,
    nearest first, never a tukang who is Libur), linked to the existing
    worker profile.

## B. Navigation (mockup v4.4 is the source of truth)
B1. THE SYSTEM SHALL show a floating, frosted pill nav: 64px tall, padding
    6px, 999px radius, inset 16px from the sides and 22px above the
    bottom, background rgba(26,16,51,0.60) light / rgba(34,21,68,0.60) dark /
    rgba(26,16,51,0.65) Halloween, backdrop blur 18px + saturate 1.4 (with
    -webkit-), 1px inset hairline rgba(255,255,255,0.07) plus a soft shadow.
B2. FOUR tabs, icon + text label each. Homeowner mode: Beranda / Cari /
    Pesanan / Chat (EN Home / Search / Orders / Chat). Tukang mode: Beranda /
    Permintaan / Pesanan / Chat (EN Home / Requests / Orders / Chat).
B3. Active tab: a solid 56x32px tonal indicator pill #46335E (Halloween
    #54331A), no ring, filled icon `dark/<name>.svg` (Halloween
    `halloween/<name>.svg`). Inactive: outlined `dark/<name>-outline.svg`.
    Icons 24px with drop-shadow(0 1px 2px rgba(0,0,0,0.35)).
B4. Labels 12px, 4px under the indicator, 600 #E8DEF8 active / 500 #9CA3AF
    inactive, never truncated. Each tab's aria-label carries the full name in
    the current language plus the badge count.
B5. Badges: a 16px red pill #FF3B30 with a white bold number on Pesanan and
    Chat, anchored to the indicator's top-right corner, shown only when the
    count is above 0.
B6. Akun (Account) SHALL be opened from the header avatar, not from a tab.
B7. Both languages and both themes (and Halloween on/off) SHALL keep working
    on every screen. Sticky action bars float 16px clear of the pill (102px from the bottom).
B8. Owner correction (this session): bar 64px, padding 6px, indicator 56x32,
    icon 24px replace the mockup v4.4 values 76px / 8px 6px / 64x32 / 22px.
    The same numbers are written to `mockup/index.html` and
    `.kiro/steering/design.md` in this PR, so app, mockup and steering match.

## C. Worker availability: three states (Keputusan Final JK-04)
C1. The old Aktif/Libur idea is replaced by three states: Tersedia
    (Available), Bekerja (Working), Libur (Off).
C2. Tersedia SHALL be automatic when the tukang is not Libur and has no job
    in progress.
C3. Bekerja SHALL be automatic while a job is in progress and SHALL return to
    Tersedia automatically at handover.
C4. Libur SHALL be manual only: only the tukang changes it; the system never
    forces a rest. While Libur the tukang SHALL be hidden from "Tersedia Hari
    Ini" (Available Today) and from matching.
C5. WHEN Libur is switched on during a job in progress THEN it SHALL take
    effect only AFTER that job is handed over; the job in progress is never
    interrupted (status stays Bekerja until handover).

## Must not
- Change the login flow (OTP 123456, SIMULASI label, lock rules).
- Use real money, real payment, a backend, a network call or a new dependency.
- Invent AHSP coefficients or present an estimate as a quote.
- Offer "build from scratch", leaking roof or clogged drain as a Phase 1 job
  (the power outage IS a Phase 1 job: the Tier 2 in-app category, A5a).
- Show a disabled-looking (faded) button; a blocked action explains why.
- Use the word "rekomendasi"/"recommended" in the UI (design.md); the team
  suggestion is called "Saran sistem" (Indonesian UI string; English
  "System suggestion").

## Acceptance (done when)
- The app opens with no console errors.
- One full posting succeeds from the package choice to the summary, and the
  published job shows in Pesanan with its status.
- The 3 out-of-scope problems redirect correctly.
- The nav matches the mockup in light, dark and Halloween.
- The three availability states behave as C1–C5.
- `node --check`, `node tests/smoke.mjs` and `node --test` pass.
- STATUS.md is updated; a pull request is opened and not merged.
