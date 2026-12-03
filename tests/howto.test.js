import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lib = JSON.parse(readFileSync(new URL('../site/data/exercises.json', import.meta.url)));

test('every exercise has steps and where to feel / not feel it', () => {
  for (const ex of lib.exercises) {
    const h = ex.howTo;
    assert.ok(h, `${ex.id} has howTo`);
    assert.ok(h.steps.length >= 3, `${ex.id} has ≥3 steps`);
    assert.ok(h.feel.length >= 1, `${ex.id} lists what to feel`);
    assert.ok(h.avoid.length >= 1, `${ex.id} lists what not to feel`);
    for (const a of [...h.feel, ...h.avoid]) assert.ok(lib.bodyAreas[a.area], `${ex.id}: unknown area ${a.area}`);
  }
});

test('body areas all have a plain name and a where-description', () => {
  for (const [k, v] of Object.entries(lib.bodyAreas)) {
    assert.ok(v.name && v.where, k);
  }
});
