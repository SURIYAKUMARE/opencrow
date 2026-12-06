/// <reference types="vite/client" />

import { CODING_EXERCISES, CODING_SAMPLE_COUNT, COMPANY_SQL_EXERCISES, SQL_EXERCISES, SQL_SCHEMA } from './data/practice';
import { COMPANY_CODING_EXERCISES } from './data/company-prep';
import { gradeJavaScript } from './data/javascript-practice.mjs';
import type { PracticeRunIntent } from './data/practice';

interface PracticeRequest {
  mode: 'code' | 'sql';
  id: string;
  source: string;
  intent: PracticeRunIntent;
}

async function runCoding({ id, source, intent }: PracticeRequest) {
  const companyExercise = COMPANY_CODING_EXERCISES.find((item) => item.id === id);
  if (companyExercise && intent !== 'sample') throw new Error('Submit this company problem through the OpenCrow server.');
  const exercise = companyExercise ?? CODING_EXERCISES.find((item) => item.id === id);
  if (!exercise) throw new Error('Exercise unavailable.');
  const tests = intent === 'sample' ? exercise.tests.slice(0, CODING_SAMPLE_COUNT) : exercise.tests;
  return gradeJavaScript(source, tests, CODING_SAMPLE_COUNT);
}

async function runSql({ id, source }: PracticeRequest) {
  const exercise = [...SQL_EXERCISES, ...COMPANY_SQL_EXERCISES].find((item) => item.id === id);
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
