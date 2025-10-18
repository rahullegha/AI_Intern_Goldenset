import 'dotenv/config';
import OpenAI from 'openai';
import path from 'path';
import fs from 'fs/promises';
import { OutputSchema } from './types.js';
import { transcribe } from './transcribe.js';
import { extractFrames } from './extractFrames.js';
import { detectObjects } from './detectObjects.js';
import { analyzeSentiment } from './analyzeSentiment.js';
import { generateQAPairs } from './generateQAPairs.js';

export async function runPipeline({
  inputPath,
  outPath,
  every = 2,
  maxFrames = 60,
  visionModel = 'gpt-4o-mini'
}: {
  inputPath: string;
  outPath: string;
  every?: number;
  maxFrames?: number;
  visionModel?: string;
}) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  if (!openai.apiKey) throw new Error("OPENAI_API_KEY missing");

  const absIn = path.resolve(inputPath);
  const absOut = path.resolve(outPath);
  const work = path.join(path.dirname(absOut), '.work');
  await fs.mkdir(work, { recursive: true });

  // 1) Transcription
  const transcription = await transcribe(openai, absIn);

  // 2) Frames
  const framesDir = path.join(work, 'frames');
  const framePaths = await extractFrames(absIn, framesDir, every, maxFrames);

  // 3) Objects
  const objects = await detectObjects(openai, framePaths, every, visionModel);

  // 4) Sentiment
  const sentiment = await analyzeSentiment(openai, transcription);

  // 5) QA Pairs
  const qa_pairs = await generateQAPairs(openai, transcription);

  const output = {
    meta: {
      createdAt: new Date().toISOString(),
      version: "1.0.0",
      source: path.basename(absIn)
    },
    transcription,
    objects,
    sentiment,
    qa_pairs
  };

  const parsed = OutputSchema.safeParse(output);
  if (!parsed.success) {
    throw new Error("Output validation failed: " + JSON.stringify(parsed.error.format(), null, 2));
  }

  await fs.writeFile(absOut, JSON.stringify(parsed.data, null, 2), 'utf8');
  console.log(JSON.stringify(parsed.data, null, 2));
}
