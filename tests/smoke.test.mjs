import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('設計書が存在し無料条件を含む', () => {
  const design = readFileSync(new URL('../docs/design.md', import.meta.url), 'utf8');
  assert.match(design, /完全無料|無料枠/);
  assert.match(design, /承認/);
});
