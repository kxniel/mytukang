# Foundation: Requirements (Quick Spec)

Goal: repo structure, seed data, steering, and a fast app shell for the
MyTukang demo.

## Requirements
1. The repo has `pages/`, `components/`, `lib/`, `data/`, and `css/`.
2. `data/` holds: 12 tukang (skills, rates, domicile, ratings; one tukang
   with a regular kenek team pair; one "Pemula — Terverifikasi" tukang),
   3 building stores, a price list with Hemat/Standar/Premium tiers and
   `updatedAt`, and holidays 2026-2027.
3. Steering files `product.md`, `tech.md`, `structure.md`, `design.md`
   exist in `.kiro/steering/`, each under 80 lines.
4. `.gitignore` is standard and does not ignore `.kiro`.
5. The shell has bottom navigation (Beranda, Pesanan, Profil), Indonesian
   copy, hash routing, and works offline through a Service Worker.
6. No real payment, OTP/SMS or KTP verification. No animation, heavy
   images, extra pages, build step, framework or npm dependency.
7. Fee/ticket/escrow/warranty values exist only as constants in
   `lib/config.js`, never as final UI text.
8. `STATUS.md` has sections Done / Next / Decisions locked / Known bugs.

## Acceptance
- Shell opens at 390px width with no console errors.
- `node --check` passes on every changed JS file.

## Added requirements (from Kaniel, mandatory from P0)
9. Two display modes, light and dark: CSS variable tokens for both,
   header toggle, choice saved in localStorage.
10. Two languages, Bahasa Indonesia and English: translation files from
    the start, header toggle, choice saved in localStorage. All UI text
    exists in both languages.
11. design.md defines colour tokens for both themes.
