import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { preparePracticeRun, runPracticeCompiler } from './practice-compiler.mjs';
import catalog from '../src/data/coding-exercises.json' with { type: 'json' };

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const field = (input, key, max) => {
  assert.equal(key, 'source');
  assert.equal(max, 10000);
  return input[key];
};
const base64 = (value) => Buffer.from(value).toString('base64');

test('authenticated practice jobs can exceed the former minute quota', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'opencrow-compiler-test-'));
  const environment = {
    OPENCROW_DATA_DIR: directory,
    OPENCROW_JUDGE0_URL: 'https://compiler.example.test',
    VERCEL: '0',
  };
  const originals = Object.fromEntries(Object.keys(environment).map((key) => [key, process.env[key]]));
  Object.assign(process.env, environment);
  t.after(() => {
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    rmSync(directory, { recursive: true, force: true });
  });

  const { handlePortalRequest } = await import('./portal-core.mjs');
  const { readStore, saveStore } = await import('./store.mjs');
  const token = 'a'.repeat(64);
  const sessionKey = createHash('sha256').update(token).digest('hex');
  const expires = Date.now() + 60000;
  const formerQuota = { count: 5, expires };
  saveStore({
    ...readStore(),
    accounts: [{ id: 'learner', hash: 'fixture-hash' }],
    sessions: { [sessionKey]: { accountId: 'learner', credentialHash: 'fixture-hash', expires } },
    preferences: { learner: { compilerQuota: formerQuota } },
  });

  const requests = [];
  const exercise = catalog.exercises.find(({ id }) => id === 'count-passes');
  t.mock.method(globalThis, 'fetch', async (_url, { method, body }) => {
    if (method === 'POST') {
      const { submissions } = JSON.parse(body);
      requests.push(submissions[0].language_id);
      return Response.json(submissions.map((_, index) => ({ token: `case-${index}` })));
    }
    return Response.json({ submissions: exercise.tests.slice(0, catalog.sampleCount).map(({ expected }, index) => ({
      token: `case-${index}`, status: { id: 3 }, stdout: base64(String(expected)),
    })) });
  });

  const run = (language, signedIn = true) => handlePortalRequest({
    method: 'POST',
    action: 'practice-run',
    getHeader: (name) => ({
      'content-type': 'application/json',
      'x-opencrow-request': '1',
      cookie: signedIn ? `opencrow_session=${token}` : undefined,
    })[name.toLowerCase()],
    readBodyText: async () => JSON.stringify({ id: 'count-passes', language, source: 'example source', intent: 'sample' }),
    remoteAddress: '127.0.0.1',
  });
  assert.equal((await run('c', false)).status, 401);
  for (const language of ['c', 'cpp', 'python', 'java', 'c', 'cpp']) {
    const result = await run(language);
    assert.equal(result.status, 200);
    assert.equal(result.body.checks[0].passed, true);
  }
  assert.deepEqual(requests, [50, 54, 71, 62, 50, 54]);
  assert.deepEqual(readStore().preferences.learner.compilerQuota, formerQuota);
});

test('all remote languages use the exercise-owned inputs and sandbox limits', async (t) => {
  const originalUrl = process.env.OPENCROW_JUDGE0_URL;
  const originalToken = process.env.OPENCROW_JUDGE0_TOKEN;
  const originalRapidKey = process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY;
  const originalOneCompilerKey = process.env.OPENCROW_ONECOMPILER_API_KEY;
  t.after(() => {
    if (originalUrl === undefined) delete process.env.OPENCROW_JUDGE0_URL;
    else process.env.OPENCROW_JUDGE0_URL = originalUrl;
    if (originalToken === undefined) delete process.env.OPENCROW_JUDGE0_TOKEN;
    else process.env.OPENCROW_JUDGE0_TOKEN = originalToken;
    if (originalRapidKey === undefined) delete process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY;
    else process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY = originalRapidKey;
    if (originalOneCompilerKey === undefined) delete process.env.OPENCROW_ONECOMPILER_API_KEY;
    else process.env.OPENCROW_ONECOMPILER_API_KEY = originalOneCompilerKey;
  });
  process.env.OPENCROW_JUDGE0_URL = 'https://compiler.example.test/judge/';
  process.env.OPENCROW_JUDGE0_TOKEN = 'fixture-only';
  delete process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY;
  delete process.env.OPENCROW_ONECOMPILER_API_KEY;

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
  const privateRun = preparePracticeRun({ id: 'count-passes', language: 'python', source: 'test' }, { fail, field });
  assert.equal(privateRun.endpoint, 'https://compiler.example.test');
  assert.deepEqual(privateRun.fallbacks, []);
  delete process.env.OPENCROW_JUDGE0_URL;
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

test('JDoodle maps all four languages and handles case results and daily quota', async (t) => {
  const names = ['OPENCROW_JDOODLE_CLIENT_ID', 'OPENCROW_JDOODLE_CLIENT_SECRET', 'OPENCROW_ONECOMPILER_API_KEY'];
  const original = names.map((name) => process.env[name]);
  t.after(() => names.forEach((name, index) => {
    if (original[index] === undefined) delete process.env[name];
    else process.env[name] = original[index];
  }));
  for (const name of names) process.env[name] = 'fixture-' + name;
  delete process.env.OPENCROW_ONECOMPILER_API_KEY;
  for (const [language, apiLanguage, versionIndex] of [
    ['c', 'c', '7'], ['cpp', 'cpp17', '3'], ['python', 'python3', '6'], ['java', 'java', '5'],
  ]) {
    const job = preparePracticeRun({ id: 'count-passes', language, source: 'fixture source' }, { fail, field });
    assert.ok(job.jdoodleCredentials);
    const outcome = await runPracticeCompiler(job, async (url, options) => {
      assert.equal(url, 'https://api.jdoodle.com/v1/execute');
      assert.equal(options.method, 'POST');
      assert.equal(options.redirect, 'error');
      const request = JSON.parse(options.body);
      assert.equal(request.language, apiLanguage);
      assert.equal(request.versionIndex, versionIndex);
      assert.equal(request.clientSecret, process.env.OPENCROW_JDOODLE_CLIENT_SECRET);
      assert.equal(request.script, 'fixture source');
      if (request.stdin === '62 88 75\n75\n') return Response.json({ statusCode: 200, output: '2\n' });
      if (request.stdin === '\n50\n') return Response.json({ statusCode: 200, output: '0\n' });
      assert.equal(request.stdin, '3 3 2 4\n3\n');
      return Response.json({ statusCode: 200, output: 'Compiler diagnostic' });
    });
    assert.deepEqual(outcome.checks.map(({ passed }) => passed), [true, true, false]);
    assert.equal(outcome.checks[2].detail, 'Compiler diagnostic');
    const quota = await runPracticeCompiler(job, async () => new Response(null, { status: 429 }));
    assert.match(quota.error, /daily credits/);
  }
});

test('OneCompiler is selected when configured and runs each language as a batch', async (t) => {
  const name = 'OPENCROW_ONECOMPILER_API_KEY';
  const original = process.env[name];
  t.after(() => {
    if (original === undefined) delete process.env[name];
    else process.env[name] = original;
  });
  process.env[name] = 'onecompiler-test-key';
  for (const [language, filename] of [['c', 'main.c'], ['cpp', 'main.cpp'], ['python', 'main.py'], ['java', 'Main.java']]) {
    const job = preparePracticeRun({ id: 'count-passes', language, source: 'fixture source' }, { fail, field });
    const result = await runPracticeCompiler(job, async (url, options) => {
      assert.equal(url, 'https://api.onecompiler.com/v1/run');
      assert.equal(options.headers['X-API-Key'], 'onecompiler-test-key');
      assert.equal(options.redirect, 'error');
      assert.deepEqual(JSON.parse(options.body), {
        language,
        stdin: ['62 88 75\n75\n', '\n50\n', '3 3 2 4\n3\n'],
        files: [{ name: filename, content: 'fixture source' }],
      });
      return Response.json([
        { status: 'success', stdout: '2\n', exception: null },
        { status: 'success', stdout: '0', exception: null },
        { status: 'success', stdout: null, stderr: 'Compile error', exception: 'Compilation failed' },
      ]);
    });
    assert.deepEqual(result.checks.map(({ passed }) => passed), [true, true, false]);
    assert.equal(result.checks[2].detail, 'Compilation failed');
    assert.equal(JSON.stringify(result).includes('onecompiler-test-key'), false);
    const quota = await runPracticeCompiler(job, async () => Response.json({ status: 'failed', error: 'E002: API quota exceeded' }));
    assert.match(quota.error, /usage limit/);
    assert.equal(quota.retryAfter, undefined);
    const throttled = await runPracticeCompiler(job, async () => new Response(null, {
      status: 429, headers: { 'Retry-After': '30' },
    }));
    assert.equal(throttled.retryAfter, 30);
  }
});

test('a primary quota response reruns the requested suite on the configured backup', async () => {
  const job = {
    oneCompilerKey: 'primary-fixture',
    fallbacks: [{ jdoodleCredentials: { clientId: 'backup-fixture', clientSecret: 'backup-secret-fixture' } }],
    exercise: { tests: [{ args: [1], expected: 1 }, { args: [2], expected: 2 }, { args: [3], expected: 3 }] },
    language: 'python', intent: 'sample', source: 'fixture program',
  };
  const requests = [];
  const result = await runPracticeCompiler(job, async (url, options) => {
    requests.push(url);
    const input = JSON.parse(options.body);
    if (url === 'https://api.onecompiler.com/v1/run') {
      assert.equal(input.stdin.length, 2);
      return new Response(null, { status: 429 });
    }
    assert.equal(url, 'https://api.jdoodle.com/v1/execute');
    assert.equal(options.headers['X-API-Key'], undefined);
    assert.equal(input.clientId, 'backup-fixture');
    return Response.json({ statusCode: 200, output: input.stdin.trim() });
  });
  assert.equal(requests.length, 3);
  assert.deepEqual(result.checks.map(({ passed }) => passed), [true, true]);
});

test('the coding catalog has distinct IDs and every exercise has additional full tests', () => {
  assert.equal(new Set(catalog.exercises.map(({ id }) => id)).size, catalog.exercises.length);
  for (const exercise of catalog.exercises) {
    assert.ok(exercise.tests.length > catalog.sampleCount, exercise.id);
    for (const { args, expected } of exercise.tests) {
      assert.equal(args.length, exercise.parameters.split(',').length, exercise.id);
      assert.ok(typeof expected === 'string' || Number.isSafeInteger(expected), exercise.id);
    }
  }
});

test('sample runs send only example cases and submissions send the entire suite', async (t) => {
  const key = 'OPENCROW_ONECOMPILER_API_KEY';
  const original = process.env[key];
  process.env[key] = 'fixture-sample-and-full';
  t.after(() => {
    if (original === undefined) delete process.env[key];
    else process.env[key] = original;
  });
  const request = { id: 'count-passes', language: 'python', source: 'fixture' };
  for (const [intent, outputs] of [['sample', ['2', '0']], ['full', ['2', '0', '3']]]) {
    const job = preparePracticeRun({ ...request, intent }, { fail, field });
    const result = await runPracticeCompiler(job, async (url, options) => {
      const { stdin } = JSON.parse(options.body);
      assert.equal(stdin.length, outputs.length);
      return Response.json(outputs.map((stdout) => ({ status: 'success', stdout, exception: null })));
    });
    assert.equal(result.checks.length, outputs.length);
    assert.ok(result.checks.every(({ passed }) => passed));
    if (intent === 'full') assert.equal(result.checks[2].label, 'Test 3');
  }
  assert.throws(() => preparePracticeRun({ ...request, intent: 'invalid' }, { fail, field }), { status: 400 });
});
