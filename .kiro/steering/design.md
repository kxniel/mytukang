# Design — MyTukang
## Brand: Midnight Violet
- Primary (light mode): #5B21B6 (white text, contrast 8.98:1, AAA). Primary (dark mode): #A78BFA. Dark background: #060510 (near-black, FOMO-style) with lavender accent. Green is REJECTED as primary (copies Gojek/Grab/Tokopedia).
- Violet is the brand. Violet is used ONLY for primary buttons and small accents — NEVER for paragraphs or long text.
- Target feel: MODERN and PREMIUM, on the level of Gojek / Grab / Airbnb. Flat white cards with gray borders, crowded headers, and tiny decorations are REJECTED as "old-fashioned" (owner review of mockup PR #7).
## Themes (user chooses)
- 3 curated themes × light/dark = 6 combinations. Default: Violet. Location: Profile → Settings → Theme. Choice is saved on the device and applies to all screens.
- Violet (default): light #5B21B6 / dark #A78BFA. Navy (clearest): light #1E3A5F (11.50:1) / dark #93C5FD. High Contrast (simplest): light #111827 button with white text / dark #F9FAFB button with black text (~16:1).
- Functional amber #D97706: tiny functional accents only (rating stars, DEMO badge), with DARK text on top (5.31:1). NEVER a background or a large button. NEVER white text on amber (2.15:1, FAILS).
- Halloween is a separate theme VARIANT on top of any theme (see "Halloween" below), toggled in Profile.
## Bold and solid (FIXED rule — hierarchy from size and colour)
- Headings, buttons, prices, names: weight 700. Body: minimum weight 500 — NEVER 300/400. Meta: minimum 500. "Solid" = opacity 100%, full colour, never transparent, never faded.
- Hierarchy comes from SIZE and COLOUR, never from thin or faded text.
- Type scale: screen title 22px/700; card title 17px/700; body 17px/500; price 17px/700; meta 15px/500; minimum 12px (timestamps, calendar day labels, small badges only). Line height 1.3 for titles, 1.5 for body.
- Meta colour no lighter than #4B5563 (light) / #9CA3AF (dark).
- Fonts: Plus Jakarta Sans (headings, buttons, prices) + Inter (body), falling back to the system sans-serif. Atkinson Hyperlegible is REJECTED (not modern).
## Spacing and radius
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 px only. Card padding 16 or 24. Gap between sections 24. Gap between list rows 12. Screen side padding 16.
- Radius scale: cards 16–20px; chips and pills 999px; buttons 12px; small elements (thumbnails inside cards, segmented items) 8px. NEVER 0 or 2px on a card.
- Touch target minimum 48×48 dp, minimum 8 dp between targets. Icons 24px (16–20px inline). Content max width 480px, centred.
## Elevation (no borders on cards)
- Light: cards use a TINTED surface #F5F0FF on a white #FFFFFF background PLUS a soft shadow 0 4px 16px rgba(91,33,182,0.08). NO border. Raised cards (the one main card per screen, sticky bars, the search bar): 0 8px 24px rgba(91,33,182,0.12).
- Dark: background #060510, card surface #1A1033, raised surface #221544, shadow 0 4px 16px rgba(0,0,0,0.4). NO border.
- Selected state = 2px primary ring (box-shadow) + raised shadow, not a border colour swap.
## Colours (light mode, Violet default)
- Primary #5B21B6; chip tint #EDE9FE with #5B21B6 text; card surface #F5F0FF; background #FFFFFF; text #111827 (16.1:1 AAA); secondary text #374151; muted text #4B5563 (min weight 500).
- Status tints (pill with dark text, never colour alone): success #DCFCE7 / #14532D; warning #FEF3C7 / #78350F; danger #FEE2E2 / #7F1D1D.
- Dark mode: primary #A78BFA (dark text #111827 on it); chip #2A1B4E with #A78BFA text; surface #1A1033; background #060510; text #F9FAFB; secondary text #D1D5DB; muted text #9CA3AF. Status tints: success #0F2E1C / #86EFAC; warning #3A2A06 / #FCD34D; danger #3B1111 / #FCA5A5.
- Main text contrast minimum 7:1 (AAA) in both modes — check and record the result, do not assume it.
- Red is used ONLY for problems. Green ONLY for success/match. Never red and green side by side without a text label (colour-blind users cannot tell them apart from colour alone).
## Component recipes
- Card: tinted surface + soft shadow + 16px radius + 16px padding, NO border. Main/hero card: 20px radius + 24px padding + raised shadow, optional gradient from surface to chip tint.
- Chip: pill 999px, 36px tall (24px for small badges), #EDE9FE background + #5B21B6 text (light) / #2A1B4E + #A78BFA (dark). Active chip = solid primary with white text.
- Primary button: solid #5B21B6, white text, 12px radius, 48px tall, 17px/700. Maximum ONE per screen. Secondary actions use a tonal button (chip tint background, primary text, 12px radius, 40px tall).
- Sticky action bar: when the screen's primary action is below the fold, pin it to the bottom above the nav (raised surface, amount on the left, primary button on the right — Airbnb "Reserve" pattern).
- Tukang list row: avatar 48px round + name 700 (+ verified badge) + meta 15px/500 (rating, review count, distance) + price 700 right-aligned with "/hari" under it + rate-band pill + ONE clear action (tonal "Pilih").
- Search bar: 56px pill, raised surface, leading search icon, trailing round primary button.
- Category grid: rounded-square tile (card surface + soft shadow) with the FINAL filled category icon from `mockup/assets/icons/` (batu, kayu, cat, keramik, plafon = kapi, serabutan; light `./`, dark `dark/`, Halloween `halloween/`) and a 15px/700 label under it. Posting trade tiles use the icon at 48px; the Beranda row at 32px. Never a Lucide sprite for a trade. Selected tile = 2px primary ring + check badge.
- "Tersedia Hari Ini" (EN "Available Today"): on owner Beranda above the category tiles, a horizontal Stories-style row of at most 8 tukang who are Aktif today: 64px round avatar with a violet ring (2px background gap + 3px primary), first name 15px/700 and trade 15px/500 under it. Discovery only, never framed as a ranking; the word "recommended"/"rekomendasi" is not used anywhere in the UI.
- Penghasilan calendar (tukang mode, refs 09/10): total for the month at the top (32px/700 on the violet hero card, with "days worked" and "jobs" pills), then ‹ month › arrows + "Hari ini" chip, then a Monday-first 7-column grid of 8px-radius tiles with 4px gaps and no lines. A paid day = tint tile with the day number and the short amount ("133rb" / "133k"); a day off = plain tile; today = 2px primary ring. Under the grid, the list of paid jobs (job, dates, amount) and a Total row. Day tiles, job rows and the month total come from one data list, so they always add up.
- Empty state: centred card, one large illustration/icon, a 2–3 word title, one short meta line.
## Header
- Logo left (34px tall, from the logo SVG files as-is) + ONE profile avatar right (40px). Tapping the avatar opens the Akun drawer. NO hamburger (☰), NO extra icons, NO crowded header. The ONE "DEMO" badge sits next to the logo.
## Navigation (exactly 4 tabs, always the same)
- Beranda (Home) / Cari Tukang (Find Tukang) / Pesanan (Orders) / Chat. ICONS ONLY (owner decision, mockup v4): no text label on any tab. Each tab carries an `aria-label` in the current language (with the badge count, e.g. "Pesanan, 1 baru" / "Orders, 1 new"). Number badges only for unread messages (Chat 2) and active orders (Pesanan 1).
- The nav is a FLOATING PILL: a solid dark pill (#1A1033; #221544 in dark mode), 999px radius, 72px tall, inset 16px from the sides and 22px above the bottom edge with a soft shadow. No translucency.
- Icons are the FINAL 24px files from `mockup/assets/icons/`, never an inline Lucide sprite. The pill is always dark, so the tabs use the dark set in light and dark mode. ACTIVE tab: the filled icon `dark/<name>.svg` (primary #DDD6FE = 6.46:1 on the capsule) inside a lighter #5B21B6 capsule; in Halloween `halloween/<name>.svg` (primary #F97316 = 3.20:1 on the capsule). INACTIVE: the outlined icon `dark/<name>-outline.svg` (#9CA3AF = 7.09:1 on #1A1033, 6.57:1 on #221544). Filled vs outlined shape plus the capsule carry the state, never colour alone. Halloween adds a 2px #F97316 ring on the active capsule and the bat flies on a tab switch. Sticky action bars float above the pill.
- Akun (Account) and Penghasilan (Earnings) live in the Akun drawer, opened from the header avatar.
- Tukang Mode flips the nav: Beranda (job feed) / Permintaan (Incoming requests) / Pesanan / Chat.
## Language and modes
- The app is bilingual: Indonesian + English. The language control is ONE toggle button (shows "ID" or "EN" and switches on tap) — NOT two separate pills. It is on the login screen AND in the Akun drawer/Settings. The choice is saved on the device and applies to all screens. ALL UI text must exist in both languages — labels, buttons, error messages, status, placeholders, notifications. English mode = 100% English, with no Indonesian text leaking in. Untranslated text is a blocking bug.
- The app MUST have light mode and dark mode. The toggle is in the Akun drawer/Settings and applies to all screens and all themes.
## Variant usage rules (icon pack, `mockup/assets/icons/SYSTEM.md`)
- Nav icons: the pill is always a dark surface, so the DARK set is used in all modes. Active tab = filled `dark/<name>.svg`, inactive tab = `dark/<name>-outline.svg`. In Halloween mode the ACTIVE icon uses the HALLOWEEN variant `halloween/<name>.svg`; inactive stays dark outline.
- Category icons follow the surface theme: light phone → LIGHT set; dark phone → DARK set; Halloween mode → HALLOWEEN set.
- All other UI glyphs use the inline sprite in the theme colour; they are not part of the 3-variant pack.
## Imagery and copy
- Visual-first, minimal text: labels 2–3 words. No paragraphs on cards.
- Use REAL photos for tukang avatars and job photos (free licence, e.g. Unsplash), downloaded and self-hosted — never hotlinked. Until a photo exists, use a gradient avatar with initials and a tinted placeholder tile with a Lucide icon.
- UI icons: the MyTukang "Bold Hierarchical" set in `mockup/assets/icons/` (system, tokens and usage: `mockup/assets/icons/SYSTEM.md`). Draw new icons only inside that system and the `mytukang-icon-design` skill; do not mix in other icon libraries.
## Screens (24, one main action per screen)
- 1 Login (phone number; language toggle; two doors: "Masuk sebagai pengguna baru" (Indonesian UI string; English UI: "Enter as a new user") / "Coba mode Beta" (Indonesian UI string; English UI: "Try Beta mode") with sample data + demo account Rina). 2 OTP (SIMULASI label, demo code 123456, 5-minute countdown). 3 Beranda (owner mode). 4 Posting screen 0 — Choose Package. 5 Posting — Choose trade (6 cards: Batu, Kayu, Cat, Keramik, Plafon, Serabutan). 6 Posting — Choose job (everyday language + icons; 3 out-of-scope problems redirected). 7 Posting — Type, photo, rooms, size. 8 Posting — Condition, materials, design. 9 Posting — Payment method, team, schedule, access. 10 Posting summary (12 lines to check; up/down-package rules). 11 Estimate detail (3 tiers + rate light). 12 Tukang list (maximum 5). 13 Tukang profile (plate label, rate light). 14 Booking confirmation (Scope of Work; deposit button inactive until both parties approve the scope). 15 Chat (BETA). 16 Active orders. 17 Complete and handover. 18 Double-blind review. 19 Leaderboard. 20 Owner profile. 21 Tukang profile (tukang mode). 22 Tukang Mode home — job feed ("Pekerjaan di dekatmu" (Indonesian UI string; English UI: "Jobs near you")). 23 Permintaan (incoming requests). 24 Penghasilan (drawer; monthly calendar).
## DEMO and SIMULASI markers
- "DEMO": sample data uses ONE "DEMO" marker per screen (a small badge in the header). NOT a label on every card. Tukang cards, job cards, and price cards do NOT carry their own "SIMULASI"/"sample data" labels.
- "SIMULASI": every simulation screen (OTP, escrow, KTP verification, payment) carries a visible "SIMULASI" label. Escrow is labelled "SIMULASI — bukan escrow bank sungguhan" (Indonesian UI string; English UI: "SIMULATION — not a real bank escrow"). OTP is labelled "SIMULASI — kode OTP demo: 123456" (Indonesian UI string; English UI: "SIMULATION — demo OTP code: 123456").
## Halloween (Costume Contest — FINAL plan, theme variant, no mascot)
- Halloween is a THEME VARIANT, not tiny icons on the normal theme. When Halloween is ON: darker, murkier background (near-black #0B0716 with violet and pumpkin-orange fog gradients), dark surfaces, pumpkin-orange accent #F97316 used sparingly alongside violet (e.g. the active-nav indicator), and the 6 icons LARGE (40–80px) and clearly visible. Toggle in Profile / Akun drawer turns it off. NO mascot.
- The 6 characters are ONE drawn SVG family that follows the owner's standard (`assets/halloween/standard-reference/`), stored in `assets/halloween/` as `.svg` and referenced locally (no PNG). Family rules (full spec: `mockup/assets/icons/SYSTEM.md`, "Halloween characters"): 72 x 72 grid (`viewBox="0 0 72 72"`), one bold silhouette per character, minimal features, one flat fill and no outline. Exceptions: the cobweb is drawn in 3-unit threads, and the dark characters (black cat, dark-brown bats) carry a thin 2-unit lavender #C4B5FD outline so they separate from #0B0716. Do not mix in outside artwork; change a character only by editing its SVG within these rules:
  1. Pumpkin (carved jack-o-lantern, triangle eyes, jagged mouth) — `pumpkin-colored.svg`.
  2. Ghost (white, two black oval eyes) — `ghost-colored.svg`; the chat peek uses the same ghost tilted -10° — `ghost-peek.svg`.
  3. Black cat (sitting silhouette, two red eyes) — `cat-redeye.svg`. The eyes sit at 41.9% / 34.8% and 58.1% / 34.8% of the box (x 30.2 and 41.8, y 25.06 on the 72 grid); the mockup places one eye-pulse overlay on each.
  4. Bats (flock of 3, dark brown, red eyes) — `bat-filled.svg`.
  5. Cobweb (lavender threads, anchored top-left) — `cobweb-colored.svg`.
  6. Gold crescent moon (#FACC15) — `moon-crescent-gold.svg`.
- Placement — one home per icon: Pumpkin: Beranda header + Login/splash, 64–80px. Ghost: Chat (peeking from behind the composer) + empty states, 48–64px. Black cat: Cari Tukang (corner next to the title) + Akun drawer, 48–64px, on a soft warm glow so the silhouette reads on dark. Bat: header of Beranda and Pesanan, 48–64px. Cobweb: top-left corner of the main card on Beranda / Pesanan / Cari Tukang, 40–56px. Gold crescent moon: dark-mode header + Login, 40–56px.
- 8 animations, each tied to a function: (1) pumpkin candle flicker (Beranda, continuous, subtle); (2) pumpkin grin flash (booking/order or deposit confirmed); (3) ghost float (empty state); (4) ghost peek (new chat message arrives); (5) cat eye pulse (Cari Tukang searching/loading); (6) bat fly (bottom-nav tab switch); (7) moon halo pulse (dark mode on); (8) cobweb sway (card/screen load). Subtle and short; never block reading or buttons; all disabled under `prefers-reduced-motion: reduce` and when Halloween is off.
- Rules: NEVER put a Halloween icon on (or overlapping) a button, a price, or a warning. Never change functional colours (red problem, green match) into Halloween colours.
- The Halloween logo variant (`mytukang-logo-halloween.svg`) is ONLY for the splash/login and Devpost — never the launcher icon.
## Accessibility (numbers to meet)
- Main text contrast minimum 7:1 (AAA); large text minimum 3:1. Touch target minimum 48×48 dp, minimum 8 dp between targets. All images and functional icons have alt text or a label; decorative Halloween images use empty alt. Keyboard focus is clearly visible (2px primary-colour outline). Every action can be completed with the keyboard alone. Error messages use text, not colour alone. Text never smaller than 12px; main body minimum 17px. Font weight never below 500; opacity never below 100%.
## Verification loop (every design change)
- Screenshot every changed screen at 390px wide (light, dark, Halloween on). Compare against the reference screenshots in `mockup/references/` on spacing, card depth, radius, shadow, type scale, colour use and bottom nav. List what still differs and fix it before showing the screen. Never present a screen that was not screenshot-checked.
- Measurable checks: no horizontal overflow at 390px; no card with a border; no visible text under 12px or under weight 500; one primary button per screen; one DEMO badge per screen; no Halloween icon over a button, price or warning.
