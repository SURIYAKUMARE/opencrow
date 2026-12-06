import { setTimeout as delay } from 'node:timers/promises';
import codingCatalog from '../src/data/coding-exercises.json' with { type: 'json' };
import amazonLesson from '../src/data/amazon-lesson-one.json' with { type: 'json' };
import amazonHiddenTests from './amazon-lesson-one-tests.json' with { type: 'json' };
import companyCoding from '../src/data/company-coding-practice.json' with { type: 'json' };
import companyHiddenTests from './company-coding-tests.json' with { type: 'json' };
import { gradeJavaScript } from '../src/data/javascript-practice.mjs';

const languages = new Map([['c', 50], ['cpp', 54], ['python', 71], ['java', 62]]);
const resultFields = 'token,status,stdout,stderr,compile_output';
const companyExercises = [...amazonLesson, ...Object.values(companyCoding).flat()];
const privateCompanyTests = { ...amazonHiddenTests, ...companyHiddenTests };
const rapidHost = 'judge0-ce.p.rapidapi.com';
const jdoodleUrl = 'https://api.jdoodle.com/v1/execute';
const oneCompilerUrl = 'https://api.onecompiler.com/v1/run';
const oneCompilerFiles = new Map([['c', 'main.c'], ['cpp', 'main.cpp'], ['python', 'main.py'], ['java', 'Main.java']]);
const jdoodleLanguages = new Map([
  ['c', { language: 'c', versionIndex: '7' }],
  ['cpp', { language: 'cpp17', versionIndex: '3' }],
  ['python', { language: 'python3', versionIndex: '6' }],
  ['java', { language: 'java', versionIndex: '5' }],
]);

function compilerConnections() {
  const connections = [];
  const oneCompilerKey = process.env.OPENCROW_ONECOMPILER_API_KEY?.trim();
  if (oneCompilerKey) connections.push({ oneCompilerKey });

  const clientId = process.env.OPENCROW_JDOODLE_CLIENT_ID?.trim();
  const clientSecret = process.env.OPENCROW_JDOODLE_CLIENT_SECRET?.trim();
  if (clientId && clientSecret) connections.push({ jdoodleCredentials: { clientId, clientSecret } });

  const rapidKey = process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY?.trim();
  if (rapidKey) {
    connections.push({ endpoint: 'https://' + rapidHost, authHeaders: { 'X-RapidAPI-Host': rapidHost, 'X-RapidAPI-Key': rapidKey } });
    return connections;
  }
  try {
    const url = new URL(process.env.OPENCROW_JUDGE0_URL);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash) {
      const token = process.env.OPENCROW_JUDGE0_TOKEN?.trim();
      connections.push({ endpoint: url.href.replace(/\/$/, ''), authHeaders: token ? { 'X-Auth-Token': token } : {} });
    }
  } catch { /* Compiler has not been configured. */ }
  return connections;
}

export function practiceCompilerConfigured() {
  return compilerConnections().length > 0;
}

export function preparePracticeRun(input, { fail, field }) {
  const companyExercise = companyExercises.find((item) => item.id === input.id);
  const exercise = companyExercise ?? codingCatalog.exercises.find((item) => item.id === input.id);
  const localJavaScript = Boolean(companyExercise) && input.language === 'javascript';
  const languageId = languages.get(input.language);
  if (!exercise || (!languageId && !localJavaScript)) fail(400, 'Choose a supported language and exercise.');
  if (input.intent !== undefined && input.intent !== 'sample' && input.intent !== 'full') {
    fail(400, 'Choose sample tests or the full test suite.');
  }
  const source = field(input, 'source', 10000);
  const [connection, ...fallbacks] = localJavaScript ? [{}] : compilerConnections();
  if (!connection) fail(503, 'The compiler service is not configured.');
  const intent = input.intent ?? 'full';
  const tests = companyExercise && intent === 'full' ? [...exercise.tests, ...privateCompanyTests[exercise.id]] : exercise.tests;
  return { ...connection, fallbacks, exercise: { ...exercise, tests }, languageId, source, language: input.language, intent, localJavaScript, privateTests: Boolean(companyExercise) };
}

function encode(value) {
  return Buffer.from(value, 'utf8').toString('base64');
}

function decode(value) {
  return typeof value === 'string' ? Buffer.from(value, 'base64').toString('utf8') : '';
}

export async function runPracticeCompiler({ endpoint, authHeaders, jdoodleCredentials, oneCompilerKey, fallbacks = [], ...job }, fetchImpl = fetch) {
  let limit;
  const signal = AbortSignal.timeout(18000);
  for (const connection of [{ endpoint, authHeaders, jdoodleCredentials, oneCompilerKey }, ...fallbacks]) {
    const { quotaExceeded, configurationError, ...result } = await executePracticeCompiler({ ...job, ...connection }, fetchImpl, signal);
    if (result.checks || (!limit && !quotaExceeded)) return result;
    if (configurationError) {
      return { ...limit, error: 'The primary compiler reached its usage limit, and the backup compiler could not authenticate.' };
    }
    if (!quotaExceeded) {
      return { ...limit, error: 'The primary compiler reached its usage limit, and the backup compiler could not run the request.' };
    }
    limit = limit
      ? { ...limit, error: 'The primary and backup compilers have both reached their usage limits.' }
      : result;
  }
  return limit;
}

async function executePracticeCompiler({
  endpoint, authHeaders, exercise, languageId, language, source, jdoodleCredentials, oneCompilerKey, intent, localJavaScript, privateTests,
}, fetchImpl, signal) {
  const headers = { 'Content-Type': 'application/json', ...authHeaders };

  async function providerRequest(query, submissions) {
    const response = await fetchImpl(endpoint + '/submissions/batch?' + query, {
      headers, signal, redirect: 'error',
      ...(submissions ? { method: 'POST', body: JSON.stringify({ submissions }) } : {}),
    });
    if (!response.ok) throw new Error('Compiler service returned an error.');
    return response.json();
  }

  const allowedToken = /^[a-zA-Z0-9-]{1,64}$/;
  const tests = intent === 'sample' ? exercise.tests.slice(0, codingCatalog.sampleCount) : exercise.tests;
  const testInputs = tests.map(({ args, expected }) => ({
    stdin: args.map((arg) => Array.isArray(arg) ? arg.join(' ') : String(arg)).join('\n') + '\n',
    expected: String(expected),
  }));
  const testLabel = (index) => 'Test ' + (index + 1) + (index < codingCatalog.sampleCount ? ' → ' + JSON.stringify(testInputs[index].expected) : '');
  const canShowDetails = (index) => !privateTests || index < codingCatalog.sampleCount;

  try {
    if (localJavaScript) {
      const { checks } = await gradeJavaScript(source, tests, codingCatalog.sampleCount);
      return { checks: checks.map((check, index) => canShowDetails(index) ? check : { label: check.label, passed: check.passed }) };
    }
    if (oneCompilerKey) {
      const response = await fetchImpl(oneCompilerUrl, {
        method: 'POST', headers: { ...headers, 'X-API-Key': oneCompilerKey }, signal, redirect: 'error',
        body: JSON.stringify({
          language,
          stdin: testInputs.map(({ stdin }) => stdin),
          files: [{ name: oneCompilerFiles.get(language), content: source }],
        }),
      });
      const payload = await response.json().catch(() => null);
      const results = Array.isArray(payload) ? payload : [payload];
      if (response.status === 429 || results.some((item) => item?.error?.startsWith?.('E002:'))) {
        const retryHeader = response.headers.get('Retry-After')?.trim();
        const retryAfter = /^\d+$/.test(retryHeader ?? '') ? Number(retryHeader)
          : Math.ceil((Date.parse(retryHeader ?? '') - Date.now()) / 1000);
        return Number.isSafeInteger(retryAfter) && retryAfter > 0 && retryAfter <= 3600
          ? { error: 'The compiler has reached its usage limit.', retryAfter, quotaExceeded: true }
          : { error: 'The compiler has reached its usage limit. Try again later.', quotaExceeded: true };
      }
      if (results.some((item) => item?.error?.startsWith?.('E001:'))) {
        return { error: 'The compiler timed out. Try again.' };
      }
      if (!response.ok || !Array.isArray(payload) || results.length !== testInputs.length
        || results.some((item) => item?.status !== 'success' || item.error
          || (item.stdout !== null && typeof item.stdout !== 'string'))) {
        throw new Error('Invalid compiler result.');
      }
      return { checks: results.map(({ stdout, stderr, exception }, index) => {
        const expected = testInputs[index].expected;
        const output = stdout?.trim() ?? '';
        const passed = !exception && output === expected;
        const label = testLabel(index);
        const diagnostic = [exception, stderr, output].find((value) => typeof value === 'string' && value.trim());
        return { label, passed, ...(!passed && canShowDetails(index) ? { detail: diagnostic?.slice(0, 500) || 'No output.' } : {}) };
      }) };
    }

    if (jdoodleCredentials) {
      const runtime = jdoodleLanguages.get(language);
      const results = await Promise.all(testInputs.map(async ({ stdin }) => {
        const response = await fetchImpl(jdoodleUrl, {
          method: 'POST', headers, signal, redirect: 'error',
          body: JSON.stringify({ ...jdoodleCredentials, ...runtime, script: source, stdin }),
        });
        if (response.status === 429) return { quotaExceeded: true };
        if (response.status === 401 || response.status === 403) return { configurationError: true };
        if (!response.ok) throw new Error('Compiler service returned an error.');
        const result = await response.json();
        if (result?.statusCode === 429) return { quotaExceeded: true };
        if (result?.statusCode === 401 || result?.statusCode === 403) return { configurationError: true };
        if (result?.statusCode !== 200 || (typeof result.output !== 'string' && typeof result.error !== 'string')) {
          throw new Error('Invalid compiler result.');
        }
        return result;
      }));
      if (results.some((result) => result.quotaExceeded)) {
        return { error: 'The compiler has used its daily credits. Try again after they reset.', quotaExceeded: true };
      }
      if (results.some((result) => result.configurationError)) {
        return { error: 'The compiler could not authenticate. Contact an OpenCrow administrator.', configurationError: true };
      }
      return { checks: results.map((result, index) => {
        const output = result.output?.trim() ?? '';
        const expected = testInputs[index].expected;
        const passed = !result.error && result.isExecutionSuccess !== false && result.isCompiled !== false && output === expected;
        const label = testLabel(index);
        const detail = (result.error || output).slice(0, 500) || 'No output.';
        return { label, passed, ...(!passed && canShowDetails(index) ? { detail } : {}) };
      }) };
    }

    const submitted = await providerRequest('base64_encoded=true', testInputs.map(({ stdin }) => ({
      language_id: languageId,
      source_code: encode(source),
      stdin: encode(stdin),
      enable_network: false,
      cpu_time_limit: 2,
      wall_time_limit: 4,
      memory_limit: 256000,
      max_file_size: 128,
    })));
    if (!Array.isArray(submitted) || submitted.length !== testInputs.length
      || submitted.some((item) => typeof item?.token !== 'string' || !allowedToken.test(item.token))
      || new Set(submitted.map(({ token }) => token)).size !== testInputs.length) {
      throw new Error('Invalid compiler submission.');
    }
    const tokens = submitted.map(({ token }) => token).join(',');
    const query = new URLSearchParams({ tokens, base64_encoded: 'true', fields: resultFields });
    while (!signal.aborted) {
      const { submissions } = await providerRequest(query);
      const results = submitted.map(({ token }) => submissions?.find((item) => item.token === token));
      if (results.some((result) => !Number.isInteger(result?.status?.id) || result.status.id < 1 || result.status.id === 13)) {
        throw new Error('Invalid compiler result.');
      }
      if (results.every(({ status }) => status.id >= 3)) {
        return { checks: results.map((result, index) => {
          const output = decode(result.stdout).trim();
          const detail = (decode(result.compile_output) || decode(result.stderr) || output).slice(0, 500);
          const passed = result.status.id === 3 && output === testInputs[index].expected;
          const fallback = result.status.id === 5 ? 'Time limit exceeded.' : result.status.id === 3 ? 'No output.' : 'The program could not run.';
          return { label: testLabel(index), passed, ...(!passed && canShowDetails(index) ? { detail: detail || fallback } : {}) };
        }) };
      }
      await delay(600, undefined, { signal });
    }
  } catch {
    // Keep provider diagnostics and configuration out of workspace responses.
  }
  return { error: signal.aborted ? 'The compiler timed out. Try again.' : 'The compiler service is unavailable. Try again later.' };
}
