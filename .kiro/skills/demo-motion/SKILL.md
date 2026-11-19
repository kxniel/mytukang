---
name: demo-motion
description: Produce a product demo video under 3 minutes (motion graphics, subtitles, audio, export) using a fixed 6-step pipeline with Remotion, WhisperX, Openverse and FFmpeg. Use only when asked to make a product demo video. Not a general motion or animation skill.
---

# demo-motion

## Purpose

This skill has one purpose: produce a **product demo video shorter than 3 minutes**, covering motion graphics, subtitles, audio and export. It is NOT a general motion-design, animation, or video-editing skill. If the request is something else, do not use it.

Read before starting:

- [Prerequisites](reference/prasyarat.md): what must be installed. Nothing here "just works in the agent".
- [Core stack](reference/stack-inti.md): the only 7 components, with install commands.
- [License gates](reference/gerbang-lisensi.md): must pass BEFORE the first render.
- [Discarded list](reference/daftar-buangan.md): tools that are not in the core stack.
- [Scene structure](patterns/struktur-scene.md) and [subtitle pattern](patterns/subtitle-srt.md).
- [Quality checklist](checklist-kualitas.md): run at the end.

## Pipeline

Run the 6 steps in order. Each step has a quality gate. Do not move on until every line of the gate is true. If a gate cannot be met, stop and report to the user.

### 1. Brief

Capture goal (what the viewer should do or understand after watching), total duration (must be under 3:00), and format (aspect ratio, resolution, fps, language of narration and subtitles).

Gate:
- Goal is one sentence.
- Duration target is written down and is under 180 seconds.
- Format, fps and subtitle language are fixed.
- The prerequisites in [prasyarat.md](reference/prasyarat.md) are confirmed present.

### 2. Motion direction

Apply the principles from LottieFiles/motion-design-skill: timing, easing, choreography, and the 12 Disney principles as adapted for UI. These are principles only; that component does not render anything.

Gate:
- A written direction note exists: timing values, easing choices, and the order in which elements enter (choreography).
- Every motion has a purpose (guides attention or explains a change).
- Same easing family and duration scale are used across scenes.

### 3. Build scenes

Build the scenes in Remotion, following the guidance in remotion-dev/skills. Animate with Motion or GSAP. Use the pattern in [struktur-scene.md](patterns/struktur-scene.md).

Gate:
- [License gates](reference/gerbang-lisensi.md) for Remotion (team size) and GSAP (exception) have passed.
- Remotion Studio preview plays every scene without errors.
- Scene durations add up to the brief duration, under 3:00.
- All text is readable at the target resolution.

### 4. Subtitles

Generate subtitles with WhisperX (per-word timestamps, Japanese supported) and write SRT and/or VTT. Use [subtitle-srt.md](patterns/subtitle-srt.md).

Gate:
- Transcript was reviewed by a human or checked against the script.
- Timestamps line up with the audio in the preview.
- The file parses as valid SRT/VTT and uses the language set in step 1.

### 5. Music and SFX

Search the Openverse API (usable without an API key for light use). Use librosa only when a cut must align to the beat.

Gate:
- The license and attribution of EVERY track were checked per item; no non-commercial item is used in a commercial demo.
- Attribution text is collected for the video description or end card.
- Music does not mask narration (levels checked in the preview).

### 6. Export

Render with Remotion, then finish with FFmpeg (encode settings, loudness, muxing subtitles if needed).

Gate:
- All license gates passed before the first render.
- Output file plays end to end, duration is under 3:00, resolution and fps match the brief.
- [checklist-kualitas.md](checklist-kualitas.md) is complete.

## Rules

- Never call a library, tool or API a "skill". Only LottieFiles/motion-design-skill and remotion-dev/skills are skills; the rest are libraries, tools or APIs.
- Do not add tools beyond the core stack. Conditional branches are listed in [daftar-buangan.md](reference/daftar-buangan.md) and apply only under the stated condition.
- Do not state a claim without a source and check date. Facts in the references are as of 19 Nov 2026.
