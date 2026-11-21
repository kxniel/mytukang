# Booking, Chat BETA, Scope Gate and Escrow Simulation (P7): Tasks

- [x] 1. `ORDER` rules in `lib/config.js` (D1, C2, D3, G3-G4, H2, A5, warranty and inspection per class)
- [x] 2. `lib/escrow/`: states (edges, transition + audit), ledger (idempotent moves, never negative), deposit rule, cancellation split, index (D1, E1-E5, H2)
- [x] 3. `lib/scope.js`: 10-part Scope as data from the job answers + estimate (or a direct booking), 3 understanding questions, price regeneration (B1-B3, C3)
- [x] 4. `lib/change-order.js`: propose / approve / fund / reject, de minimis, 50% cap (G1-G5)
- [x] 5. `lib/order.js`: create (frozen deal), approvals with deadlines and the calendar lock, sweep (auto-cancel, expiry), deposit, offers ("Tawar harga"), work steps, cancel; storage wrappers (A1-A5, C1-C6, D3-D4, H1-H2)
- [x] 6. P6 integration: `lockedOn` honours `lock`, HELD on today = Working (`lib/matching/calendar.js`, `lib/availability.js`); legacy `advance` refuses orders (C5, D4)
- [x] 7. `lib/chat/filter.js` (phones in digits and words, keywords, mask) and `lib/chat.js` (threads, read status, unread count, simulated reply) (F1-F5)
- [x] 8. Components and screens: `components/scope-card.js`, `components/chat-message.js`; `pages/book.js`, `pages/booking.js`, `pages/escrow.js` (new route), `pages/chat.js` (thread), `pages/orders.js`; router (escrow route, sweep, chat badge, per-route CTA) (B4, C1-C4, D2, F1-F4, I1)
- [x] 9. Copy in `lib/i18n/id.js` + `lib/i18n/en.js` (same keys); styles in `css/app.css`; `sw.js` cache `v14` + new files (I2)
- [x] 10. Tests: `tests/booking-chat.test.mjs` (Properties 1-5, units); smoke: full flow through the router; gates: new routes in the language and button checks
- [x] 11. Verify: `node --check`, `node --test`, smoke, headless Chromium at 390px: post -> match -> book -> approve x2 -> deposit -> chat in id and en, zero console errors, no horizontal scroll
- [x] 12. Update STATUS.md; commit; open a pull request against main (do not merge)

## Repair R2 (Keputusan Final v1.1 governs; spec `.kiro/specs/repo-repair-r2/`)
- [x] R2.1 Platform fee wired; buyer_price / seller_payout computed once; real fee on the booking screen.
- [x] R2.2 Deposit base + no minimum + E-21; Stage-1 top-up.
- [x] R2.3 §2.9 states and edges; dispute only from SUBMITTED; per-stage freeze.
- [x] R2.4 90/10 at every tier, exactly 24 h = late tier, proportional team split, tukang cancel + strike; legacy quote retired.
- [x] R2.5 11-part Scope; system-priced change orders with photo and safety type; anti-bypass sentence; offers before booking.
