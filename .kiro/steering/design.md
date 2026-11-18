# MyTukang: Design system — Midnight Violet

Source of truth: the "MyTukang — Rebuild Brief" (Nov 2026). If any other
file contradicts this one, this file wins. Do not invent tokens, colours,
fonts or copy. Change this file only with a demonstrable bug, and record the
change in STATUS.md under "Decisions locked".

Target users: older homeowners (many not app-savvy) and tukang/kenek who
work outdoors in bright sun on cheap, dim phones. Every rule below serves
legibility first.

## 1. Brand
- Name: **Midnight Violet**. Deep, muted violet (luminance of `#5B21B6` is
  0.07, it does not glare). Violet is also the Halloween colour, so brand and
  theme are one system.
- **Green is FORBIDDEN as a brand colour** (reads as a Gojek/Grab/Tokopedia
  copy). Green is used only as the success status colour.

## 2. Colour tokens
CSS variables on `:root`, switched by two attributes on `<html>`:
`data-theme="light|dark"` (mode) and `data-palette="violet|navy|contrast"`
(theme). Components use the variables only, never a literal colour.

### 2.1 Shared tokens (all three themes)

| Variable | Light | Dark | Use |
|---|---|---|---|
| `--accent` | `#D97706` | `#D97706` | Functional amber: price badges, small highlights |
| `--on-accent` | `#1A1D21` | `#1A1D21` | Text on amber (5.31:1). NEVER white |
| `--pumpkin` | `#F59E0B` | `#F59E0B` | Tiny pumpkin decoration ONLY |
| `--success` | `#1B7A3D` | `#4CAF7D` | Completed, matched, done |
| `--warning` | `#B45309` | `#E8A33D` | Warning, schedule clash, unverified price |
| `--danger` | `#B3261E` | `#F28B82` | Delete, cancel, problem, loss |
| `--surface` | `#FFFFFF` | `#1F2937` | Cards, sheets, nav |
| `--bg` | `#F6F7F9` | `#111827` | App background |
| `--text` | `#111827` | `#F9FAFB` | Headings and body |
| `--text-2` | `#374151` | `#D1D5DB` | Captions and meta |
| `--muted` | `#4B5563` | `#9CA3AF` | Placeholders, small info (weight 500 min) |
| `--border` | `#E5E7EB` | `#374151` | Card separators |
| `--shadow` | `0 1px 3px rgba(16,24,40,0.08)` | `0 1px 3px rgba(0,0,0,0.4)` | Cards |
| `--radius` | `12px` | `12px` | Cards |
| `--pill` | `999px` | `999px` | Buttons, pills, chips |

### 2.2 Theme tokens (user picks; default Violet)

| Theme (`data-palette`) | `--primary` light | `--on-primary` light | `--primary-tint` light | `--primary` dark | `--on-primary` dark | `--primary-tint` dark |
|---|---|---|---|---|---|---|
| Violet (default) `violet` | `#5B21B6` | `#FFFFFF` | `#EDE9FE` | `#A78BFA` | `#030712` | `#2E1065` |
| Navy (clearest) `navy` | `#1E3A5F` | `#FFFFFF` | `#DBEAFE` | `#93C5FD` | `#111827` | `#172554` |
| High contrast (simplest) `contrast` | `#111827` | `#FFFFFF` | `#E5E7EB` | `#F9FAFB` | `#111827` | `#374151` |

- `--primary`: primary buttons, links, active icons. `--on-primary`: label
  on a primary fill. `--primary-tint`: badge background, light highlight,
  avatar container, nav pill indicator.
- Navy and High contrast tints are not given by the brief; they were chosen
  so primary-on-tint is at least 7:1 (see 2.3).
- Dark Violet `--on-primary` is `#030712`, not `#111827`: `#A78BFA` on
  `#111827` measures 6.52:1 and fails the 7:1 button gate; `#030712`
  measures 7.40:1. The brand violet `#A78BFA` is unchanged.
- Halloween violet (badges, success, leaderboard): `--halloween` is
  `#5B21B6` light / `#A78BFA` dark in EVERY theme (Halloween identity, not
  brand colour), with `--on-halloween` `#FFFFFF` / `#030712`.

### 2.3 Measured contrast (WCAG 2.x, computed by `lib/contrast.js`, asserted by tests)

| Pair | Light | Dark |
|---|---|---|
| Violet button label on primary | 8.98 | 7.40 |
| Navy button label on primary | 11.50 | 9.84 |
| High contrast button label on primary | 17.74 | 16.98 |
| `--text` on `--surface` / on `--bg` | 17.74 / 16.55 | 14.05 / 16.98 |
| `--text-2` on `--surface` / on `--bg` | 10.31 / 9.62 | 9.96 / 12.04 |
| `--muted` on `--surface` / on `--bg` | 7.56 / 7.05 | 5.78 / 6.99 (AA; small info only) |
| Primary on tint: Violet / Navy / Contrast | 7.57 / 9.43 / 14.33 | 5.60 / 8.15 / 9.86 |
| Primary as link text on `--surface` (Violet) | 8.98 | 5.39 (AA; links are short and bold) |
| `--on-accent` on `--accent` | 5.31 | 5.31 |
| Status on surface: success / warning / danger | 5.39 / 5.02 / 6.54 | 5.41 / 6.81 / 6.14 |

Rules: primary text and button labels must be ≥7:1 in every theme and mode.
Values below 7 are only allowed for the uses listed (small info, badges,
status words with an icon) and must stay ≥4.5:1. Dark mode uses the same
roles on a dark background, never new colours.

### 2.4 Amber (HARD)
- Amber is a tiny accent only. NEVER a background area, NEVER a large button.
- Functional amber `#D97706` always carries dark text `#1A1D21`.
- Bright `#F59E0B` appears only on the tiny pumpkin illustration.
- NEVER white text on amber (`#F59E0B` + white = 2.15:1; `#D97706` + white
  = 3.19:1, both fail).

### 2.5 Functional colour
- Red only for problems and changes; green only for matched/successful.
- Every status = colour + icon + text label. Never colour alone. Never red
  and green side by side without labels.

## 3. Typography (bold & solid, HARD)
- Fonts, self-hosted in `fonts/` (OFL, no CDN): **Plus Jakarta Sans** for
  headings, buttons, names and prices; **Inter** for body. Weights shipped:
  500 and 700 only. Fallback: `system-ui, sans-serif`.
- Atkinson Hyperlegible is REJECTED. Do not use or offer it.
- Weights: headings, buttons, prices, names 700. Everything else 500 minimum.
  Never 300/400/normal.
- Opacity of text is always 1. Never faded, never transparent text.
- Scale (px / weight / line-height):

  | Role | Size | Weight |
  |---|---|---|
  | Screen title (`h1`) | 22 | 700 |
  | Section title (`h2`) | 20 | 700 |
  | Card / list-item title (`h3`) | 17 | 700 |
  | Body (`p`, inputs) | 17 | 500, line-height 1.5 |
  | Button label | 16 | 700 |
  | Meta / secondary (`.meta`) | 15 | 500 |
  | Caption, badge, timestamp (`.caption`) | 12–13 | 500–700 |
  | Nav tab label | 12 | 700 active / 500 idle |

  Minimum anywhere: 12px. Line height 1.5–1.6 for text blocks.
  Where the brief's lists disagree (secondary 14px vs meta 15px), the larger
  value (15px) is used.
- Sentence case everywhere. Never ALL-CAPS labels, except the legally
  required `sim` word ("SIMULASI" / "SIMULATION") and "DEMO".

## 4. Icons
- **Lucide** only (ISC licence), inlined as SVG from `components/icons.js`.
  24×24 grid, 2px stroke, round caps/joins. Outline by default; filled when
  active/selected.
- Sizes: 24px nav and content, 20px inline, 16px chips.
- Never emoji as UI icons. Never SF Symbols.
- Tap targets ≥48×48px with ≥8px between targets.

## 5. Spacing, shape, layout
- 4px grid. Spacing tokens `--s1..--s6` = 4 / 8 / 12 / 16 / 24 / 32.
- Screen margin 16px, card padding 16px, section gap 24px.
- Cards: `--surface`, 12px radius, 1px `--border`, `--shadow`. Depth comes
  from surface colour first, shadow second. No heavy drop shadows.
- Buttons: pill radius, height 52px (48 min, 56 max), label 16px/700.
  Variants: `.btn` (filled primary), `.btn.tonal` (tint fill),
  `.btn.outline`, `.btn.danger` (outlined red), `.link` (text).
- **Exactly one filled primary button per screen.** On detail and booking
  pages it is sticky at the bottom (`.sticky-cta`) above the nav.
- Content max width 480px, centred. On desktop the app looks like a phone
  app (header, content and nav share the 480px column).
- Avatars: initials on `--primary-tint` with `--primary` text ("BP" for Budi
  Prasetyo). Never a grey silhouette or grey box. Real worker photos (when
  added) are self-hosted, fixed aspect ratio, `object-fit: cover`.
- No gradients as hero backgrounds. No grey placeholder boxes for photos.

## 6. Navigation (one decision)
- Customer bottom nav, exactly 5 items, this order:

  | Route | Label id / en | Lucide icon | Badge |
  |---|---|---|---|
  | `#/home` | Beranda / Home | `house` (formerly `home`) | — |
  | `#/search` | Cari / Search | `search` | — |
  | `#/orders` | Pesanan / Orders | `clipboard-list` | active orders count |
  | `#/chat` | Chat / Chat | `message-circle` | unread count |
  | `#/account` | Akun / Account | `user` | — |

- Every item: 24px icon + text label. Active: filled icon, primary label,
  `--primary-tint` pill behind the icon, `aria-current="page"`.
- No centre FAB. Never more than 5 items. Never "Obrolan", "Peringkat" or
  "Profil" as a tab. The leaderboard lives inside Akun and the worker profile.
- Worker mode (later session): Beranda (dashboard) · Permintaan · Pesanan ·
  Penghasilan · Akun.
- Role switch lives at the top of Akun ("Mode Pemilik Rumah ⇄ Mode Tukang",
  [Beralih]) and opens a confirmation sheet.
- Settings (`#/settings`, from Akun): Theme (Violet / Navy / High contrast),
  Display (light / dark), Language (Bahasa Indonesia / English), Halloween
  toggle. All saved on the device (`mytukang:palette`, `mytukang:theme`,
  `mytukang:lang`, `mytukang:halloween`) and applied to every screen.
- The header shows the brand (with the small pumpkin) and "DEMO". The
  login screen also shows a language button, because Settings needs a session.

## 7. Halloween theme (Costume Contest)
- **No mascot character.** Ever. No pumpkin-headed tukang.
- Six details, inline SVG in `components/halloween.js`, thin black outline
  (1–1.5px), moody not cute: carved pumpkin (sharp grin, glowing amber
  eyes), small ghost (eerie, no wide smile), black cat with GLOWING RED eyes,
  small bat, fine white cobweb, small pale full moon (dark mode only).
- "Peeking": characters are small, cling to cards/edges and never cover
  content (ghost over a card's top edge, cat's ears and eyes at the screen
  bottom, bat hanging from a card's top edge).
- Placement: header = pumpkin by the name (every screen). Home = + 1 bat +
  moon (dark only). Empty screen = ALL six (the Halloween stage). Success =
  pumpkin + ghost. Leaderboard = cobweb + Halloween-violet top-3 badges.
  Settings = black cat by the Halloween toggle. Login = small pumpkin in the
  corner. Elsewhere at most 1–2 small details.
- Animations, each tied to a function, short and smooth: loading pumpkin
  bounce with squash-and-stretch; pull-to-refresh ghost; empty-screen ghost
  float + cat tail swish + red-eye blink; success pumpkin glow; chat typing
  ghost; leaderboard pumpkin crown / bat / ghost for ranks 1–3; rating stars
  as small pumpkins; "lost ghost" on errors/offline.
- `prefers-reduced-motion: reduce` disables every animation.
- Halloween toggle OFF (Settings) removes ALL details, peeking characters and
  animations at once: components render nothing and `data-halloween="off"`
  hides anything left. The app is then a clean violet marketplace.

## 8. Copy
- All UI text through `t()` / `tf()` / `tr()`; both `lib/i18n/id.js` and
  `lib/i18n/en.js` with identical keys. Never a hardcoded UI string in a page
  or component. Translate meaning, not words.
- Indonesian tone: warm, direct, respectful; "Anda", never "kamu". No
  exclamation marks except the single post-booking celebration.
- Prices "Rp250.000/hari". Dates with weekday ("Kamis, 19 Nov"). Same word
  for the same thing everywhere ("Pesanan").
- Buttons: verb + outcome, ≤3 words / ~20 characters ("Pesan tukang ini").
  Never "Submit", "OK" or a bare "Cari…". Search placeholder:
  "Cari tukang las, cat, bangunan…".
- Errors: what happened + why + next step, ≤20 words, inline, no blame,
  no codes, no "Oops".
- Empty states: what lives here + payoff + ONE action. Never "No data",
  "Kosong" or a blank screen.
- Confirmations name the specifics; destructive ones are serious and
  specific. Success toasts ≤10 words, no exclamation marks.
- Trust is shown (badge, job count, guarantee), never asserted.

## 9. Honesty
- Every simulation (OTP, escrow, KTP check, payment, ranks) shows the `sim`
  label on screen. Escrow screens also say it is not a real bank escrow.
- Seed data is labelled as example data. Prices carry a date and region.
- MyTukang is a platform: not a contractor, employer, materials store or
  bank. Tukang are independent partners.

## 10. Objective gates (checked before every PR)
1. Zero occurrences of the retired palette hex values in CSS/JS/HTML
   (list kept in `tests/gates.test.mjs`).
2. Every filled button uses `--primary` / `--on-primary`.
3. Exactly 5 nav items in the order of section 6, icon + label each.
4. No `font-weight` below 500, no text `opacity` below 1.
5. Body ≥17px, nothing below 12px, `h1` 22px/700.
6. Button label contrast ≥7:1 in all 3 themes × 2 modes; body text ≥7:1.
7. Every screen fully in id AND en; no hardcoded UI strings.
8. Initials avatars on tonal containers; no grey placeholders.
9. Halloween toggle off removes every Halloween element.
10. No mascot anywhere.
11. No amber background or large amber button; `#F59E0B` only on the pumpkin.
12. `sim` label on every simulation screen.
13. One filled primary action per screen.
14. Zero console errors at 390px, light/dark, id/en.
15. No horizontal scroll at 320px; no clipped text.
16. `node --check` on changed JS; `node --test` and `node tests/smoke.mjs` pass.
