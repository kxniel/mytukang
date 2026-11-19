# MyTukang icon system: Bold Hierarchical

Direction A, "Ridge Cap". Each icon is one bold silhouette: a primary ridge cap (the steep upper pitch breaking into wide, shallow eaves of the Atap M logo) overlaps a lighter body, with at most one notch (a real hole). Depth comes from the value step between the two overlapping shapes, like SF Symbols hierarchical rendering. No mask cut, gradient, glass, blur or shadow.

## Files

| Path | Content |
|---|---|
| `*.svg` (13) | Standard set, light mode, active |
| `*-outline.svg` (5) | Nav inactive state: beranda, cari-tukang, pesanan, chat, permintaan (2px stroke, round caps and joins) |
| `dark/` | Dark-mode twins of all 13 plus the 5 outlines |
| `halloween/` | 13 Halloween variants (same names and geometry) |
| `phase1/` | Phase 1 direction A/B/C sketches (beranda, batu, posting), kept because `preview.html` references them |
| `preview.html` | Review page: all sets at 24px and 48px, light and dark, pill nav, Phase 1 |

Icons: batu (masonry), kayu (carpentry), cat (painting), keramik (tiling), plafon (ceiling), serabutan (handyman), beranda, cari-tukang, posting, pesanan, akun, chat, permintaan.

## Tokens (only these)

| State | Primary | Body | Measured contrast |
|---|---|---|---|
| Light, active | `#5B21B6` | `#8B5CF6` | 8.98:1 and 4.23:1 on #FFFFFF |
| Dark, active | `#C4B5FD` | `#8B5CF6` | 10.77:1 on #0B0716 for #C4B5FD (10.97:1 on #060510) |
| Light, inactive | `#4B5563` | `#9CA3AF` | |
| Dark, inactive | `#9CA3AF` | `#4B5563` | |
| Halloween, active | `#F97316` | `#C4B5FD` | 7.09:1 and 10.77:1 on #0B0716 |
| Halloween glow | `#F59E0B` | small highlight on the primary only | 9.26:1 on #0B0716 |

Value step between primary and body, measured: light `#5B21B6` on `#8B5CF6` is 2.12:1, dark `#C4B5FD` on `#8B5CF6` is 2.29:1. The light step is faint at 24px. No new token was added to strengthen it. The Halloween glow on its orange primary is 1.31:1, so it reads as a texture at 48px and a faint tint at 24px. It is not a carrier of meaning.

`posting.svg` uses a white plus on the primary tile in light mode. In dark mode the plus is a hole in the `#C4B5FD` tile (white on `#C4B5FD` fails contrast), so the background shows through. Red, green and amber are functional colours and never appear in standard icons.

## Grid, keylines, pixel grid

24 x 24 canvas, `viewBox="0 0 24 24"`, live area 2 to 22. Keylines: circle 20, square 18, vertical rectangle 16 x 20, horizontal rectangle 20 x 16. Straight edges sit on whole units. Centre by visual mass.

## Optical sizing

Category icons are designed at 48px, nav icons at 24px, then checked at the other size. At 24px: thicken, drop interior detail, enlarge counters. If one geometry cannot serve both sizes, add `<name>-24.svg`. No icon needed one in this release.

## Nav toggle

Active tab = filled icon + tinted pill + bold label. Inactive tab = `*-outline.svg` in the muted tone. The shape change is the state signal. `posting` and `akun` are not tabs and stay filled.

## Usage and accessibility

Use as `<img src="...">`. Next to a visible label use `alt=""`. Alone, give an `aria-label` or `alt` (the SVGs carry `role="img"` and an `aria-label`). Swap to `dark/` in dark mode. Do not recolour outside the token table; measure and record contrast before adding any hex.
