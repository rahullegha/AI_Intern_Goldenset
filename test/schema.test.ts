import { describe, it, expect } from 'vitest';
import { OutputSchema } from '../src/types.js';

describe('OutputSchema', () => {
  it('accepts a valid shape', () => {
    const sample = {
      meta: { createdAt: new Date().toISOString(), version: "1.0.0", source: "video.mp4" },
      transcription: "hello world",
      objects: [{ label: "person", count: 3, examples: ["frame_0001.png"], timestamps: [0,2,4] }],
      sentiment: { overall: "positive", rationale: "upbeat music and cheerful dialog" },
      qa_pairs: [{ q: "What is shown?", a: "A person speaking." }]
    };
    expect(() => OutputSchema.parse(sample)).not.toThrow();
  });

  it('rejects a broken shape', () => {
    const bad = { foo: "bar" };
    expect(() => OutputSchema.parse(bad as any)).toThrow();
  });
});
