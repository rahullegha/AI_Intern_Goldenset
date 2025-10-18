import { describe, it, expect } from 'vitest';

// Snapshot-like integrity: if a core phrase changes, this test fails.
// This helps ensure that edits to prompts are intentional.
import * as fs from 'fs';

describe('Prompt integrity', () => {
  it('detectObjects prompt contains required phrasing', async () => {
    const file = await fs.promises.readFile('./src/detectObjects.ts', 'utf8');
    expect(file).toContain('List distinct **physical objects** visible.');
    expect(file).toContain('Return JSON only as {objects:[{label, example}]}');

    // If someone changes these, we want a failing test.
  });
});
