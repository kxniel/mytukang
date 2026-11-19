# MyTukang icons v2: Solid Duotone

This package replaces the v1 thin line icons (2px stroke, no fill, Lucide / Material style), which the owner rejected as generic and dated. Open `preview.html` in this folder to see every part of the package on light, dark and Halloween backgrounds, plus the assembled bottom nav.

## Direction

v2 uses one system for every icon: **solid duotone**. Each icon is built from filled shapes in two tones of one hue, with a small cut between the tones and rounded geometry.

Why this direction lasts until 2028:

- iOS 26 (Liquid Glass, June 2025) and Material 3 Expressive (May 2025) both moved navigation to solid, heavier glyphs and put the material effects (glass, blur, motion) on the containers: tab bars, pills, sheets. They did not put those effects inside the glyph. v2 follows that split. The icon stays solid and flat, and the floating nav pill carries the glass.
- Solid filled shapes with layered tones have been in mainstream use for over a decade and are still the base of current system icon sets. They do not depend on a short-lived effect.
- Effects that date quickly were left out on purpose: glossy gradients inside glyphs, fake 3D, neumorphism, glass or blur inside the icon, neon glow, grain and texture, hand-drawn wobble.

The local character is in the shapes, not in decoration. The Home roof uses the two-pitch limas/joglo profile (a steep upper roof breaking into wide, shallow eaves). The Ceiling icon uses the stepped drop-ceiling profile common in Indonesian homes. There is no wayang curve, batik pattern or carved ornament anywhere, because none of these read at 24px.

## Part 1: Standard icons (13)

| File | Meaning | Primary tone (the mark) | Secondary tone (the body) |
|---|---|---|---|
| `batu.svg` | Masonry: brick wall | three bricks in a diagonal | the other bricks of the bond |
| `kayu.svg` | Carpentry: hand saw | toothed blade | D-handle with grip hole |
| `cat.svg` | Painting: paint roller | roller and a paint drip | frame and grip |
| `keramik.svg` | Tiling: tiles | one tile being set, tilted | three laid tiles |
| `plafon.svg` | Ceiling: ceiling + lamp | cord and pendant shade | stepped ceiling and bulb |
| `serabutan.svg` | Handyman: wrench | open-end head and neck | grip |
| `beranda.svg` | Home | limas/joglo roof and door | walls |
| `cari-tukang.svg` | Find Tukang: magnifier | lens ring and heavy handle | glass |
| `posting.svg` | Post a job: plus | plus | rounded-square tile |
| `pesanan.svg` | Orders: clipboard + check | clip and check | board |
| `akun.svg` | Account: person | head | shoulders |
| `chat.svg` | Chat: message bubble | front bubble | reply bubble behind it |
| `permintaan.svg` | Requests: bell | bell | clapper |

The filenames are product identifiers fixed by the brief. All titles, comments and labels are English.

## Part 2: Halloween variants (13)

`halloween/` holds the same 13 filenames with the same geometry. Only the tones change:

- Primary tone: pumpkin orange `#F97316`, in the place where the standard set uses violet `#5B21B6`.
- Secondary tone: violet `#8B5CF6`, so orange and violet appear together in every icon.
- Inactive (`#muted`): the same neutral pair as standard dark mode, so inactive tabs look the same with Halloween on or off.

They are drawn for the Halloween surfaces (`#0B0716` with violet and orange fog, cards `#1A1033`, active pill `#2A1B4E`). Halloween has no light mode.

## Part 3: Halloween characters (6, final, unchanged)

These are approved assets. v2 did not redraw any of them. They are illustrations shown at 48 to 80px. They are a separate tier from the 24px UI glyphs and do not need to match the duotone construction.

| File | Character | Size | Placement (one home per character) |
|---|---|---|---|
| `../halloween/pumpkin-colored.png` | Pumpkin (jack-o-lantern) | 64-80px | Home header + Login / splash |
| `../halloween/ghost-colored.png` | Ghost (white, red tongue) | 48-64px | Chat (peeking from behind the composer) + empty states |
| `../halloween/cat-redeye.svg` | Black cat with red eye | 48-64px | Find Tukang (next to the title) + Account drawer, always on a soft warm glow so the silhouette reads on dark |
| `../halloween/bat-filled.png` | Bat | 48-64px | Top header; flies across on bottom-nav tab switch |
| `../halloween/cobweb-colored.png` | Cobweb | 40-56px | Top-left corner of the main card |
| `../halloween/moon-crescent-gold.svg` | Gold crescent moon | 40-56px | Dark-mode header + Login |

Rules for the characters:

- Never on, or overlapping, a button, a price or a warning.
- No mascot. A character never speaks, guides or appears as a brand figure.
- Characters are decorative: use `alt=""`.
- Sizes are the visible character size. The PNG files and the moon SVG have about 40% transparent padding, so the image box has to be larger than the size in this table (see `.cbox` in `preview.html`).
- The cobweb is a dark line drawing. Place it on a lifted card surface, not on the darkest background.

## System rules

### Grid and keylines

- 24 × 24 unit canvas, `viewBox="0 0 24 24"`. Live area 2 to 22 (2 units of padding). Pointed or angled parts may go up to 1 unit past the live area: the eave tips, the chat bubble tail, the tilted tile and the rotated saw.
- Exported at 24px for navigation and inline use, and at 48px for categories. 16 to 20px is allowed inline. Do not scale strokes, because there are none.
- Visual mass is balanced by eye: a square tile (Post a job) uses 20 units, round and open shapes use the full live area.

### Weight

- Fills only. No outlines, and no `stroke` on visible geometry. A stroke appears only inside the cut mask.
- The narrowest bar-like part is 2 units (lamp cord, roller frame). Rings, checks and handles use 2.5 to 4.4 units. The plus uses 3.6 units.
- Smallest gap or hole: 1.5 units, which is 1.5px at 24px and 3px at 48px.

### Two tones and the cut

- Primary tone = the meaningful mark (roof, check, plus, bell, blade). Secondary tone = the body, container or support behind it.
- Where the two tones meet, the secondary is cut back by **1.5 units** around the primary. The cut is a mask built from the primary geometry, so it is always exact and always shows the real background. The tones never touch and never overlap visibly. This cut supplies the depth: the primary reads as sitting in front.
- Tones are solid colours at 100% opacity. Never use opacity to make the second tone.

| State | Primary | Secondary | File / fragment |
|---|---|---|---|
| Light, active / default | `#5B21B6` (8.98:1 on #FFFFFF, 7.57:1 on #EDE9FE) | `#8B5CF6` (4.23:1 on #FFFFFF, 3.57:1 on #EDE9FE) | `name.svg` |
| Dark, active | `#C4B5FD` (10.97:1 on #060510, 8.33:1 on #2A1B4E) | `#8B5CF6` (4.78:1 on #060510, 3.63:1 on #2A1B4E) | `name.svg#dark` |
| Light, inactive | `#4B5563` (7.56:1) | `#9CA3AF` (2.54:1) | `name.svg#muted` |
| Dark, inactive | `#9CA3AF` (7.98:1) | `#4B5563` (2.68:1) | `name.svg#muted-dark` |
| Halloween, active | `#F97316` (7.09:1 on #0B0716, 5.49:1 on #2A1B4E) | `#8B5CF6` (4.70:1 on #0B0716, 3.63:1 on #2A1B4E) | `halloween/name.svg` |
| Halloween, inactive | `#9CA3AF` | `#4B5563` | `halloween/name.svg#muted` |

Contrast was measured with the WCAG 2.x formula. In every active state, both tones reach at least 3:1 on the page background and on the active pill. In the inactive states, the secondary tone is below 3:1 on purpose so that inactive tabs recede. Inactive tabs always carry a text label.

### Corner language

- Every shape is rounded. Outer radii are 1.5 to 3.5 units on rectangles and 5 to 7 units on large containers (chat bubbles, the Post a job tile).
- Ends of bars and handles are fully round (capsules).
- Only functional points stay sharp: saw teeth, the roof peak and eave tips (softened with a small curve), and the bubble tails.
- Long diagonals are 45° (wrench, magnifier handle, check) or 38° (saw). The one tile being set in Tiling is tilted 14°. Do not add other rotations.

### Active state (bottom nav)

- Active tab: the icon in its active tones, a tinted pill behind it (56 × 32, `#EDE9FE` light / `#2A1B4E` dark and Halloween), a 700-weight label in the primary colour, and a 3 × 16px indicator under the label (`#5B21B6` / `#A78BFA` / Halloween `#F97316`).
- Inactive tab: `#muted` / `#muted-dark` icon, 500-weight label `#4B5563` / `#9CA3AF`, no pill.
- The icon shape does not change between states. There is no swap between outline and filled versions. Only the colour, the pill and the label change.
- The nav is a floating pill: 72px tall, fully rounded, 12px from the screen sides and 16px from the bottom, with a translucent surface, a 20px background blur and a soft shadow. The glass is on the pill only.
- **Four tabs.** Owner mode: Home (`beranda`), Find Tukang (`cari-tukang`), Orders (`pesanan`), Chat (`chat`). Tukang mode: Home, Requests (`permintaan`), Orders, Chat. Post a job (`posting`) is a button on Home, not a tab. Account (`akun`) opens from the header avatar, not a tab.

### Using the files

- As an image: `<img src="mockup/assets/icons/beranda.svg#dark" alt="">`. The fragment switches the tones. It uses the SVG `:target` selector, which works in current Chromium, Firefox and Safari.
- Inline: paste the SVG and set `--mt-icon-primary` / `--mt-icon-secondary` (Halloween: `--mth-icon-primary` / `--mth-icon-secondary`) on a parent element. Each file uses unique ids (`mt-<name>-p`, `mt-<name>-cut`; Halloween `mth-…`). If the same icon is pasted inline twice on one page, its ids repeat. Prefer `<img>` or a single sprite in that case.
- Functional icons need a text label or `aria-label`. Icons next to a visible label are decorative: `alt=""`.

### Do not

- Do not add outlines, line versions or a mixed "outline when inactive" set.
- Do not add gradients, glass, blur, inner shadows, glow or 3D inside an icon. Effects go on containers.
- Do not use opacity to make the second tone, and do not fill the cut gap.
- Do not add a third colour. Red, green and amber are functional colours and never appear in these icons.
- Do not add wayang curves, batik patterns, carved ornaments, faces or mascots.
- Do not put a Halloween character on a button, a price or a warning, or use one as a nav icon.
- Do not copy another brand's glyphs. Every shape here is drawn on this grid.
- Do not rotate, skew or recolour a single icon outside the token table.

## Note on the design steering file

`.kiro/steering/design.md` still says "UI icons: Lucide only … NEVER hand-draw an icon in SVG". That rule describes v1. Before these icons are wired into the app, update the rule to point to this package. This package does not change the app code.
