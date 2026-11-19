# Core stack (7 components)

Verified notes as of 19 Nov 2026. Only these 7 components are core. Recheck the linked source before relying on a note, as licenses and rate limits change.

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
- Source: https://github.com/LottieFiles/motion-design-skill (checked 19 Nov 2026)

## 2. remotion-dev/skills

- Install: `npx skills add remotion-dev/skills`
- Note: 13 official Remotion skills. The repo has no license file; ask before redistributing its content.
- Source: https://github.com/remotion-dev/skills (checked 19 Nov 2026)

## 3. Remotion

- Role: React video engine.
- Note: SPECIAL LICENSE. Free for individuals and teams of up to 3 people; a company license is required above that. See [license gates](gerbang-lisensi.md).
- Source: https://www.remotion.dev/docs/license (checked 19 Nov 2026)

## 4. Motion or GSAP

- Motion (motiondivision/motion, MIT): a library, not a skill.
- GSAP: fully free since v3.13 (29 Apr 2025), including formerly paid plugins. Exception: it must not be embedded into a competing no-code animation builder for Webflow.
- Sources: https://github.com/motiondivision/motion and https://gsap.com/standard-license (checked 19 Nov 2026)

## 5. WhisperX

- Role: per-word subtitle timestamps.
- Note: diarization needs a Hugging Face token. GPU/CUDA recommended.
- Source: https://github.com/m-bain/whisperX (checked 19 Nov 2026)

## 6. Openverse API

- Role: music and SFX search.
- Note: usable without an API key. The anonymous rate limit is not officially published; check `GET /v1/rate_limit/`. License and attribution MUST be checked per item; some items are non-commercial.
- Source: https://api.openverse.org/ (checked 19 Nov 2026)

## 7. FFmpeg

- Role: export and finishing.
- Optional: librosa, only for beat synchronization.
- Sources: https://ffmpeg.org and https://librosa.org (checked 19 Nov 2026)
