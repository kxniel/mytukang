# MyTukang

Mobile-first demo web app ("Gojek for tukang"): homeowners find daily
freelance builders. Vanilla HTML/CSS/JS, no build step, local demo data
only. The app UI is bilingual (Bahasa Indonesia and English) with light
and dark mode. The repository itself is English only.

Run locally: `python3 -m http.server`, then open `http://localhost:8000`.
See `.kiro/steering/` for product, tech, structure and design rules and
`STATUS.md` for progress.

MyTukang is a technology company connecting homeowners and tukang. It is
not a contractor, employer, materials store or bank. Demo only: no real
payment, OTP or ID verification. Login is simulated: enter any Indonesian
mobile number, then the demo code shown on screen (no SMS is sent).
One account has two roles: switch between homeowner and tukang mode at the
top of Account. Theme (Violet, Navy, High contrast), light/dark, language
and the Halloween theme are in Account → Settings. All names and numbers
are fictional.

Design system: Midnight Violet (`.kiro/steering/design.md`). Fonts (Plus
Jakarta Sans, Inter; SIL OFL, `fonts/`) and icons (Lucide, ISC,
`components/icons.LICENSE.txt`) are self-hosted.

Tests: `node tests/smoke.mjs` and `node --test`.
