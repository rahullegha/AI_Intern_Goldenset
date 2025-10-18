import OpenAI from 'openai';
import path from 'path';
import fs from 'fs/promises';
import { dedupeAndAggregate } from './utils.js';

async function imageToDataUri(pngPath: string) {
  const buf = await fs.readFile(pngPath);
  const b64 = buf.toString('base64');
  return `data:image/png;base64,${b64}`;
}

export async function detectObjects(
  openai: OpenAI,
  framePaths: string[],
  everySeconds: number,
  model = 'gpt-4o-mini'
) {
  const detections: Array<{label: string; timestamp: number; example?: string;}> = [];

  for (let i = 0; i < framePaths.length; i++) {
    const fp = framePaths[i];
    const dataUri = await imageToDataUri(fp);

    const prompt = [
      {
        type: "text",
        text: "List distinct **physical objects** visible. Prefer concrete nouns (e.g., 'laptop', 'person'). " +
              "Return JSON only as {objects:[{label, example}]}. Limit to ~15 labels. If unsure, omit."
      },
      { type: "image_url", image_url: { url: dataUri } as any }
    ] as any;

    // Chat Completions used here for robust image support
    const resp = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0
    });

    const txt = resp.choices[0]?.message?.content ?? '{}';
    let json: any = {};
    try { json = JSON.parse(txt); } catch {}
    const objects = Array.isArray(json.objects) ? json.objects : [];

    const ts = Math.round(i * everySeconds);
    for (const o of objects) {
      if (!o?.label || typeof o.label !== 'string') continue;
      const example = typeof o.example === 'string' ? o.example : path.basename(fp);
      detections.push({ label: o.label, example, timestamp: ts });
    }
  }

  return dedupeAndAggregate(detections);
}
