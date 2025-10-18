import fs from 'fs/promises';

export async function readFileB64(p: string) {
  const buf = await fs.readFile(p);
  return buf.toString('base64');
}

export function dedupeAndAggregate(detections: Array<{
  label: string;
  timestamp?: number;
  example?: string;
}>) {
  const map = new Map<string, { label: string; count: number; examples: Set<string>; timestamps: number[] }>();
  for (const d of detections) {
    const key = d.label.trim().toLowerCase();
    if (!map.has(key)) {
      map.set(key, { label: d.label.trim(), count: 0, examples: new Set(), timestamps: [] });
    }
    const entry = map.get(key)!;
    entry.count += 1;
    if (d.example) entry.examples.add(d.example);
    if (typeof d.timestamp === 'number') entry.timestamps.push(d.timestamp);
  }
  return Array.from(map.values()).map(v => ({
    label: v.label,
    count: v.count,
    examples: Array.from(v.examples),
    timestamps: v.timestamps.sort((a,b)=>a-b)
  }));
}

export function approxTimestamp(idx: number, everySec: number) {
  return Math.round(idx * everySec);
}
