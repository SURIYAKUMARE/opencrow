import assert from 'node:assert/strict';
import { test } from 'node:test';
import coding from '../src/data/company-coding-practice.json' with { type: 'json' };
import { preparePracticeRun, runPracticeCompiler } from './practice-compiler.mjs';

test('Microsoft and TCS coding references pass samples and private tests', async () => {
  const validation = {
    fail: (status, message) => { throw Object.assign(new Error(message), { status }); },
    field: (input, key) => input[key],
  };
  const exercises = Object.values(coding).flat();
  assert.equal(exercises.length, 4);
  assert.equal(new Set(exercises.map(({ id }) => id)).size, exercises.length);
  for (const { id, solution, tests } of exercises) {
    assert.equal(tests.length, 2, id);
    assert.ok(tests.every(({ explanation }) => explanation), id);
    for (const [intent, count] of [['sample', 2], ['full', 6]]) {
      const run = preparePracticeRun({ id, intent, language: 'javascript', source: solution.code }, validation);
      const { checks } = await runPracticeCompiler(run);
      assert.equal(checks.length, count, id);
      assert.ok(checks.every(({ passed }) => passed), id);
      assert.ok(checks.slice(2).every(({ label }, index) => label === 'Test ' + (index + 3)), id);
    }
  }
});
