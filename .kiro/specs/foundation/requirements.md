# Foundation: Requirements (Quick Spec)

Goal: repo structure, seed data, steering, and a fast app shell for the
MyTukang demo.

## Requirements
1. The repo has `pages/`, `components/`, `lib/`, `data/`, and `css/`.
2. `data/` holds: 12 tukang (skills, rates, city, ratings; one tukang
   with a regular helper team pair; one "Pemula — Terverifikasi"
   beginner), 3 building stores, a price list with economy/standard/
   premium tiers and `updatedAt`, and holidays 2026-2027.
3. Steering files `product.md`, `tech.md`, `structure.md`, `design.md`
   exist in `.kiro/steering/`, each under 80 lines.
4. `.gitignore` is standard and does not ignore `.kiro`.
5. The shell has bottom navigation (Home, Orders, Profile), hash routing,
   and works offline through a Service Worker.
6. No real payment, OTP/SMS or KTP verification. No animation, heavy
   images, extra pages, build step, framework or npm dependency.
7. Fee/ticket/escrow/warranty values exist only as constants in
   `lib/config.js`, never as final UI text.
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
