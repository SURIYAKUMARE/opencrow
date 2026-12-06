import assert from 'node:assert/strict';
import { test } from 'node:test';
import problems from '../src/data/amazon-lesson-one.json' with { type: 'json' };
import hiddenTests from './amazon-lesson-one-tests.json' with { type: 'json' };
import { preparePracticeRun, runPracticeCompiler } from './practice-compiler.mjs';

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const field = (input, key) => input[key];

test('all 15 Amazon practice solutions pass two samples and four server-only tests', async () => {
  assert.equal(problems.length, 15);
  assert.equal(new Set(problems.map(({ id }) => id)).size, 15);
  assert.deepEqual(new Set(problems.map(({ topic }) => topic)),
    new Set(['Arrays', 'Strings', 'Hash maps', 'Two pointers', 'Stacks', 'Trees']));
  assert.deepEqual(problems.map(({ difficulty }) => difficulty), [
    ...Array(9).fill('Easy'), ...Array(6).fill('Medium'),
  ]);
  for (const { id, solution, tests, constraints, parameters } of problems) {
    assert.equal(tests.length, 2);
    assert.equal(hiddenTests[id].length, 4);
    assert.ok(constraints.length && solution.time && solution.space && solution.explanation);
    for (const { args } of [...tests, ...hiddenTests[id]]) assert.equal(args.length, parameters.split(',').length);
    assert.ok(tests.every(({ explanation }) => explanation));
    const input = { id, language: 'javascript', source: solution.code };
    const sample = preparePracticeRun({ ...input, intent: 'sample' }, { fail, field });
    assert.equal(sample.exercise.tests.length, 2);
    const submission = preparePracticeRun({ ...input, intent: 'full' }, { fail, field });
    const { checks } = await runPracticeCompiler(submission);
    assert.equal(checks?.length, 6, id);
    assert.ok(checks.every(({ passed }) => passed), id);
    assert.deepEqual(checks.slice(2).map(({ label }) => label), ['Test 3', 'Test 4', 'Test 5', 'Test 6']);
  }
});

test('failures in private cases reveal only a test number and outcome', async () => {
  const input = { id: problems[0].id, language: 'javascript', source: 'function solve() { throw Error("test"); }', intent: 'full' };
  const { checks } = await runPracticeCompiler(preparePracticeRun(input, { fail, field }));
  assert.equal(checks.length, 6);
  assert.ok(checks.slice(2).every((check) => !check.passed && !Object.hasOwn(check, 'detail')));
});
