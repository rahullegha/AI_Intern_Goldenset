import { describe, it, expect } from 'vitest';
import { dedupeAndAggregate, approxTimestamp } from '../src/utils.js';

describe('Aggregation', () => {
  it('dedupes and counts labels', () => {
    const rows = [
      { label: 'Person', example: 'a.png', timestamp: 0 },
      { label: 'person', example: 'b.png', timestamp: 2 },
      { label: 'Laptop', example: 'c.png', timestamp: 2 }
    ];
    const out = dedupeAndAggregate(rows);
    expect(out.find(o => o.label === 'Person')?.count).toBe(2);
    expect(out.find(o => o.label === 'Laptop')?.count).toBe(1);
  });

  it('approxTimestamp matches spacing', () => {
    expect(approxTimestamp(3, 2)).toBe(6);
    expect(approxTimestamp(0, 2)).toBe(0);
  });
});
