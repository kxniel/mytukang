# Prerequisites / Prasyarat

Stated up front: this skill does not install or run anything by itself, and it is NOT claimed to "just work in the agent". Confirm each item in the environment before step 1 passes.

| Need | Required for | When |
|------|--------------|------|
| Node.js + headless Chrome | Remotion rendering | Always |
| Python | WhisperX, librosa | Subtitles; librosa only for beat alignment |
| FFmpeg installed and on PATH | Export and finishing | Always |
| CUDA/GPU + Hugging Face token | WhisperX diarization | Only if diarization is used |

Notes:
- WhisperX works best with a GPU/CUDA. On CPU it is slower; tell the user the expected cost.
- Check with `node -v`, `python --version`, `ffmpeg -version`. Report what is missing instead of guessing.
- Network access is needed for `npx skills add`, package installs, model downloads and Openverse.
- Source: https://github.com/m-bain/whisperX (verified 19 Nov 2026: README CUDA toolkit step, `--hf_token` for diarization, CPU supported). Node.js, headless Chrome and FFmpeg requirements come from the project brief and were not re-verified (remotion.dev fetch blocked with HTTP 403 on 19 Nov 2026).
