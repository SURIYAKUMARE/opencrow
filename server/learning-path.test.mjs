import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import technologies from '../src/data/technologies.json' with { type: 'json' };
import lessons from '../src/data/technology-lessons.json' with { type: 'json' };
import answers from './technology-lesson-answers.json' with { type: 'json' };
import roadmaps from '../src/data/technology-roadmaps.json' with { type: 'json' };

const directory = mkdtempSync(join(tmpdir(), 'opencrow-learning-path-'));
process.env.OPENCROW_DATA_DIR = directory;
process.env.VERCEL = '0';
process.env.OPENCROW_USER_USERNAME = 'learner@example.test';
process.env.OPENCROW_USER_PASSWORD = 'temporary-learning-test';
process.env.OPENCROW_ADMIN_USERNAME = 'admin@example.test';
process.env.OPENCROW_ADMIN_PASSWORD = 'temporary-admin-test';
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
  return response.headers['Set-Cookie'].split(';')[0];
}

const step = (slug, manuallyCompleted = false, activitiesDone = 0) => ({
  slug, manuallyCompleted, activitiesDone, completed: manuallyCompleted || activitiesDone === 4,
});

test('roadmaps append missing hubs in sequence and preserve existing activity on retry', async () => {
  const known = new Set(technologies.map(({ slug }) => slug));
  assert.equal(new Set(roadmaps.map(({ id }) => id)).size, roadmaps.length);
  assert.deepEqual(new Set(roadmaps.flatMap(({ hubs }) => hubs)), known);
  assert.ok(roadmaps.every(({ hubs }) => hubs.length >= 2 && new Set(hubs).size === hubs.length));
  await updateWorkspaceStore((store) => {
    store.accounts.push(createAccount('user', 'roadmap@example.test', 'Roadmap learner', 'temporary-roadmap-test'));
  });
  const member = await signIn('roadmap@example.test', 'temporary-roadmap-test');
  const roadmap = roadmaps.find(({ id }) => id === 'rag-application');
  const existing = 'rag-vector-search';
  await request('learning-path', { operation: 'save', slug: existing }, member);
  await request('technology-activity', { slug: existing, activity: 'reading' }, member);
  const change = { operation: 'add-roadmap', roadmapId: roadmap.id };
  assert.equal((await request('learning-path', { ...change, roadmapId: 'unknown' }, member)).status, 400);
  for (let i = 0; i < 2; i++) {
    const result = await request('learning-path', change, member);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.workspace.technologyPath, [
      step(existing, false, 1), ...roadmap.hubs.filter((slug) => slug !== existing).map((slug) => step(slug)),
    ]);
    assert.deepEqual(result.body.workspace.technologyActivity[existing], { reading: true });
  }
});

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
  assert.deepEqual(await path(newSession), [step(sql), step(rag, true), step(python)]);
  assert.deepEqual(await path(admin), []);
  assert.deepEqual(await path(), []);
  assert.equal((await write({ operation: 'remove', slug: rag })).status, 200);
  assert.equal((await write({ operation: 'remove', slug: rag })).status, 200);
  assert.deepEqual(await path(newSession), [step(sql), step(python)]);
});

test('every technology has reading, a distinct video, and graded quiz and task content', () => {
  const slugs = technologies.map(({ slug }) => slug).sort();
  assert.deepEqual(Object.keys(lessons).sort(), slugs);
  assert.deepEqual(Object.keys(answers).sort(), slugs);
  assert.equal(new Set(Object.values(lessons).map(({ video }) => video.id)).size, slugs.length);
  for (const slug of slugs) {
    const lesson = lessons[slug];
    assert.ok(lesson.reading && lesson.takeaway && lesson.video.title);
    assert.match(lesson.video.id, /^[A-Za-z0-9_-]{11}$/);
    assert.equal(lesson.quiz.length, 2);
    const key = [...answers[slug].quiz, answers[slug].task];
    [...lesson.quiz, lesson.task].forEach(({ question, options }, index) => {
      assert.ok(question && options.length >= 3 && new Set(options).size === options.length);
      assert.ok(options[key[index].option] && key[index].explanation);
    });
  }
});

test('graded activity updates dashboard progress automatically and remains private to the learner', async () => {
  const learner = await signIn('learner@example.test', 'temporary-learning-test');
  const admin = await signIn('admin@example.test', 'temporary-admin-test');
  const slug = 'python-ai';
  const update = (body, cookie = learner) => request('technology-activity', { slug, ...body }, cookie);
  assert.equal((await request('technology-activity', { slug, activity: 'reading' })).status, 401);
  assert.equal((await update({ activity: 'quiz', answers: [0] })).status, 400);
  const wrong = await update({ activity: 'quiz', answers: [2, 2] });
  assert.equal(wrong.body.result.passed, false);
  assert.equal(wrong.body.workspace.technologyActivity[slug], undefined);
  assert.equal((await update({ activity: 'reading' })).body.workspace.technologyActivity[slug].reading, true);
  assert.equal((await update({ activity: 'video' })).body.workspace.technologyActivity[slug].video, true);
  await request('learning-path', { slug, operation: 'remove' }, learner);
  const saved = await request('learning-path', { slug, operation: 'save' }, learner);
  assert.deepEqual(saved.body.workspace.technologyPath.find((item) => item.slug === slug), step(slug, false, 2));
  assert.equal((await update({ activity: 'quiz', answers: answers[slug].quiz.map(({ option }) => option) })).body.result.passed, true);
  const finished = await update({ activity: 'task', answers: [answers[slug].task.option] });
  assert.deepEqual(finished.body.workspace.technologyPath.find((item) => item.slug === slug), step(slug, false, 4));
  const retry = await update({ activity: 'task', answers: [2] });
  assert.equal(retry.body.result.passed, false);
  assert.equal(retry.body.workspace.technologyActivity[slug].task, true);
  const refreshed = await request('workspace', undefined, learner);
  assert.deepEqual(refreshed.body.technologyPath.find((item) => item.slug === slug), step(slug, false, 4));
  assert.deepEqual((await request('workspace', undefined, admin)).body.technologyActivity, {});
});

test('learning certificates are earned, explicitly published, verifiable, and scoped to the owner', async () => {
  await updateWorkspaceStore((store) => {
    store.accounts.push(createAccount('user', 'certificate@example.test', 'Certificate Test', 'temporary-certificate-test'));
  });
  const member = await signIn('certificate@example.test', 'temporary-certificate-test');
  const admin = await signIn('admin@example.test', 'temporary-admin-test');
  const certificate = (body, cookie = member) => request('learning-certificate', body, cookie);
  const slug = 'python-ai';
  const incomplete = 'rag-vector-search';
  const verify = (code) => request('certificate-verify', { code });
  assert.equal((await request('learning-certificate', { operation: 'publish' })).status, 401);
  assert.equal((await certificate({ operation: 'publish' }, admin)).status, 409);
  await request('learning-path', { operation: 'save', slug: incomplete }, member);
  await request('learning-path', { operation: 'complete', slug: incomplete, completed: true }, member);
  assert.equal((await certificate({ operation: 'publish' })).status, 409);
  await request('learning-path', { operation: 'remove', slug: incomplete }, member);
  await request('learning-path', { operation: 'save', slug }, member);
  for (const activity of [
    { activity: 'reading' }, { activity: 'video' },
    { activity: 'quiz', answers: answers[slug].quiz.map(({ option }) => option) },
    { activity: 'task', answers: [answers[slug].task.option] },
  ]) {
    assert.equal((await request('technology-activity', { slug, ...activity }, member)).status, 200);
  }
  const published = await certificate({ operation: 'publish' });
  assert.equal(published.status, 200);
  const [entry] = published.body.workspace.learningCertificates.issued;
  assert.match(entry.code, /^[a-f0-9]{48}$/);
  assert.equal(published.body.workspace.learningCertificates.currentCode, entry.code);
  assert.deepEqual(entry.hubs, ['Python AI Stack']);
  assert.equal((await certificate({ operation: 'publish' })).body.workspace.learningCertificates.issued.length, 1);
  assert.equal((await certificate({ operation: 'revoke', code: entry.code }, admin)).status, 404);
  const verified = await verify(entry.code);
  assert.deepEqual(verified.body, { kind: 'learning-path', name: entry.name, hubs: entry.hubs, issuedAt: entry.issuedAt });

  await request('learning-path', { operation: 'remove', slug }, member);
  assert.equal((await verify(entry.code)).status, 200);
  assert.equal((await certificate({ operation: 'revoke', code: entry.code })).status, 200);
  assert.equal((await verify(entry.code)).status, 404);
  await request('learning-path', { operation: 'save', slug }, member);
  assert.equal((await certificate({ operation: 'publish' })).body.workspace.learningCertificates.currentCode, entry.code);
  assert.equal((await verify(entry.code)).status, 200);
});

test('workspace lists only the signed-in owner’s publicly verifiable hackathon certificates', async () => {
  const issuedAt = '2026-12-06T10:00:00.000Z';
  const certificate = { name: 'Participant QA', code: 'a'.repeat(48), issuedAt };
  await updateWorkspaceStore((store) => {
    const participant = createAccount('user', 'participant@example.test', certificate.name, 'temporary-participant-test');
    store.accounts.push(participant);
    const event = {
      id: 'certificate-event', title: 'Certificate test hackathon', published: true, resultsPublished: true,
      teams: [], certificates: [{ ...certificate, accountId: participant.id }],
    };
    store.hackathons.push(event, {
      ...event, id: 'unpublished-event', published: false,
      certificates: [{ ...certificate, accountId: participant.id, code: 'b'.repeat(48) }],
    }, {
      ...event, id: 'results-pending', resultsPublished: false,
      certificates: [{ ...certificate, accountId: participant.id, code: 'c'.repeat(48) }],
    });
  });
  const participant = await signIn('participant@example.test', 'temporary-participant-test');
  const admin = await signIn('admin@example.test', 'temporary-admin-test');
  const participantWorkspace = await request('workspace', undefined, participant);
  const adminWorkspace = await request('workspace', undefined, admin);
  const publicDetails = { kind: 'hackathon', name: certificate.name, event: 'Certificate test hackathon', issuedAt };
  assert.deepEqual(participantWorkspace.body.hackathons.flatMap(({ certificate }) => certificate ?? []), [
    { ...publicDetails, code: certificate.code },
  ]);
  assert.ok(adminWorkspace.body.hackathons.every(({ certificate }) => !certificate));
  assert.deepEqual((await request('certificate-verify', { code: certificate.code })).body, publicDetails);
  for (const code of ['b', 'c']) assert.equal((await request('certificate-verify', { code: code.repeat(48) })).status, 404);
});
