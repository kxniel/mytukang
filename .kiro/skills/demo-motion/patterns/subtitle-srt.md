# Subtitle pattern: WhisperX to SRT/VTT

Source: https://github.com/m-bain/whisperX (verified 19 Nov 2026 against `whisperx/__main__.py` on the default branch). Confirm flags against the installed version with `whisperx --help`.

## Steps

1. Extract or use the narration audio (WAV or MP3).
2. Run WhisperX with alignment so each word has a start and end time. Set `--language` explicitly (for example `en`, `id`, `ja`).
3. Japanese is supported (the source lists `ja` among languages without spaces and has a default alignment model for it). Check that the output has no spaces between words and that line breaks do not split a word or a particle badly.
4. Group words into cues:
   - up to 2 lines, about 42 characters per line (for Japanese, about 20 full-width characters per line);
   - a cue lasts 1 to 6 seconds;
   - break at punctuation or pauses where possible.
5. Write SRT (`HH:MM:SS,mmm`) and/or VTT (`HH:MM:SS.mmm` with a `WEBVTT` header).
6. Correct the text against the script. Fix names and product terms.
7. Diarization (speaker labels) is optional, needs a Hugging Face token and a GPU/CUDA is recommended. Skip it for a single narrator.

## Example command (illustrative)

The flags `--model`, `--language` and `--output_format` (choices include `srt` and `vtt`) exist in `whisperx/__main__.py`. The model name and file name below are placeholders, not a tested command. Choose the model for the machine (the README examples use `large-v2`) and run `whisperx --help` first.

```
whisperx <narration.wav> --model <model-name> --language <code> --output_format srt
```

## Use in the video

Render subtitles in Remotion (from the word timestamps) for a burned-in look, or deliver the SRT/VTT file next to the MP4. Verify sync in the preview.
