# Midnight Violet rebuild — requirements (session 1: Steps 0–2)

Source: "MyTukang — Rebuild Brief" (Nov 2026). The brief wins over any other file.
Scope of this session: Step 0 (rewrite `.kiro/steering/design.md`) and Steps 1–2
(apply the design system, re-skin Home, Login/OTP and Profile, build the hero
screens Home, Worker profile and Booking confirmation). Steps 3–4 (the
remaining screens) are later sessions.

## R1 Steering first
- R1.1 `design.md` holds every token of brief section 2 and no retired token.
- R1.2 It is verified by direct read and grep before any app code is written.

## R2 Design system
- R2.1 Light and dark tokens for 3 themes (Violet default, Navy, High contrast),
  chosen in Settings, saved on the device, applied to every screen.
- R2.2 Button labels ≥7:1 and body text ≥7:1 in all 6 combinations, measured.
- R2.3 Plus Jakarta Sans (headings) + Inter (body), self-hosted. Weights ≥500,
  text opacity 1, body 17px, h1 22px/700, nothing below 12px.
- R2.4 Lucide icons only, outline by default, filled when active.
- R2.5 Cards: surface, 12px radius, 1px border, subtle shadow. Pill buttons,
  one filled primary action per screen. Content max 480px.
- R2.6 Amber only for price badges (dark text) and the tiny pumpkin.

## R3 Navigation
- R3.1 Bottom nav exactly Beranda · Cari · Pesanan · Chat · Akun, icon + label,
  active = filled icon + primary label + pill. Orders badge = active orders.
- R3.2 Role switch at the top of Akun with a confirmation sheet. Settings
  (theme, display, language, Halloween) reached from Akun.

## R4 Halloween
- R4.1 Six details (pumpkin, ghost, black cat with red eyes, bat, cobweb,
  moon in dark mode), thin black outline, no mascot.
- R4.2 Placement per brief 3.4; the empty orders screen shows all six.
- R4.3 Animations this session: loading pumpkin bounce, empty-screen ghost
  float / tail swish / eye blink, success pumpkin glow, rating pumpkins.
  All off with the toggle and with `prefers-reduced-motion`.
- R4.4 The toggle removes every Halloween element at once.

## R5 Screens
- R5.1 Home: greeting by time of day, search bar (primary action), 6 core
  trades, escrow explainer (SIMULASI), nearby tukang.
- R5.2 Worker profile: name, role, trade, city (never a home address),
  verified badge, rating, reviews, rank (SIMULASI), rates incl. holiday note,
  skills, area, sample work, verification, sticky "Pesan tukang ini".
- R5.3 Booking confirmation: one question naming tukang, trade, rate, day and
  time; date, start, duration, price summary (fee undecided), escrow held
  (SIMULASI, "bukan escrow bank sungguhan"), locked rules, sticky "Ya, pesan".
  Confirm saves the booking and shows the success screen.
- R5.4 Re-skin Login/OTP and Profile (now Akun) keeping their logic.
- R5.5 Minimal Cari, Pesanan and Chat destinations so every tab works.

## R6 Copy and language
- R6.1 All text via i18n keys in id and en; copy follows brief section 6.

## R7 Gates
- R7.1 Brief section 7 gates pass and are reported in the PR.
