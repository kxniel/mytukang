# Flow Simplification (P11): Requirements (Feature Spec, Requirements-First)

Sources: the project owner's binding P11 direction (20 Nov 2026: simplify the
flow and the language, not a bug-fix-only pass), the session brief of 21 Nov
2026 (requirements 1-3 verbatim below, binding items A-C), `.kiro/steering/`
(design.md "Screens", "Imagery and copy", "Mobile sizing standard";
tech.md "Stack and performance"; testing.md "Visual checks"), STATUS.md,
`.kiro/specs/role-clarity/` (the layered Scope and the plain-language rule this
spec builds on), `mockup/` (the approved mockup v4) and the code of the
booking and chat screens (`pages/book.js`, `pages/booking.js`,
`pages/escrow.js`, `pages/chat.js`, `components/scope-card.js`,
`components/summary-card.js`, `lib/router.js`, `lib/i18n.js`, `sw.js`).

Notes:
- The repo is English only. Words in quotes are UI strings; they live only in
  `lib/i18n/id.js` / `lib/i18n/en.js`.
- No Keputusan Final number, no design token and no part of the stack changes.
  No money rule changes. Nothing is deleted from the product: detail moves one
  tap deeper or to its own screen.
- The brief says the first seven glossary pairs are "already in the project
  skill". No skill in the repo (or in any branch) holds a glossary. The repo
  keeps its surface glossary in `components/summary-card.js` (`TERMS`) and the
  `plain.*` keys of the i18n files, and that list has FIVE pairs (AHSP, OH,
  escrow, coefficient, Bayesian). With the seven new pairs the glossary has 12
  pairs, not 14. The two missing pairs are not invented here; STATUS.md asks
  the project owner for them.

## Requirements (EARS, verbatim from the brief)

1. WHEN any booking or chat screen is shown THEN THE SYSTEM SHALL ask for ONE decision on that screen and show only the text needed for that decision.
2. WHEN the Scope of Work is shown THEN THE SYSTEM SHALL show the plain-language summary first and keep the full detail one tap away.
3. WHEN a technical term appears on a surface screen THEN THE SYSTEM SHALL show its everyday-language explanation on the same screen.

## Acceptance criteria

### R1. One decision per booking / chat screen
The booking and chat screens are: the booking confirmation (`#/book/<tukang>`),
the price-offer screen (new, `#/book/<tukang>?step=offer`), the order screen
(`#/booking/<order>`), the money screen (`#/escrow/<order>`), the chat list
(`#/chat`) and the chat thread (`#/chat/<order>`).
- 1.1 Each of these screens shows exactly one primary action, the decision of
  that screen. Other actions on the screen are navigation (back, open chat)
  or sit inside one closed detail layer.
- 1.2 Booking confirmation: the decision is "Ya, pesan". "Tawar harga" (G-04)
  moves to its own screen (one decision: the offered team wage) and returns
  to the confirmation. The price breakdown stays inside the Scope detail.
- 1.3 Order screen: the screen shows the state, the Scope summary and ONE
  decision card chosen from the order state, in this order:
  ended (no decision) > the homeowner's Scope approval > the simulated tukang
  approval > the deposit > a change order that waits for the homeowner >
  the work step. Everything else (money, other change orders, proposing a
  change order, asking a human, cancelling) sits in one closed layer
  "Pilihan lain" (Indonesian UI string; English UI: "Other options").
- 1.4 The 3 comprehension questions of the homeowner's approval (§3.1) are
  asked one per view (question n of 3), each with only its options; the
  approve button appears after the last answer. A wrong answer brings back
  that question with its one-line reason.
- 1.5 Money screen: the decision card (pay the deposit, or fund the next
  stage) comes first; the status steps, money rows, stage list, cash warning,
  ledger and audit log sit in one closed layer "Rincian uang" (Indonesian UI
  string; English UI: "Money details"). SIMULASI labels stay visible.
- 1.6 Chat thread: the decision is sending a message. The pinned Scope shows
  the summary only (R2); the fixed §3.7 warning and the SIMULASI filter label
  stay (Final §3.7, tech.md SIMULASI screen 7); the repeated notes go.
- 1.7 Text that the Final fixes word for word (the §3.7 anti-bypass sentence,
  the no-DP line, SIMULASI labels) stays on the screens where the Final puts
  it.

### R2. Layered Scope of Work
- 2.1 The Scope summary shows three plain lines: what is done, what it costs
  (the total), when it finishes (the end date and the number of work days).
- 2.2 "Lihat rincian lengkap" (Indonesian UI string; English UI: "See full
  details") opens the full 11-part document in one tap, on every screen that
  shows the Scope (booking confirmation, order screen, chat thread).
- 2.3 The deposit amount, the team and the start time stay reachable: in the
  detail, and on the decision card where they are decided.

### R3. Surface glossary
- 3.1 The surface glossary has these pairs (the quoted explanations are
  Indonesian UI strings; the English UI shows their English equivalents).
  The first five are the existing ones (unchanged); the last seven were
  ratified by the project owner on 21 Nov 2026 and are applied exactly:
  - AHSP | OH | escrow | coefficient | Bayesian (existing `plain.*` text).
  - payout = "upah yang dibayarkan ke tukang setelah pekerjaan selesai"
  - strike = "peringatan tercatat karena melanggar aturan"
  - change order = "perubahan pekerjaan yang dihitung ulang dan disetujui dua pihak dulu"
  - Job Perdana = "pekerjaan pertama pemilik baru, tanpa biaya aplikasi"
  - Penilaian Pemilik = "penilaian untuk pemilik berdasarkan kejadian nyata, bukan bintang"
  - Dana Darurat = "dana cadangan untuk kejadian tak terduga selama pekerjaan"
  - lampu tarif = "penanda warna kewajaran harga: hijau wajar, kuning murah, merah terlalu murah dan ditolak"
- 3.2 When one of these terms appears in the default view of a screen (not
  inside a closed layer), its one-line explanation is shown on the same
  screen, right after the block where it first appears, once per screen.
  Inside a detail layer the explanation is shown inside that layer (the
  role-clarity rule).
- 3.3 The five role-clarity terms (AHSP, OH, escrow, coefficient, Bayesian)
  still stay out of default views (role-clarity C1), except Final-fixed text.
- 3.4 The UI uses the ratified words: the first-job fee line says
  "Job Perdana" (English UI: "First Job"), the fair-price light is
  "Lampu tarif" (English UI: "Rate light"), change orders are "Perubahan
  resmi (change order)" in id (Indonesian UI string) and "Change orders" in en.
- 3.5 English mode stays 100% English; both dictionaries keep the same keys.

### R4. Role isolation (must hold)
- 4.1 The role-switch regression test (switch roles back and forth; no status,
  order, chat or draft of the other role is readable in the active role)
  runs and passes: the Node properties (`tests/role-clarity.test.mjs`), the
  smoke walk and the browser walk (id + en, 390 px).
- 4.2 The new screens (offer screen, one-question gate, decision cards) read
  only the active role's data, and the role-switch walk covers them.

### R5. Mockup alignment (binding item B)
- 5.1 Walk every app screen against the approved mockup (`mockup/index.html`,
  12 phones) and the docs that describe it; fix each divergence that does not
  need a design-token, stack or Keputusan Final change; list every divergence
  found, fixed or not, in STATUS.md.
- 5.2 Known divergences to fix: (1) the material-tier pictures on the posting
  material step diverge from the mockup's tier cards; (2) the mockup README
  line "8 tukang active today"; (3) the SYSTEM.md "Nav toggle" wording.

### R6. JavaScript budget (binding item C)
- 6.1 Measure the total raw JavaScript before any change: on disk and as
  downloaded by the browser to open each main route.
- 6.2 Load page modules (and the dictionary of the inactive language) on
  demand, so a route downloads only what it uses; the 300 KB budget is the
  target.
- 6.3 Offline behaviour holds: the service worker still precaches every module
  that can be loaded on demand, so every route opens offline after the first
  visit.
- 6.4 A step that would break a flow is skipped and reported with the reason.
- 6.5 Report the before and after sizes in STATUS.md.

### R7. Done
- 7.1 `node --check` clean, `node --test` and `node tests/smoke.mjs` pass,
  the browser check passes at 360 / 390 / 412 px (no horizontal scroll, zero
  console errors) in id + en, light + dark.
- 7.2 The full core-flow regression passes after the simplification.
- 7.3 STATUS.md updated; one commit series on `feat/flow-simplification`;
  one pull request against main (not merged).
