import { z } from "zod";

export const ObjectDetectionSchema = z.object({
  label: z.string(),
  examples: z.array(z.string()).default([]),
  count: z.number().int().nonnegative(),
  timestamps: z.array(z.number()).default([]) // seconds into the video (approx)
});

export const OutputSchema = z.object({
  meta: z.object({
    createdAt: z.string(),
    version: z.string(),
    source: z.string()
  }),
  transcription: z.string(),
  objects: z.array(ObjectDetectionSchema),
  sentiment: z.object({
    overall: z.enum(["very_negative","negative","neutral","positive","very_positive"]),
    rationale: z.string()
  }),
  qa_pairs: z.array(z.object({
    q: z.string(),
    a: z.string()
  }))
});

export type ObjectDetection = z.infer<typeof ObjectDetectionSchema>;
export type Output = z.infer<typeof OutputSchema>;
