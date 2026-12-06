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
const { createAccount, readStore, saveStore, updateWorkspaceStore } = await import('./store.mjs');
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

test('all roles can change their own password and keep only the newly issued session', async () => {
  const accounts = [
    { role: 'user', username: 'member@example.test', password: 'profile-test-password' },
    { role: 'admin', username: 'admin@example.test', password: 'admin-test-password' },
    { role: 'superadmin', username: 'password-test-owner@example.test', password: 'owner-test-password' },
  ];
  const owner = accounts[2];
  await updateWorkspaceStore((store) => {
    store.accounts.push(createAccount(owner.role, owner.username, 'Password test owner', owner.password));
  });
  const newPassword = 'new-test-password';
  const change = (cookie, currentPassword, password = newPassword) => request('password-change', {
    currentPassword, newPassword: password, username: 'someone-else@example.test', role: 'superadmin',
  }, cookie);

  assert.equal((await change(undefined, accounts[0].password)).status, 401);
  for (const { role, username, password } of accounts) {
    const active = await signIn(username, password);
    const second = await signIn(username, password);
    assert.equal((await change(active.cookie, 'incorrect-password')).status, 400);
    assert.equal((await change(active.cookie, password, password)).status, 400);
    assert.equal((await change(active.cookie, password, 'short')).status, 400);

    const response = await change(active.cookie, password);
    assert.equal(response.status, 200);
    assert.deepEqual(response.body.result, { ok: true });
    assert.equal(response.body.workspace.user.role, role);
    assert.equal(response.body.workspace.user.id, active.user.id);
    assert.ok(!JSON.stringify(response.body).includes(newPassword));
    const rotatedCookie = response.headers['Set-Cookie'].split(';')[0];
    assert.notEqual(rotatedCookie, active.cookie);
    assert.equal((await request('workspace', undefined, rotatedCookie)).body.user.id, active.user.id);
    assert.equal((await request('workspace', undefined, active.cookie)).body.user, null);
    assert.equal((await request('workspace', undefined, second.cookie)).body.user, null);
    assert.equal((await request('sign-in', { username, password })).status, 401);
    assert.equal((await signIn(username, newPassword)).user.role, role);
  }

  const member = await signIn(accounts[0].username, newPassword);
  for (let attempt = 0; attempt < 5; attempt++) {
    assert.equal((await change(member.cookie, 'incorrect-password', 'another-test-password')).status, 400);
  }
  assert.equal((await change(member.cookie, newPassword, 'another-test-password')).status, 429);
});

test('account deletion requires confirmation, removes access, and protects the last administrators', async () => {
  saveStore({ accounts: [] });
  const member = await signIn('member@example.test', 'profile-test-password');
  const memberOtherSession = await signIn('member@example.test', 'profile-test-password');
  const admin = await signIn('admin@example.test', 'admin-test-password');
  const remove = (cookie, currentPassword, confirmation = 'DELETE') => request('account-delete', {
    currentPassword, confirmation, id: admin.user.id,
  }, cookie);
  assert.equal((await remove(undefined, 'profile-test-password')).status, 401);
  assert.equal((await remove(member.cookie, 'profile-test-password', 'cancel')).status, 400);
  assert.equal((await remove(member.cookie, 'incorrect-password')).status, 400);
  assert.equal((await remove(admin.cookie, 'admin-test-password')).status, 409);

  await updateWorkspaceStore((store) => {
    const memberId = member.user.id;
    store.preferences[memberId] = { bookmarks: ['post'] };
    store.posts.push({ id: 'post', authorId: memberId, comments: [
      { id: 'comment', authorId: memberId, authorName: 'Community member', authorInitials: 'CM' },
    ] });
    store.communityEvents.push({ id: 'event', attendees: [memberId], published: true });
  });
  const deletion = await remove(member.cookie, 'profile-test-password');
  assert.equal(deletion.status, 200);
  assert.equal(deletion.body.workspace.user, null);
  assert.match(deletion.headers['Set-Cookie'], /Max-Age=0/);
  assert.equal((await request('workspace', undefined, memberOtherSession.cookie)).body.user, null);
  assert.equal((await request('sign-in', { username: 'member@example.test', password: 'profile-test-password' })).status, 401);
  assert.equal(readStore().accounts.some((account) => account.id === member.user.id), false);
  assert.equal(readStore().preferences[member.user.id], undefined);
  assert.deepEqual(readStore().communityEvents[0].attendees, []);
  const adminView = (await request('workspace', undefined, admin.cookie)).body;
  assert.equal(adminView.authors[adminView.posts[0].authorId].name, 'Deleted member');
  assert.equal(adminView.posts[0].comments[0].authorName, 'Deleted member');

  await updateWorkspaceStore((store) => {
    store.accounts.push(createAccount('superadmin', 'first-owner@example.test', 'First owner', 'first-owner-password'));
    store.accounts.push(createAccount('superadmin', 'last-owner@example.test', 'Last owner', 'last-owner-password'));
  });
  const owner = await signIn('first-owner@example.test', 'first-owner-password');
  const lastOwner = await signIn('last-owner@example.test', 'last-owner-password');
  assert.equal((await remove(admin.cookie, 'admin-test-password')).status, 200);
  assert.equal((await remove(owner.cookie, 'first-owner-password')).status, 200);
  assert.equal((await remove(lastOwner.cookie, 'last-owner-password')).status, 409);
  assert.equal((await request('workspace', undefined, lastOwner.cookie)).body.user.role, 'superadmin');
});
