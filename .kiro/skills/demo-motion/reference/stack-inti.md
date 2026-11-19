# Core stack (7 components)

Only these 7 components are core. Each source line says whether the note was verified on 19 Nov 2026 (checked via the GitHub API and repository contents) or comes from the project brief and was not re-verified (non-GitHub sites returned HTTP 403 to the fetch tool). Recheck the linked source before relying on a note, as licenses and rate limits change.

| # | Component | Type |
|---|-----------|------|
| 1 | LottieFiles/motion-design-skill | skill |
| 2 | remotion-dev/skills | skill collection |
| 3 | Remotion | library |
| 4 | Motion or GSAP | library |
| 5 | WhisperX | tool |
| 6 | Openverse API | API |
| 7 | FFmpeg | tool |

## 1. LottieFiles/motion-design-skill (MIT)

- Install: `npx skills add LottieFiles/motion-design-skill`
- Note: principles only (timing, easing, choreography, UI-adapted Disney principles). It does not render.
- Source: https://github.com/LottieFiles/motion-design-skill (verified 19 Nov 2026: MIT license, README states the install command and describes timing, easing, choreography and Disney principles adapted for UI; the README also points to a separate Creator MCP for rendered exports)

## 2. remotion-dev/skills

- Install: `npx skills add remotion-dev/skills`
- Note: 13 official Remotion skills. The repo has no license file; ask before redistributing its content.
- Source: https://github.com/remotion-dev/skills (verified 19 Nov 2026: `skills/` holds 13 skill folders, e.g. remotion-best-practices, remotion-captions, remotion-license; the repo reports no license and has no LICENSE file at the root)

## 3. Remotion

- Role: React video engine.
- Note: SPECIAL LICENSE. Free for individuals and teams of up to 3 people; a company license is required above that. See [license gates](gerbang-lisensi.md).
- Source: https://www.remotion.dev/docs/license (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)

## 4. Motion or GSAP

- Motion (motiondivision/motion, MIT): a library, not a skill.
- GSAP: 100% free, including all former Club plugins, since v3.13 (29 Apr 2025). Commercial use is included. Exception: it must not be embedded into a competing no-code animation builder for Webflow.
- Motion source: https://github.com/motiondivision/motion (verified 19 Nov 2026: MIT license, described as an animation library for React and JavaScript).
- GSAP source: https://gsap.com/standard-license (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)

## 5. WhisperX

- Role: per-word subtitle timestamps.
- Note: diarization needs a Hugging Face token. GPU/CUDA recommended.
- Source: https://github.com/m-bain/whisperX (verified 19 Nov 2026 in README and `whisperx/__main__.py`: word-level timestamps, `--hf_token` for diarization, CUDA toolkit step for GPU, CPU supported; `ja` has an alignment model)

## 6. Openverse API

- Role: music and SFX search.
- Note: usable without an API key. The anonymous rate limit is not officially published; check `GET /v1/rate_limit/`. License and attribution MUST be checked per item; some items are non-commercial.
- Source: https://api.openverse.org/ (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)

## 7. FFmpeg

- Role: export and finishing.
- Optional: librosa, only for beat synchronization.
- Sources: https://ffmpeg.org and https://librosa.org (from the project brief; NOT re-verified: page fetch blocked with HTTP 403 on 19 Nov 2026, recheck before relying on it)
