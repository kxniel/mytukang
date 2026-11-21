# Photo provenance — `assets/photos/`

**Status: removed.** On 21 Nov 2026 the Direction C implementation (spec
`.kiro/specs/direction-c-implementation`, brief §5.6) deleted every photo listed
below, together with all references to them in app code (`data/trades.js`) and the
service-worker precache list (`sw.js`, cache version bumped to v32). The app shows
no photos of people: worker faces are initials (`.face`), trades are drawn icons
and the mini-house glyph.

Why: Direction C allows no stock imagery, and the photos never had a recorded
licence or consent source (see the history below). Removing them settles the
pending decision without presenting any photo as cleared for publication. The
files remain in git history only.

## History (kept for the record)

| File | Used for |
|---|---|
| `tukang-2.jpg` | Carpentry trade card photo (`data/trades.js`) |
| `tukang-3.jpg` | Painting trade card photo |
| `tukang-4.jpg` | Masonry trade card photo |
| `job-1.jpg`, `job-3.jpg` | Painting sample-work photos |

**Status before removal: no recorded licence or consent source.** These photos were copied from the approved mockup. There is no record of who took them, under what licence they may be used, or whether the people shown consented to their use.

**Decision pending (resolved 21 Nov 2026 by removal).** Before any public release the project owner decides, for each photo, one of: record a licence and consent source here, replace it with a photo that has one, or remove it (the trade cards then show initials on a tonal panel, `design.md` "Imagery and copy"). Until that decision, the photos stay unchanged and must not be presented as cleared for publication.
