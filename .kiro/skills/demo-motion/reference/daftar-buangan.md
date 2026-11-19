# Discarded list / Daftar buangan

Note: the project brief says this list has 13 items but names only 12 distinct items. This file lists the 12 named items. No 13th item has been invented.

These items are NOT in the core stack. Reasons as of 19 Nov 2026. Do not add them unless the stated condition applies.

1. **Blender**: no built-in skill in any agent (the opposite claim is false). Gated branch, load only when all three hold: the shot is a true 3D shot, Blender is installed, and it is driven headless via `blender --background --python` or MCP-for-Blender (a third-party package + Blender 5.2+). Never load the blender/blender source repo.
2. **three.js**: conditional branch only if the script contains a real 3D product shot.
3. **react-three-rapier**: conditional branch only if the script contains a real 3D product shot.
4. **react-postprocessing**: conditional branch only if the script contains a real 3D product shot.
5. **three.quarks**: conditional branch only if the script contains a real 3D product shot.
6. **Hairline**: outputs interactive HTML pages, not video.
7. **Anatomy**: outputs interactive HTML pages, not video.
8. **Anatomy-reveal**: 0 stars, 2-4 hours to build an object, render about 2 minutes per second of film, silent film. Only if an exploded view is the central shot.
9. **Manim**: gated explainer-only branch. If a shot is a diagram/math explainer (not a product shot), ManimCommunity/manim is the tool; otherwise do not load it.
10. **lottie-web**: last release May 2025; web player only, does not export MP4. For new work prefer the dotLottie player.
11. **Tweakpane**: tuning panel during development; does not appear in the final video.
12. **motiondivision/motion**: recorded as a library, not a skill (the /motion skill lives in the separate motiondivision/ai-kit repo). Motion itself remains usable in the core stack as a library (see [stack-inti.md](stack-inti.md)).

Source for all entries: the project brief for this skill (dated 19 Nov 2026). These reasons were not independently verified, except the last: motiondivision/motion was verified as an MIT animation library, and the separate motiondivision/ai-kit repo was verified to document a `/motion` command.
