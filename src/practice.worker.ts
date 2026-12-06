/// <reference types="vite/client" />

import { CODING_EXERCISES, CODING_SAMPLE_COUNT, SQL_EXERCISES, SQL_SCHEMA } from './data/practice';
import type { PracticeRunIntent } from './data/practice';

interface PracticeRequest {
  mode: 'code' | 'sql';
  id: string;
  source: string;
  intent: PracticeRunIntent;
}

async function runCoding({ id, source, intent }: PracticeRequest) {
  const exercise = CODING_EXERCISES.find((item) => item.id === id);
  if (!exercise) throw new Error('Exercise unavailable.');
  const { getQuickJS } = await import('quickjs-emscripten');
  const engine = await getQuickJS();
  const tests = intent === 'sample' ? exercise.tests.slice(0, CODING_SAMPLE_COUNT) : exercise.tests;
  const checks = tests.map(({ args, expected }, index) => {
    const label = index < CODING_SAMPLE_COUNT
      ? 'solve(' + args.map((arg) => JSON.stringify(arg)).join(', ') + ') → ' + JSON.stringify(expected)
      : 'Test ' + (index + 1);
    const runtime = engine.newRuntime();
    runtime.setMemoryLimit(16 * 1024 * 1024);
    runtime.setMaxStackSize(256 * 1024);
    const deadline = Date.now() + 400;
    runtime.setInterruptHandler(() => Date.now() > deadline);
    const context = runtime.newContext();
    try {
      const program = context.evalCode(source);
      if (program.error) {
        program.error.dispose();
        return { label, passed: false, detail: 'The code could not start. Check its syntax and loops.' };
      }
      program.value.dispose();
      const result = context.evalCode('solve(...' + JSON.stringify(args) + ') === ' + JSON.stringify(expected) + ' ? 1 : 0');
      if (result.error) {
        result.error.dispose();
        return { label, passed: false, detail: 'The solve function failed or took too long.' };
      }
      try {
        return { label, passed: context.getNumber(result.value) === 1 };
      } finally {
        result.value.dispose();
      }
    } finally {
      context.dispose();
      runtime.dispose();
    }
  });
  return { checks };
}

async function runSql({ id, source }: PracticeRequest) {
  const exercise = SQL_EXERCISES.find((item) => item.id === id);
  if (!exercise) throw new Error('Exercise unavailable.');
  const [{ default: initSqlJs }, { default: wasmUrl }] = await Promise.all([
    import('sql.js'), import('sql.js/dist/sql-wasm.wasm?url'),
  ]);
  const sql = await initSqlJs({ locateFile: () => wasmUrl });
  const database = new sql.Database();
  try {
    database.run(SQL_SCHEMA);
    const [expected] = database.exec(exercise.answer);
    database.run('PRAGMA query_only = ON');
    if (!/^\s*(SELECT|WITH)\b/i.test(source)) throw new Error('Start with a SELECT or WITH query.');
    const statement = database.prepare(source);
    try {
      const columns = statement.getColumnNames();
      const rows = [];
      while (rows.length <= 25 && statement.step()) {
        rows.push(statement.get().slice(0, 12));
      }
      const passed = columns.length === expected.columns.length && JSON.stringify(rows) === JSON.stringify(expected.values);
      return {
        checks: [{ label: 'Columns, values, and row order', passed }],
        columns: columns.slice(0, 12).map((name) => name.slice(0, 80)),
        rows: rows.slice(0, 25).map((row) => row.map((value) => value === null ? 'NULL'
          : value instanceof Uint8Array ? '[binary data]' : String(value).slice(0, 120))),
      };
    } finally {
      statement.free();
    }
  } finally {
    database.close();
  }
}

self.onmessage = async ({ data }: MessageEvent<PracticeRequest>) => {
  try {
    if (data.source.length > 10000) throw new Error('Keep your answer under 10,000 characters.');
    self.postMessage(await (data.mode === 'sql' ? runSql(data) : runCoding(data)));
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message.slice(0, 250) : 'Could not run the answer.' });
  }
};
