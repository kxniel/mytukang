# MyTukang: Design

Simple and elegant, like a Meta product: few colours, few elements, each
one done very well.

## Quality bar (applies to every session, not optional)
- Build the BEST version, not an average one. Every screen must feel
  polished, not merely functional. Quality outranks speed: if they
  conflict, choose quality.
- Think through the UX before coding: what the user wants to do, what
  they see first, what happens on empty, slow, offline and error states.
- Sweat the details: alignment on a 4px grid, consistent spacing, text
  that never overflows at 320px, clear hierarchy (one primary action
  per screen), meaningful empty states, copy that is short and warm.
- Review each screen at 390px (and 320px) before calling it done.
- Do not ship template-looking screens. If it looks generic, redo it.

## Rules
- Every simulation is labelled "SIMULASI" on screen. This covers any
  demo payment, escrow, OTP, verification, ticket or fee flow. No
  exceptions.
- Mobile-first. Design for 390px width, then allow wider.
- Colours: one accent (blue `#0866ff`), white surface, light grey
  background `#f0f2f5`, dark text `#1c1e21`, muted text `#65676b`.
  Status colours only when needed.
- System font stack only. No web fonts.
- No heavy images. Use text, simple inline SVG or CSS shapes.
- No decorative animation. Instant state changes. Respect
  `prefers-reduced-motion`.
- Touch targets at least 44px high. Body text at least 16px.
- Respect safe areas (`env(safe-area-inset-bottom)`) for the bottom nav.
- Bottom navigation on every page: Beranda, Pesanan, Profil. Active tab
  uses the accent colour and `aria-current="page"`.
- Cards: white, 12px radius, 1px border, no shadows.
- Accessible: visible focus, contrast AA, real buttons and links.

## Copy
- Bahasa Indonesia, plain and short. Friendly "Anda" form.
- Say "mitra tukang" (independent partner), never "karyawan".
- Never promise outcomes MyTukang does not control. MyTukang is a
  platform, not a contractor, employer, materials store or bank.
- Undecided figures are not shown as final. Use "SIMULASI" and read the
  value from `lib/config.js`.
