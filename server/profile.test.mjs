import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const directory = mkdtempSync(join(tmpdir(), 'opencrow-profile-'));
process.env.OPENCROW_DATA_DIR = directory;
process.env.VERCEL = '0';
process.env.OPENCROW_USER_USERNAME = 'member@example.test';
process.env.OPENCROW_USER_PASSWORD = 'profile-test-password';
process.env.OPENCROW_USER_NAME = 'Community member';
process.env.OPENCROW_ADMIN_USERNAME = 'admin@example.test';
process.env.OPENCROW_ADMIN_PASSWORD = 'admin-test-password';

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
  return { user: response.body.user, cookie: response.headers['Set-Cookie'].split(';')[0] };
}

test('profile changes are validated, affect only the signed-in account, and survive sign-in', async () => {
  const details = { name: 'Asha Patel', title: 'AI learner', location: 'Coimbatore', bio: 'Learning by building.' };
  assert.equal((await request('profile', details)).status, 401);
  const member = await signIn('member@example.test', 'profile-test-password');
  const admin = await signIn('admin@example.test', 'admin-test-password');
  assert.equal(member.user.name, 'Community member');

  assert.equal((await request('profile', { ...details, name: '   ' }, member.cookie)).status, 400);
  assert.equal((await request('profile', { ...details, bio: 'x'.repeat(401) }, member.cookie)).status, 400);
  const updated = await request('profile', {
    ...details, name: ' Asha Patel ', id: admin.user.id, role: 'admin', username: 'another@example.test',
  }, member.cookie);
  assert.equal(updated.status, 200);
  assert.deepEqual(updated.body.result, details);
  assert.equal(updated.body.workspace.user.role, 'user');
  assert.equal(updated.body.workspace.user.initials, 'AP');
  assert.equal(updated.body.workspace.authors[admin.user.id].name, admin.user.name);

  const refreshed = await request('workspace', undefined, member.cookie);
  assert.equal(refreshed.body.authors[member.user.id].bio, details.bio);
  const signedOut = await request('workspace');
  assert.deepEqual(signedOut.body.authors, {});
  const session = await signIn('member@example.test', 'profile-test-password');
  assert.equal(session.user.name, details.name);
  const cleared = await request('profile', { ...details, title: '', location: '', bio: '' }, session.cookie);
  assert.equal(cleared.body.workspace.authors[member.user.id].bio, '');
});
