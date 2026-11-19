# Scene structure for a demo under 3 minutes

Source: the project brief for this skill (checked 19 Nov 2026). Timings are starting points; adjust to the brief.

## Recommended sequence

| Scene | Purpose | Typical length |
|-------|---------|----------------|
| Hook | State the problem or promise | 5-10 s |
| Product intro | Name and one-line value | 5-10 s |
| Feature scenes (2-4) | One feature per scene, one message each | 20-35 s each |
| Result / proof | Outcome the viewer gets | 10-15 s |
| Call to action | One next step, plus attribution if needed | 5-10 s |

Total must stay under 180 s. Leave a margin of at least 5 s.

## Rules

- One idea per scene. Each scene is its own Remotion `<Sequence>` or composition component.
- Define fps and per-scene durations in frames in one config file; derive the total from it.
- Use the same easing and duration scale from step 2 in all scenes.
- Keep on-screen text short; it must not collide with subtitles (reserve the lower third).
- Transitions between scenes are short and consistent.
- Check scene durations sum to the target before building polish.
