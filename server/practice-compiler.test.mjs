import assert from 'node:assert/strict';
import { test } from 'node:test';
import { preparePracticeRun, runPracticeCompiler } from './practice-compiler.mjs';

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const field = (input, key, max) => {
  assert.equal(key, 'source');
  assert.equal(max, 10000);
  return input[key];
};
const base64 = (value) => Buffer.from(value).toString('base64');

test('all remote languages use the exercise-owned inputs and sandbox limits', async (t) => {
  const originalUrl = process.env.OPENCROW_JUDGE0_URL;
  const originalToken = process.env.OPENCROW_JUDGE0_TOKEN;
  const originalRapidKey = process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY;
  t.after(() => {
    if (originalUrl === undefined) delete process.env.OPENCROW_JUDGE0_URL;
    else process.env.OPENCROW_JUDGE0_URL = originalUrl;
    if (originalToken === undefined) delete process.env.OPENCROW_JUDGE0_TOKEN;
    else process.env.OPENCROW_JUDGE0_TOKEN = originalToken;
    if (originalRapidKey === undefined) delete process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY;
    else process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY = originalRapidKey;
  });
  process.env.OPENCROW_JUDGE0_URL = 'https://compiler.example.test/judge/';
  process.env.OPENCROW_JUDGE0_TOKEN = 'fixture-only';
  delete process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY;

  for (const [language, expectedId] of [['c', 50], ['cpp', 54], ['python', 71], ['java', 62]]) {
    const run = preparePracticeRun({
      id: 'count-passes', language, source: 'example source', stdin: 'ignored', language_id: 46,
    }, { fail, field });
    const result = await runPracticeCompiler(run, async (url, options) => {
      assert.ok(url.startsWith('https://compiler.example.test/judge/submissions/batch?'));
      assert.equal(options.headers['X-Auth-Token'], 'fixture-only');
      assert.equal(options.redirect, 'error');
      if (options.method === 'POST') {
        const { submissions } = JSON.parse(options.body);
        assert.equal(submissions.length, 3);
        assert.equal(submissions[0].stdin, base64('62 88 75\n75\n'));
        assert.equal(submissions[1].stdin, base64('\n50\n'));
        assert.ok(submissions.every((job) => job.language_id === expectedId && job.enable_network === false
          && job.source_code === base64('example source') && job.wall_time_limit === 4));
        return Response.json([{ token: 'case-one' }, { token: 'case-two' }, { token: 'case-three' }]);
      }
      return Response.json({ submissions: [
        { token: 'case-two', status: { id: 3 }, stdout: base64('99\n') },
        { token: 'case-three', status: { id: 6 }, compile_output: base64('Syntax error') },
        { token: 'case-one', status: { id: 3 }, stdout: base64('2\n') },
      ] });
    });
    assert.deepEqual(result.checks.map(({ passed }) => passed), [true, false, false]);
    assert.equal(result.checks[1].detail, '99');
    assert.equal(result.checks[2].detail, 'Syntax error');
  }
  assert.throws(() => preparePracticeRun({ id: 'count-passes', language: 'bash' }, { fail, field }), { status: 400 });
  delete process.env.OPENCROW_JUDGE0_URL;
  assert.throws(() => preparePracticeRun({ id: 'count-passes', language: 'c', source: 'test' }, { fail, field }), { status: 503 });
  process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY = 'rapid-fixture-only';
  process.env.OPENCROW_JUDGE0_URL = 'https://compiler.example.test';
  const rapid = preparePracticeRun({ id: 'count-passes', language: 'python', source: 'test' }, { fail, field });
  assert.equal(rapid.endpoint, 'https://judge0-ce.p.rapidapi.com');
  assert.deepEqual(rapid.authHeaders, { 'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com', 'X-RapidAPI-Key': 'rapid-fixture-only' });
});

test('compiler provider failures return an actionable error', async () => {
  const result = await runPracticeCompiler({
    endpoint: 'https://compiler.example.test', source: 'test', languageId: 71,
    exercise: { tests: [{ args: [1], expected: 1 }] },
  }, async () => new Response('Private provider details', { status: 502 }));
  assert.match(result.error, /compiler service is unavailable/i);
});
