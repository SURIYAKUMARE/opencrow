import { setTimeout as delay } from 'node:timers/promises';
import exercises from '../src/data/coding-exercises.json' with { type: 'json' };

const languages = new Map([['c', 50], ['cpp', 54], ['python', 71], ['java', 62]]);
const resultFields = 'token,status,stdout,stderr,compile_output';
const rapidHost = 'judge0-ce.p.rapidapi.com';
const jdoodleUrl = 'https://api.jdoodle.com/v1/execute';
const jdoodleLanguages = new Map([
  ['c', { language: 'c', versionIndex: '7' }],
  ['cpp', { language: 'cpp17', versionIndex: '3' }],
  ['python', { language: 'python3', versionIndex: '6' }],
  ['java', { language: 'java', versionIndex: '5' }],
]);

function compilerConnection() {
  const clientId = process.env.OPENCROW_JDOODLE_CLIENT_ID?.trim();
  const clientSecret = process.env.OPENCROW_JDOODLE_CLIENT_SECRET?.trim();
  if (clientId && clientSecret) return { jdoodleCredentials: { clientId, clientSecret } };

  const rapidKey = process.env.OPENCROW_JUDGE0_RAPIDAPI_KEY?.trim();
  if (rapidKey) {
    return { endpoint: 'https://' + rapidHost, authHeaders: { 'X-RapidAPI-Host': rapidHost, 'X-RapidAPI-Key': rapidKey } };
  }
  try {
    const url = new URL(process.env.OPENCROW_JUDGE0_URL);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash) {
      const token = process.env.OPENCROW_JUDGE0_TOKEN?.trim();
      return { endpoint: url.href.replace(/\/$/, ''), authHeaders: token ? { 'X-Auth-Token': token } : {} };
    }
  } catch { /* Compiler has not been configured. */ }
  return null;
}

export function practiceCompilerConfigured() {
  return Boolean(compilerConnection());
}

export function preparePracticeRun(input, { fail, field }) {
  const exercise = exercises.find((item) => item.id === input.id);
  const languageId = languages.get(input.language);
  if (!exercise || !languageId) fail(400, 'Choose a supported language and exercise.');
  const source = field(input, 'source', 10000);
  const connection = compilerConnection();
  if (!connection) fail(503, 'The compiler service is not configured.');
  return { ...connection, exercise, languageId, source, language: input.language };
}

function encode(value) {
  return Buffer.from(value, 'utf8').toString('base64');
}

function decode(value) {
  return typeof value === 'string' ? Buffer.from(value, 'base64').toString('utf8') : '';
}

export async function runPracticeCompiler({ endpoint, authHeaders, exercise, languageId, language, source, jdoodleCredentials }, fetchImpl = fetch) {
  const signal = AbortSignal.timeout(18000);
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
  const testInputs = exercise.tests.map(({ args, expected }) => ({
    stdin: args.map((arg) => Array.isArray(arg) ? arg.join(' ') : String(arg)).join('\n') + '\n',
    expected: String(expected),
  }));

  try {
    if (jdoodleCredentials) {
      const runtime = jdoodleLanguages.get(language);
      const results = await Promise.all(testInputs.map(async ({ stdin }) => {
        const response = await fetchImpl(jdoodleUrl, {
          method: 'POST', headers, signal, redirect: 'error',
          body: JSON.stringify({ ...jdoodleCredentials, ...runtime, script: source, stdin }),
        });
        if (response.status === 429) return { quotaExceeded: true };
        if (!response.ok) throw new Error('Compiler service returned an error.');
        const result = await response.json();
        if (result?.statusCode === 429) return { quotaExceeded: true };
        if (result?.statusCode !== 200 || (typeof result.output !== 'string' && typeof result.error !== 'string')) {
          throw new Error('Invalid compiler result.');
        }
        return result;
      }));
      if (results.some((result) => result.quotaExceeded)) return { error: 'The compiler has used its daily credits. Try again after they reset.' };
      return { checks: results.map((result, index) => {
        const output = result.output?.trim() ?? '';
        const expected = testInputs[index].expected;
        const passed = !result.error && result.isExecutionSuccess !== false && result.isCompiled !== false && output === expected;
        const label = `Test ${index + 1} → ${JSON.stringify(expected)}`;
        const detail = (result.error || output).slice(0, 500) || 'No output.';
        return { label, passed, ...(passed ? {} : { detail }) };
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
          return { label: `Test ${index + 1} → ${JSON.stringify(testInputs[index].expected)}`, passed, ...(passed ? {} : { detail: detail || fallback }) };
        }) };
      }
      await delay(600, undefined, { signal });
    }
  } catch {
    // Keep provider diagnostics and configuration out of workspace responses.
  }
  return { error: signal.aborted ? 'The compiler timed out. Try again.' : 'The compiler service is unavailable. Try again later.' };
}
