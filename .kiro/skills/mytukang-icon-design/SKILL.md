---
name: mytukang-icon-design
description: Design and draw the MyTukang icon package ("Bold Hierarchical" system) — 13 standard icons, 5 nav outline variants, 13 Halloween variants — on a 24x24 grid with hierarchical rendering, optical sizing, and the Atap M ownable device. Use when drawing, revising, or reviewing MyTukang icons. Not a general icon-design skill.
---

# mytukang-icon-design

## Purpose

This skill has one purpose: design and draw the MyTukang icon package. It is NOT a general icon-design skill. If the request is something else, do not use it.

MyTukang ("Gojek for tukang") connects homeowners with daily freelance construction workers in Indonesia. The users are homeowners (many older, not app-fluent) and tukang (working outdoors in sunlight, on cheap phones). They need icons they can recognise at a glance, in bright sunlight, at 24px, without reading a label.

The brand is Midnight Violet. The app already has a logo, "Atap M" (a roof forming the letter M). The icons must feel like they belong to that brand — bold, solid, unmistakably MyTukang — not like a generic icon library.

## The system: "Bold Hierarchical"

One hue per icon, layered by overlapping filled shapes, depth from value steps — not from a mask cut.

- **Visual language: a bold stamped silhouette.** Each icon is ONE solid silhouette, like a woodcut stamp or a rubber stamp pressed hard. Inside the silhouette there is exactly ONE notch — a single hole where the background shows through — that says what the tool is. The icon should look stamped, not drawn with a pen.
- **Depth the Apple way:** "Consider basing your icon design around filled, overlapping shapes. Overlapping solid shapes in the foreground… can give an icon a sense of depth." (Apple HIG, app-icons.) The primary mark overlaps the body; they touch and overlap — they are never separated by a background-coloured cut. Depth comes from the value step between the overlapping shapes, exactly like SF Symbols hierarchical rendering: one colour at stepped opacities per layer.
- **Weight reference:** the heaviness of Material Symbols at weight 700 (bold), and the layered depth of SF Symbols hierarchical rendering. The icon should feel heavy in the hand, not light and sketchy.
- **The ownable device:** the Atap M roof. The limas/joglo roof angle (a steep upper pitch breaking into wide, shallow eaves) is the brand's mark — it is already the logo. The icon set must carry ONE ownable device derived from that roof.
- **Mood:** a craftsman's stamp — bold, solid, warm, unmistakably made by hand, but clean and precise. Not cute, not cartoonish, not decorative.
- **Avoid:** thin 2px line icons (rejected v1); two-tone duotone with a mask cut (rejected v2); gradients, glass, blur, inner shadows, neon glow, or 3D inside a standard icon; generic geometric shapes with no trade identity; wayang curves, batik patterns, carved ornaments, faces, mascots; emoji-like expressions; any effect that dates quickly (glossy gradients, neumorphism, grain, hand-drawn wobble).

## Colour tokens (exact — use only these)

Standard set — one hue family (violet steps), overlapping filled shapes:

| State | Primary mark (full strength) | Body (lighter step, overlapping) |
|---|---|---|
| Light, active | `#5B21B6` (8.98:1 on #FFFFFF) | `#8B5CF6` (4.23:1 on #FFFFFF) |
| Dark, active | `#C4B5FD` (10.97:1 on #060510) | `#8B5CF6` (4.78:1 on #060510) |
| Light, inactive | `#4B5563` | `#9CA3AF` |
| Dark, inactive | `#9CA3AF` | `#4B5563` |

Halloween set — orange primary + lavender body + amber glow accent. **This overrides the old "darker/murkier" direction: for icons, murky is banned. The background may be dark; the icons must be luminous.**

| State | Primary mark | Body | Glow accent |
|---|---|---|---|
| Halloween, active | `#F97316` (7.09:1 on #0B0716) | `#C4B5FD` (lavender — verify ≥3:1 on #0B0716 and report the measured number) | `#F59E0B` (amber — a small candlelight highlight on the primary mark ONLY, never a fill) |
| Halloween, inactive | `#9CA3AF` | `#4B5563` | none |

Rules: the primary mark and the body OVERLAP (they touch; no background-coloured cut between them). The notch is a real hole (background shows through), at least 1.5 units wide so it reads at 24px. No third colour in the standard set. Red, green, and amber are functional colours and never appear in standard icons. Do not introduce any new hex without measuring its contrast and reporting the number.

## The 13 icons

| File | Meaning | English name |
|---|---|---|
| `batu.svg` | Masonry: brick wall | Masonry |
| `kayu.svg` | Carpentry: hand saw | Carpentry |
| `cat.svg` | Painting: paint roller | Painting |
| `keramik.svg` | Tiling: tiles | Tiling |
| `plafon.svg` | Ceiling: ceiling + lamp | Ceiling |
| `serabutan.svg` | Handyman: wrench | Handyman |
| `beranda.svg` | Home | Home |
| `cari-tukang.svg` | Find Tukang: magnifier | Find Tukang |
| `posting.svg` | Post a job: plus | Post a job |
| `pesanan.svg` | Orders: clipboard + check | Orders |
| `akun.svg` | Account: person | Account |
| `chat.svg` | Chat: message bubble | Chat |
| `permintaan.svg` | Requests: bell | Requests |

Plus 5 outline variants for the navigation tabs: `beranda-outline.svg`, `cari-tukang-outline.svg`, `pesanan-outline.svg`, `chat-outline.svg`, `permintaan-outline.svg`. Same geometry as the filled version, drawn as a 2px stroke (round caps and joins), in the muted tone. The outline variant is the INACTIVE state; the filled version is the ACTIVE state. This is the Material 3 + iOS tab bar convention. The 6 category icons, `posting.svg` (always a filled violet tile + white plus), and `akun.svg` (opened from the header avatar, not a tab) stay filled-only.

Plus 13 Halloween variants in `mockup/assets/icons/halloween/` (same filenames, same geometry, Halloween tokens).

## Halloween characters — the owner's standard

The 6 Halloween characters in `mockup/assets/halloween/` (pumpkin, ghost, black cat, a flock of 3 bats, cobweb, gold crescent moon) are a separate family from the icons. They follow the **owner's standard**, `mockup/assets/halloween/standard-reference/ghost-standard.png`: a white ghost on violet, one bold silhouette with two solid black oval eyes and nothing else. This replaces the Irasutoya-inspired kawaii direction (too cute, too detailed: its pumpkin never read as a pumpkin) and the earlier OpenMoji and halloween.js sources.

- **Silhouette first.** One bold silhouette per character. Filled solid black on white, the silhouette alone must be nameable at 48px. A weak silhouette fails; features cannot rescue it. Build the silhouette until it reads WITHOUT a face, and only then add the minimal features.
- **Minimal features.** Only what the identity needs. Ghost: two oval eyes. Pumpkin: dark cut-outs of two triangle eyes and ONE simple jagged grin (the grin is part of the jack-o'-lantern identity). Cat: two red oval eyes. Bats: two small red eyes each. Moon: no face. No blush, smile, shine, ribbon, collar, accessories or texture.
- **No outline**: one flat bold fill that stands on its own against the background. There are two exceptions:
  - **Cobweb.** It is a stroked character: 4 radii + 3 rings from the top-left corner, lavender `#C4B5FD`, stroke 3, opacity 1.
  - **Dark characters.** The black cat (`#17102A`) and the dark-brown bats (`#2E1B10`) carry a THIN lavender `#C4B5FD` outline of exactly 2 grid units with round joins. On a scaled shape the stroke width is 2 / scale. The outline separates a black body from `#0B0716`; it is not a border or a sticker edge, and it is never thicker than 2 units.
- **Slightly organic.** Hand-tuned and a little imperfect, like the lean of the reference ghost. Neither sterile clip-art nor wobbly.
- **Grid and contrast.** 72 x 72 (`viewBox="0 0 72 72"`). The 24 x 24 grid stays for the standard icons. The main fill of every light character is at least 7:1 on `#0B0716`; measure and report it. Dark characters are carried by the lavender outline (10.76:1 on `#0B0716`). Their red eyes `#FF5A5A` measure 5.99:1 on the cat body and 5.35:1 on the bat body.
- **The ghost is copied, not redrawn.** `ghost-colored.svg` is a faithful vectorisation of the reference: the same silhouette proportions, eye size, spacing and position, and wavy hem. Variants change only the pose or angle, never the design: `ghost-peek.svg` is the same ghost tilted for the Chat peek. Crop through placement (overflow or an opaque element in front), never by redrawing the shape.
- **Uniformity.** All six are at the same level: the same boldness, the same minimalism, the same silhouette-first construction, flat fills on the 72 grid. If one is busier or weaker than the others, it fails.
- **Placements do not change:** pumpkin = Beranda header, Login/splash (80px) and toast; ghost = Chat peek (`ghost-peek.svg`) and empty state (64px); cat = Cari Tukang corner and Akun drawer (eye-pulse overlay at 50% / 34.8%); bats = Beranda and Pesanan header; cobweb = top-left corner of the main card; moon = dark-mode header and Login.
- **Verify** with two renders at 390px: (1) all six in solid black on white at 48px, each nameable from the silhouette (hide the pumpkin's face: it must still read as a pumpkin); (2) all six in colour on `#0B0716` at 48px and at their placement sizes, reading as one set at the standard of the reference ghost.

## System rules

- **Grid:** 24 × 24 unit canvas, `viewBox="0 0 24 24"`. Live area 2 to 22 (20 units, 2 units of padding — Material Design 3). Keylines for optical equivalence: circle 20 units, square 18 units, vertical rectangle 16 × 20, horizontal rectangle 20 × 16. Round shapes use the full live area; square shapes sit inside it — otherwise circles look smaller than squares at the same bounding box.
- **Pixel grid:** align all straight edges to full pixel boundaries. Zoom to 800% at 1x and check: no horizontal or vertical edge may fall between pixels.
- **Optical centering:** centre each icon by visual mass, not by bounding box. Asymmetric icons get padding to balance them.
- **One familiar metaphor per icon** (Apple HIG). Two mandatory fixes: (a) `plafon.svg` (Ceiling) MUST read as a ceiling FIRST and a lamp second; (b) `akun.svg` (Account) MUST be distinctive, not the most generic shape in the set.
- **5-second test:** show each icon to a stranger for 5 seconds. If they cannot name the referent or action, the metaphor is too abstract — redraw it.
- **Optical sizing:** design each icon at its primary size (48px for the 6 category icons, 24px for the 7 nav icons). Then render it at the other size and fix what breaks: at 24px, thicken shapes, remove interior detail, enlarge counters. If one geometry cannot read at both sizes, deliver a second geometry for the small size (`<name>-24.svg`) for that icon only — and say so in the final summary, with the reason.
- **One bold silhouette + one notch per icon.** No thin 2px line icons. No two-hue mask cut. No gradients, glass, blur, inner shadows, or 3D inside a standard icon. The Halloween glow accent is the only exception, and only as a small highlight.
- **No wayang curves, batik patterns, carved ornaments, faces, or mascots.** No copying another brand's glyphs. Every shape is drawn on this grid.
- **Functional icons need a text label or `aria-label`.** Icons next to a visible label are decorative: `alt=""`.

## Work in two phases

**Phase 1 — Three directions (before building the full set).** Draw THREE candidate ownable devices. Each direction is: (1) a one-line name and description of the device, (2) three icons drawn in that direction — `beranda.svg`, `batu.svg`, and `posting.svg` (one nav, one category, one action). Show all three directions in `preview.html` under "Direction A / B / C". Then pick the strongest using this rule, in this order: (a) it reads at 24px in the 5-second test; (b) the device is visible in every one of the three test icons; (c) it is clearly distinct from Lucide thin lines, Material geometric filled, and Ant Design two-tone. Report the choice — and why the other two were rejected — in the final summary.

**Phase 2 — Full set.** Build all 13 + 5 outline + 13 Halloween icons in the chosen direction.

## Acceptance criteria (definition of done — check every box before finishing)

- [ ] 13 standard icons + 5 outline nav variants + 13 Halloween variants, all valid SVG, all on a 24 × 24 grid with the 20 × 20 live area.
- [ ] Every icon passes the 5-second test at 24px and reads clearly at 48px.
- [ ] One bold silhouette + at most one notch per icon. No thin 2px line icons. No two-hue mask cut.
- [ ] `plafon.svg` reads as a ceiling FIRST. `akun.svg` is distinctive, not generic.
- [ ] Halloween icons are luminous: the lavender body (#C4B5FD) is verified ≥3:1 on the Halloween background (report the measured number); the amber glow is present on the primary mark; the set does not look muted or murky next to the 6 characters.
- [ ] Active nav = filled; inactive nav = outline. The shape change is the state signal (plus the pill and the label).
- [ ] Every tone uses only the token table above. No new hex was introduced without a contrast measurement and a reported number.
- [ ] The 6 Halloween characters follow "Halloween characters — the owner's standard": each passes the silhouette test (solid black on white, nameable at 48px), minimal features only, no outline (except the cobweb and the thin 2-unit lavender outline on the dark cat and bats), main fill ≥7:1 on #0B0716 for light characters and lavender outline for dark ones (reported), one uniform set at the level of the reference ghost. If any was redrawn, the summary says which one and why.
- [ ] `preview.html` shows: the three Phase 1 directions; all three parts at 24px and 48px, light and dark; the floating pill nav with 4 tabs in both modes, Home active.
- [ ] `SYSTEM.md` documents the system, tokens, grid/keylines, optical-sizing rule, nav toggle, and usage.
- [ ] `.kiro/steering/design.md` no longer says "UI icons: Lucide only … NEVER hand-draw an icon in SVG".
- [ ] Branch + pull request opened.

## Verification loop (do this before calling the task done)

1. Render `preview.html` in headless Chromium and screenshot it at 390px. LOOK at every section: the three directions, the 13 standard icons at 24px and 48px on light and dark, the 13 Halloween variants, the 6 characters, and the assembled floating pill nav in both modes.
2. Judge each icon yourself against the acceptance criteria: does it read at 24px? Is it creative (one ownable device, visible)? Is it modern (bold, hierarchical, not two-tone)? Is Halloween vivid?
3. List every icon that fails, fix it, and re-screenshot. Repeat for a maximum of 5 passes. Fix one category at a time, structural first (metaphor, mass, geometry), then polish (tokens, alignment).
4. If 5 passes are reached and something still fails, do NOT claim the task is done. Report the remaining failures honestly in the final summary.

## Sources (what each contributes — and its limits)

- **Apple Human Interface Guidelines** (developer.apple.com): legibility discipline — one familiar metaphor, filled shapes, optical centering, hierarchical rendering (one colour at stepped opacities = depth), separate light/dark assets, contrast ≥4.5:1 (target 7:1). Limit: no 24/48px grid/stroke numbers; Apple deliberately does not encourage novelty in interface icons. SF Symbols glyphs are Apple-platform-only and forbidden in app icons/logos/trademark use — use the PRINCIPLES, not the glyphs.
- **Material Design 3 — Icons** (m3.material.io): 24dp grid, 20×20 live area, keylines (circle 20, square 18, vertical 16×20, horizontal 20×16) for optical equivalence, 2dp stroke, outlined = inactive / filled = active (nav). Material Symbols: variable font, opsz 20–48, wght 100–700, FILL 0/1; Apache 2.0.
- **Lucide** (lucide.dev, ISC): 24×24 canvas, 1px safe zone, 2px stroke, round joins/caps, pixel grid. Use its RULES, not its STYLE — thin 2px line icons were rejected as generic/dated.
- **harness-engineering design-iconography** (GitHub): the only custom icon-drawing method found — pixel grid (zoom 800% at 1x), stroke system (1.5/2/2.5/3px), optical sizing per tier (below 20px: +0.5px stroke, 30–50% less detail), 5-second metaphor test, filled vs outlined systematically, optical weight (circle +2%, triangle +4–6%), family not collection, anti-patterns.
- **ux-ui-agent-skills (XIAS) icon-system.md**: best checklist — one 24×24 grid, one live area + padding, one stroke, optical alignment, currentColor, size tokens, 4-question verification. Limit: no 48px token; "scale the canvas, not the stroke" is wrong if read literally for 24→48.
- **ui-ux-pro-max-skill and mobile-app-ui-design**: least relevant — both treat icons as a consumed library (Phosphor/Lucide), not as design. Custom iconography in ui-ux-pro-max is a PAID Premium feature, not in the free clone.
- **Honest gaps:** no controlled test that hierarchical rendering reads better than duotone for older Indonesian users at 24px; no field 5-second test with Bandung tukang and homeowners; whether the Atap device reads at 24px is unproven until sketched — that is why Phase 1 shows three directions first.
