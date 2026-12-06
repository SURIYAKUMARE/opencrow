import { setTimeout as delay } from 'node:timers/promises';
import exercises from '../src/data/coding-exercises.json' with { type: 'json' };

const languages = new Map([['c', 50], ['cpp', 54], ['python', 71], ['java', 62]]);
const resultFields = 'token,status,stdout,stderr,compile_output';
const rapidHost = 'judge0-ce.p.rapidapi.com';

function compilerConnection() {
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
  return { ...connection, exercise, languageId, source };
}

function encode(value) {
  return Buffer.from(value, 'utf8').toString('base64');
}

function decode(value) {
  return typeof value === 'string' ? Buffer.from(value, 'base64').toString('utf8') : '';
}

export async function runPracticeCompiler({ endpoint, authHeaders, exercise, languageId, source }, fetchImpl = fetch) {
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
