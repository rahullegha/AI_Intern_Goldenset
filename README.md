# Goldenset AI Intern — Home Assignment

**One-click run:** after forking/importing this CodeSandbox (or cloning locally), add your OpenAI key to `.env`, upload a `.mp4`, and click **Run**.

## What it does
Given an `.mp4` video, the app outputs a single JSON file containing:
- `transcription`: Full Whisper transcript
- `objects`: Objects detected from sampled frames (unique list, counts, examples, and approx. timestamps)
- `sentiment`: Overall mood/sentiment (and rationale)
- `qa_pairs`: Q→A extracted from the transcript

## How it works
1. **Transcription** — Uploads the `.mp4` directly to OpenAI `whisper-1` (server-side audio extraction).
2. **Frame Sampling** — Uses `ffmpeg-static` + `fluent-ffmpeg` to extract 1 frame every 2 seconds.
3. **Object Detection** — Sends each frame to `gpt-4o-mini` vision with a *structured* prompt. We merge detections across frames.
4. **Sentiment & QA** — Runs `gpt-4o-mini` on the full transcript for mood + a concise set of Q→A pairs.
5. **Output** — Validated with Zod. Written to `--out` path and printed to stdout.

## Requirements
- Node 18+
- `OPENAI_API_KEY` in `.env`
- The `.mp4` should be < ~20–25MB for CodeSandbox responsiveness (works with longer too; you can adjust sampling rate via `--fps` or `--every` seconds).

## Usage
```bash
pnpm i        # or npm i / yarn
cp .env.example .env && $EDITOR .env   # set OPENAI_API_KEY
pnpm start -- --in ./AI_Intern_Project.mp4 --out ./output.json
```

Options:
```
--in <path>         Input .mp4 file (required)
--out <path>        Output JSON file (default: ./out.json)
--every <seconds>   Extract 1 frame every N seconds (default: 2)
--maxFrames <n>     Safety cap on number of frames to analyze (default: 60)
--model <name>      Vision model (default: gpt-4o-mini)
```

## Tests
- **Unit**: deterministic tests for aggregation, schema validation, and prompt integrity (no network).
- To run: `pnpm test`.
- If you change business logic or types, snapshots/schemas should fail, as requested.

## Project structure
```
src/
  analyzeSentiment.ts
  detectObjects.ts
  extractFrames.ts
  generateQAPairs.ts
  transcribe.ts
  types.ts
  utils.ts
bin/cli.ts
test/
  schema.test.ts
  aggregate.test.ts
  prompts.test.ts
```

## How much AI did I use?
- Whisper for transcription, GPT‑4o‑mini for vision (objects), mood, and Q&A.
- Everything else (frame extraction, aggregation, schema validation, tests) is classic code.

## Where could this be better?
- **Timestamps**: We approximate by sampling cadence. Could parse `ffprobe` or use `showinfo` for exact PTS.
- **Object tracking**: Simple set+count. Could add CLIP-based deduping or bounding-box consensus.
- **Speed/cost**: Batch frames, lower resolution, and early-stop identical frames to cut tokens.
- **Multilingual**: Detect language and translate a second copy on demand.
- **Confidence**: Ask the model for calibrated confidence bins; expose them in JSON.

## JSON Shape (Zod)
See `src/types.ts`. The CLI validates before writing output.
