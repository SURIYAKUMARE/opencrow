import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const directory = mkdtempSync(join(tmpdir(), 'opencrow-learning-path-'));
process.env.OPENCROW_DATA_DIR = directory;
process.env.VERCEL = '0';
process.env.OPENCROW_USER_USERNAME = 'learner@example.test';
process.env.OPENCROW_USER_PASSWORD = 'temporary-learning-test';
process.env.OPENCROW_ADMIN_USERNAME = 'admin@example.test';
process.env.OPENCROW_ADMIN_PASSWORD = 'temporary-admin-test';
const { handlePortalRequest } = await import('./portal-core.mjs');
after(() => rmSync(directory, { recursive: true, force: true }));

function request(action, body, cookie) {
  const headers = { 'content-type': 'application/json', 'x-opencrow-request': '1', cookie };
  return handlePortalRequest({
    method: body === undefined ? 'GET' : 'POST',
    action,
    getHeader: (name) => headers[name],
    readBodyText: async () => JSON.stringify(body),
    remoteAddress: '127.0.0.1',
    isHttps: false,
  });
}

async function signIn(username, password) {
  const response = await request('sign-in', { username, password });
  assert.equal(response.status, 200);
  return response.headers['Set-Cookie'].split(';')[0];
}

test('learning paths validate updates and persist in account order across sessions', async () => {
  const member = await signIn('learner@example.test', 'temporary-learning-test');
  const admin = await signIn('admin@example.test', 'temporary-admin-test');
  const rag = 'rag-vector-search';
  const python = 'python-ai';
  const sql = 'sql-vector-dbs';
  const write = (body, cookie = member) => request('learning-path', body, cookie);
  const path = async (cookie) => (await request('workspace', undefined, cookie)).body.technologyPath;

  assert.equal((await request('learning-path', { operation: 'save', slug: rag })).status, 401);
  assert.equal((await write({ operation: 'save', slug: 'unknown' })).status, 400);
  assert.equal((await write({ operation: 'complete', slug: rag, completed: true })).status, 409);
  for (const slug of [rag, python, sql, rag]) assert.equal((await write({ operation: 'save', slug })).status, 200);
  assert.equal((await write({ operation: 'complete', slug: rag, completed: 'true' })).status, 400);
  assert.equal((await write({ operation: 'complete', slug: rag, completed: true })).status, 200);
  assert.equal((await write({ operation: 'move', slug: python, relativeTo: 'computer-vision', placement: 'before' })).status, 409);
  const move = { operation: 'move', slug: sql, relativeTo: rag, placement: 'before' };
  assert.equal((await write(move)).status, 200);
  assert.equal((await write(move)).status, 200);
  const newSession = await signIn('learner@example.test', 'temporary-learning-test');
  assert.deepEqual(await path(newSession), [
    { slug: sql, completed: false }, { slug: rag, completed: true }, { slug: python, completed: false },
  ]);
  assert.deepEqual(await path(admin), []);
  assert.deepEqual(await path(), []);
  assert.equal((await write({ operation: 'remove', slug: rag })).status, 200);
  assert.equal((await write({ operation: 'remove', slug: rag })).status, 200);
  assert.deepEqual(await path(newSession), [{ slug: sql, completed: false }, { slug: python, completed: false }]);
});
