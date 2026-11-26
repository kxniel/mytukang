# MyTukang

I built MyTukang as a solo project with Kiro. It is a mobile-first demo web app — "Gojek for tukang" — where homeowners find daily freelance builders under rules I designed to make trust enforceable: official-standard estimates, a checked price band, a written scope approved by both sides, and escrow-held payment. The full rulebook (214 decisions) is in `docs/keputusan-final-mytukang-v1.1-en.md`; how I worked with Kiro is in `.kiro/`.

Mobile-first demo web app ("Gojek for tukang"): homeowners find daily
freelance builders. Vanilla HTML/CSS/JS, no build step, local demo data
only. The app UI is bilingual (Bahasa Indonesia and English) with four
appearances — Biru, Hijau, Gelap, and Kostum Halloween — each with a
high-contrast variant. The repository itself is English only.

Run locally: `python3 -m http.server`, then open `http://localhost:8000`.
See `.kiro/steering/` for product, tech, structure and design rules and
`STATUS.md` for progress.

MyTukang is a technology company connecting homeowners and tukang. It is
not a contractor, employer, materials store or bank. Demo only: no real
payment, OTP or ID verification. Login is simulated: enter any Indonesian
mobile number, then the demo code shown on screen (no SMS is sent).
One account holds one or two sides: at the first login you choose homeowner or
tukang, and the other side can be added any time from Account. Appearance
(Biru, Hijau, Gelap, Kostum Halloween), the Kontras tinggi switch and the language
are in Account → Settings. All names and numbers
are fictional.

Guided posting: on Home (Rumah), tap "Post a job" ("Posting Paket").
Choose a package (Renovation, Finishing, Repair), a trade, an everyday job, then
answer one question per screen with big cards (photo, room, size, condition,
materials, design, daily or lump-sum pay, team, schedule, access). The summary
has 12 lines; published jobs appear in Orders with their status. Leaking roofs,
clogged drains and power outages are redirected to Phase 2 or certified partners.
Renovations and "don't know" answers need a survey before booking. Tukang have
three states: Available and Working are automatic, Off is their own switch.
Estimates are computed from the official AHSP unit-price coefficients
(SE 47/SE/Dk/2026), with materials in three quality tiers
(spec: `.kiro/specs/guided-posting/`).

Design system: Direction C "Rumah" (`.kiro/steering/design.md`). Fonts (Plus
Jakarta Sans, Inter; SIL OFL, `fonts/`) and icons (Lucide, ISC,
`components/icons.LICENSE.txt`) are self-hosted.

Tests: `node tests/smoke.mjs` and `node --test`.
