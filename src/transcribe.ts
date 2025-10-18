import fs from 'fs';
import OpenAI from 'openai';

export async function transcribe(openai: OpenAI, inputPath: string): Promise<string> {
  const stream = fs.createReadStream(inputPath);
  const resp = await openai.audio.transcriptions.create({
    file: stream as any,
    model: 'whisper-1'
  });
  return resp.text ?? '';
}
