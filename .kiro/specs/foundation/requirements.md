# Foundation: Requirements (Quick Spec)

**Governing source: `docs/keputusan-final-mytukang-v1.1-en.md` (Keputusan Final
v1.1, round 5).** Where anything below, a steering file or the code disagrees
with the Final, the Final wins. Repair session R2 (`.kiro/specs/repo-repair-r2/`)
amended this spec: the decided fee values replace the undecided placeholders (A-05..A-07); no beginner label; price ranges (DB-06).

Goal: repo structure, seed data, steering, and a fast app shell for the
MyTukang demo.

## Requirements
1. The repo has `pages/`, `components/`, `lib/`, `data/`, and `css/`.
2. `data/` holds: 12 tukang (skills, rates, city, ratings; one tukang
   with a regular helper team pair; no invented labels: only the labels the
   Final defines, e.g. "Tukang Baru" E-25), 3 building stores, a price list
   with economy/standard/premium tiers as RANGES with city, sample date and
   source (DB-06), and holidays 2026-2027.
3. Steering files `product.md`, `tech.md`, `structure.md`, `design.md`
   exist in `.kiro/steering/`, each under 80 lines.
4. `.gitignore` is standard and does not ignore `.kiro`.
5. The shell has bottom navigation (Home, Orders, Profile), hash routing,
   and works offline through a Service Worker.
6. No real payment, OTP/SMS or KTP verification. No animation, heavy
   images, extra pages, build step, framework or npm dependency.
7. Money values exist only as constants in `lib/config.js`, never hard-coded
   elsewhere. They are the Final's decided values (platform fee 10% of the
   team wage, cap Rp500.000, 0% on a first job: A-05..A-07); simulated money
   screens carry SIMULASI.
8. `STATUS.md` has sections Done / Next / Decisions locked / Known bugs.
9. Two display modes, light and dark: CSS variable tokens for both,
   header toggle, choice saved in localStorage.
10. Two UI languages, Bahasa Indonesia and English: translation files
    from the start, header toggle, choice saved in localStorage. All UI
    text exists in both languages.
11. `design.md` defines colour tokens for both themes.
12. The repository is 100% English (code, comments, names, docs, commit
    messages, PRs). Only end-user UI copy in `lib/i18n/id.js` is
    Indonesian.

## Acceptance
- Shell opens at 390px width with no console errors.
- `node --check` passes on every changed JS file.
