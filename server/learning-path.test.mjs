import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import technologies from '../src/data/technologies.json' with { type: 'json' };
import lessons from '../src/data/technology-lessons.json' with { type: 'json' };
import answers from './technology-lesson-answers.json' with { type: 'json' };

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

const step = (slug, manuallyCompleted = false, activitiesDone = 0) => ({
  slug, manuallyCompleted, activitiesDone, completed: manuallyCompleted || activitiesDone === 4,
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
