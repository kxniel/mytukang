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
- Every simulation is labelled as a simulation on screen, using the
  i18n key `sim` (the Indonesian UI shows the uppercase Indonesian word
  defined in `lib/i18n/id.js`; the English UI shows "SIMULATION"). This covers any
  demo payment, escrow, OTP, verification, ticket or fee flow. No
  exceptions.
- Mobile-first. Design for 390px width, then allow wider.
- Two themes are REQUIRED: light and dark. A toggle in the app header
  saves the choice in localStorage (`mytukang:theme`); with no saved
  choice, follow `prefers-color-scheme`. Never hard-code a colour in
  components: use the CSS variables below. Check every screen in both.
- Colour tokens (CSS variables on `:root` and `:root[data-theme="dark"]`):

  | Token | Light | Dark |
  |---|---|---|
  | `--accent` (text, icons) | `#0866ff` | `#4599ff` |
  | `--accent-bg` (fills) | `#0866ff` | `#2374e1` |
  | `--on-accent` | `#ffffff` | `#ffffff` |
  | `--accent-soft` (tags) | `#e7f0ff` | `#263951` |
  | `--bg` | `#f0f2f5` | `#18191a` |
  | `--surface` | `#ffffff` | `#242526` |
  | `--text` | `#1c1e21` | `#e4e6eb` |
  | `--muted` | `#65676b` | `#b0b3b8` |
  | `--line` | `#dadde1` | `#3e4042` |

- Status colours only when needed, and define them for both themes.
- The app header shows two buttons: language (ID/EN) and theme.
- System font stack only. No web fonts.
- No heavy images. Use text, simple inline SVG or CSS shapes.
- No decorative animation. Instant state changes. Respect
  `prefers-reduced-motion`.
- Touch targets at least 44px high. Body text at least 16px.
- Respect safe areas (`env(safe-area-inset-bottom)`) for the bottom nav.
- Bottom navigation on every page: Home, Orders, Profile. Active tab
  uses the accent colour and `aria-current="page"`.
- Cards: white, 12px radius, 1px border, no shadows.
- Accessible: visible focus, contrast AA, real buttons and links.

## Copy
- Two languages are REQUIRED: Bahasa Indonesia (default) and English.
  Every UI string goes through `t()` and exists in both files. Never
  write UI text inline in a page or component.
- Indonesian copy: plain and short, friendly formal second person.
  Call tukang "independent partners" (the Indonesian equivalent lives in
  `lib/i18n/id.js`), never "employees". English copy does the same.
- This section is about the app UI. Repo files themselves are English
  only (see tech.md).
- Never promise outcomes MyTukang does not control. MyTukang is a
  platform, not a contractor, employer, materials store or bank.
- Undecided figures are not shown as final. Mark them as a simulation
  and read the value from `lib/config.js`.
