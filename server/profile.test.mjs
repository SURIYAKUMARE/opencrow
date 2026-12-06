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
const { createAccount, updateWorkspaceStore } = await import('./store.mjs');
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

test('only Super Admins can manage administrators and the final Super Admin stays active', async () => {
  await updateWorkspaceStore((store) => {
    store.accounts.push(createAccount('superadmin', 'owner@example.test', 'Owner', 'owner-test-password'));
  });
  const owner = await signIn('owner@example.test', 'owner-test-password');
  const admin = await signIn('admin@example.test', 'admin-test-password');
  const member = await signIn('member@example.test', 'profile-test-password');
  const manage = (actor, id, change) => request('admin', { operation: 'user-access', id, ...change }, actor.cookie);
  const create = (actor, role) => request('admin', {
    operation: 'user-create', role, name: 'New account', username: 'new-' + role + '@example.test',
  }, actor.cookie);

  assert.equal(owner.user.role, 'superadmin');
  const workspace = await request('workspace', undefined, owner.cookie);
  assert.ok(workspace.body.moderation);
  assert.ok(workspace.body.users.some((account) => account.id === admin.user.id));
  assert.equal((await create(member, 'user')).status, 403);
  assert.equal((await create(admin, 'user')).status, 200);
  assert.equal((await create(admin, 'admin')).status, 403);
  assert.equal((await create(admin, 'superadmin')).status, 403);
  assert.equal((await manage(admin, member.user.id, { role: 'admin' })).status, 403);
  assert.equal((await manage(admin, owner.user.id, { disabled: true })).status, 403);
  assert.equal((await manage(admin, admin.user.id, { role: 'superadmin' })).status, 403);
  assert.equal((await manage(owner, owner.user.id, { disabled: true })).status, 409);
  assert.equal((await manage(owner, owner.user.id, { role: 'admin' })).status, 409);
  assert.equal((await create(owner, 'admin')).status, 200);

  assert.equal((await manage(owner, admin.user.id, { disabled: true })).status, 200);
  assert.equal((await request('workspace', undefined, admin.cookie)).body.user, null);
  assert.equal((await request('sign-in', { username: 'admin@example.test', password: 'admin-test-password' })).status, 401);
  assert.equal((await manage(owner, admin.user.id, { disabled: false })).status, 200);
  assert.equal((await manage(owner, admin.user.id, { role: 'user' })).status, 200);
  assert.equal((await signIn('admin@example.test', 'admin-test-password')).user.role, 'user');
  assert.equal((await manage(owner, admin.user.id, { role: 'admin' })).status, 200);
  assert.equal((await signIn('admin@example.test', 'admin-test-password')).user.role, 'admin');
});

test('administrator-created passwords sign in without being echoed and new members can edit their profiles', async () => {
  const admin = await signIn('admin@example.test', 'admin-test-password');
  const account = { operation: 'user-create', name: 'New member', username: 'created-member@example.test', role: 'user' };
  assert.equal((await request('admin', { ...account, password: 'short' }, admin.cookie)).status, 400);
  const password = 'chosen-member-password';
  const created = await request('admin', { ...account, password }, admin.cookie);
  assert.equal(created.status, 200);
  assert.deepEqual(created.body.result, { username: account.username });
  assert.ok(!JSON.stringify(created.body).includes(password));

  const member = await signIn(account.username, password);
  assert.equal(member.user.role, 'user');
  const details = { name: 'Updated member', title: 'Student', location: '', bio: 'Interested in AI.' };
  const profile = await request('profile', details, member.cookie);
  assert.equal(profile.status, 200);
  assert.deepEqual(profile.body.result, details);
  assert.equal((await signIn(account.username, password)).user.name, details.name);

  const generated = await request('admin', { ...account, username: 'generated-member@example.test', password: '' }, admin.cookie);
  assert.equal(generated.status, 200);
  assert.equal((await signIn(generated.body.result.username, generated.body.result.password)).user.role, 'user');
});
