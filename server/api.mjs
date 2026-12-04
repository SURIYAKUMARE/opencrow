import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readStore, saveStore } from './store.mjs';

const derive = promisify(scrypt);
const sessions = new Map();
const loginAttempts = new Map();
const sessionDuration = 8 * 60 * 60 * 1000;
const attemptWindow = 15 * 60 * 1000;
const cookieName = 'opencrow_session';
const postKinds = new Set(['article', 'blog', 'news', 'video']);
const ideaCategories = new Set(['Platform UX', 'Content & Learning', 'Community', 'OpenCrow TV']);

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function field(input, name, max, required = true) {
  const value = typeof input[name] === 'string' ? input[name].trim() : '';
  if ((required && !value) || value.length > max) fail(400, 'Check the ' + name + ' field.');
  return value;
}

async function readInput(request) {
  if (request.headers['sec-fetch-site'] === 'cross-site' ||
      request.headers['x-opencrow-request'] !== '1' ||
      !request.headers['content-type']?.startsWith('application/json')) fail(403, 'Invalid request.');
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 128 * 1024) fail(413, 'The request is too large.');
    chunks.push(chunk);
  }
  try {
    const input = JSON.parse(Buffer.concat(chunks).toString());
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    return input;
  } catch {
    fail(400, 'Invalid request data.');
  }
}

function tokenOf(request) {
  return request.headers.cookie?.match(/(?:^|;\s*)opencrow_session=([a-f0-9]{64})(?:;|$)/)?.[1];
}

function setCookie(request, response, token, maxAge) {
  const secure = request.socket.encrypted || process.env.OPENCROW_SECURE_COOKIE === '1';
  response.setHeader('Set-Cookie', cookieName + '=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + maxAge + (secure ? '; Secure' : ''));
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join('');
}

const SIGNED_OUT_WORKSPACE = {
  user: null, authors: {}, posts: [], threads: [], ideas: [], likedIds: [], bookmarkedIds: [], inquiries: [],
};

function snapshot(store, account) {
  if (!account) return SIGNED_OUT_WORKSPACE;
  const authors = Object.fromEntries(store.accounts.map(({ id, name }) => [id, {
    id, name, handle: '', title: '', location: '', bio: '', isMvp: false,
    avatarInitials: initials(name), avatarColor: '#1d56bb', points: 0,
    articlesCount: store.posts.filter((post) => post.authorId === id).length,
    answersCount: store.threads.flatMap((thread) => thread.replies).filter((reply) => reply.authorId === id).length,
  }]));
  const preferences = store.preferences[account.id] ?? {};
  return {
    user: { id: account.id, name: account.name, handle: '@' + account.username, role: account.role, initials: initials(account.name) },
    authors, posts: store.posts, threads: store.threads, ideas: store.ideas,
    likedIds: preferences.likes ?? [], bookmarkedIds: preferences.bookmarks ?? [],
    inquiries: account.role === 'admin' ? store.inquiries : [],
  };
}

function send(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(value));
}

async function signIn(input, request, response) {
  const store = readStore();
  if (!store.accounts.length) fail(503, 'OpenCrow accounts have not been configured.');
  const username = field(input, 'username', 80).toLowerCase();
  const password = typeof input.password === 'string' ? input.password : '';
  if (!password || password.length > 1024) fail(400, 'Enter your username and password.');
  const now = Date.now();
  for (const [key, attempt] of loginAttempts) if (attempt.expires <= now) loginAttempts.delete(key);
  for (const [token, session] of sessions) if (session.expires <= now) sessions.delete(token);
  const key = request.socket.remoteAddress || 'local';
  const attempt = loginAttempts.get(key) ?? { count: 0, expires: now + attemptWindow };
  if (attempt.count >= 10) fail(429, 'Too many sign-in attempts. Try again later.');
  attempt.count += 1;
  loginAttempts.set(key, attempt);
  const account = store.accounts.find((record) => record.username === username);
  const digest = await derive(password, account?.salt ?? '00000000000000000000000000000000', 64);
  if (!account || !timingSafeEqual(digest, Buffer.from(account.hash, 'hex'))) fail(401, 'The username or password is incorrect.');
  const currentStore = readStore();
  const currentAccount = currentStore.accounts.find((record) =>
    record.id === account.id && record.username === username && record.hash === account.hash
  );
  if (!currentAccount) fail(401, 'The username or password is incorrect.');
  loginAttempts.delete(key);
  sessions.delete(tokenOf(request));
  const token = randomBytes(32).toString('hex');
  sessions.set(token, { accountId: currentAccount.id, credentialHash: currentAccount.hash, expires: now + sessionDuration });
  setCookie(request, response, token, sessionDuration / 1000);
  return snapshot(currentStore, currentAccount);
}

function findRecord(records, id) {
  const record = records.find((candidate) => candidate.id === id);
  if (!record) fail(404, 'This item no longer exists.');
  return record;
}

function writeAction(action, store, account, input) {
  const id = randomUUID();
  const today = new Date().toISOString().slice(0, 10);
  if (action === 'inquiry') {
    const category = field(input, 'category', 120);
    if (!['contact', 'bug', 'consulting'].includes(category)) fail(400, 'Invalid inquiry type.');
    store.inquiries.unshift({ id, category, createdAt: today, subject: field(input, 'subject', 180),
      message: field(input, 'message', 8000), email: field(input, 'email', 254, false) });
    return { id };
  }
  if (action === 'post') {
    if (account.role !== 'admin') fail(403, 'Only administrators can publish resources.');
    if (!postKinds.has(input.kind)) fail(400, 'Choose a valid content type.');
    const title = field(input, 'title', 240);
    const body = field(input, 'body', 20000);
    const technology = field(input, 'technology', 100);
    const techSlug = field(input, 'techSlug', 100);
    const code = field(input, 'code', 12000, false);
    const item = { id, kind: input.kind, title, technology, techSlug,
      slug: (title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'resource') + '-' + id,
      summary: field(input, 'summary', 1000, false) || body.slice(0, 150),
      tags: [technology], authorId: account.id, publishedAt: today,
      readTime: Math.max(1, Math.ceil(body.split(/\s+/).length / 200)) + ' min read',
      views: 0, likes: 0, commentsCount: 0, coverGradient: '', comments: [],
      sections: [{ heading: 'Overview', paragraphs: body.split(/\n\s*\n/),
        ...(code ? { codeBlock: { language: 'text', code } } : {}) }],
    };
    if (item.kind === 'video') {
      const rawUrl = field(input, 'videoUrl', 2000);
      let url;
      try { url = new URL(rawUrl); } catch { fail(400, 'Enter a valid recording URL.'); }
      if (url.protocol !== 'https:' || url.username || url.password) fail(400, 'Enter an HTTPS recording URL.');
      item.videoUrl = url.href;
    }
    store.posts.unshift(item);
    return item;
  }
  if (action === 'thread') {
    const item = { id, title: field(input, 'title', 240), body: field(input, 'body', 20000),
      code: field(input, 'code', 12000, false), technology: field(input, 'technology', 100),
      techSlug: field(input, 'techSlug', 100), authorId: account.id, createdAt: today,
      tags: [], views: 0, votes: 0, status: 'Open', replies: [],
    };
    store.threads.unshift(item);
    return item;
  }
  if (action === 'comment') {
    const post = findRecord(store.posts, input.id);
    post.comments.push({ id, authorName: account.name, authorInitials: initials(account.name),
      createdAt: today, body: field(input, 'body', 12000), likes: 0 });
    post.commentsCount = post.comments.length;
    return null;
  }
  if (action === 'reply') {
    findRecord(store.threads, input.id).replies.push({ id, authorId: account.id,
      createdAt: today, body: field(input, 'body', 12000), votes: 0 });
    return null;
  }
  if (action === 'idea') {
    if (!ideaCategories.has(input.category)) fail(400, 'Choose a valid idea category.');
    store.ideas.unshift({ id, title: field(input, 'title', 240), description: field(input, 'description', 12000),
      category: input.category, status: 'Under Review', votes: 0, authorName: account.name, createdAt: today });
    return null;
  }
  if (['like', 'bookmark', 'idea-vote'].includes(action)) {
    const record = findRecord(action === 'idea-vote' ? store.ideas : store.posts, input.id);
    const key = { like: 'likes', bookmark: 'bookmarks', 'idea-vote': 'votes' }[action];
    const preferences = store.preferences[account.id] ??= {};
    const values = preferences[key] ??= [];
    const existing = values.indexOf(record.id);
    if (existing === -1) {
      values.push(record.id);
      if (action !== 'bookmark') record[key] += 1;
    } else if (action !== 'idea-vote') {
      values.splice(existing, 1);
      if (action === 'like') record.likes = Math.max(0, record.likes - 1);
    }
    return null;
  }
  fail(404, 'Unknown action.');
}

export async function portalApi(request, response, next) {
  const pathname = request.url?.split('?')[0];
  if (!pathname?.startsWith('/api/')) return next();

  try {
    const action = pathname.slice('/api/'.length);
    if (request.method === 'POST' && action === 'sign-in') {
      return send(response, 200, await signIn(await readInput(request), request, response));
    }
    const input = request.method === 'POST' ? await readInput(request) : null;
    const store = readStore();
    const token = tokenOf(request);
    const session = sessions.get(token);
    const account = session && session.expires > Date.now()
      ? store.accounts.find((candidate) => candidate.id === session.accountId && candidate.hash === session.credentialHash) : null;
    if (session && !account) sessions.delete(token);

    if (request.method === 'GET' && action === 'workspace') return send(response, 200, snapshot(store, account));
    if (request.method !== 'POST') fail(404, 'Unknown endpoint.');
    if (action === 'sign-out') {
      sessions.delete(token);
      setCookie(request, response, '', 0);
      return send(response, 200, snapshot(store, null));
    }
    if (!account) fail(401, 'Sign in to continue.');
    const result = writeAction(action, store, account, input);
    saveStore(store);
    return send(response, 200, { workspace: snapshot(store, account), result });
  } catch (error) {
    if (!error.status) console.error(error);
    return send(response, error.status || 500, { error: error.status ? error.message : 'OpenCrow could not complete the request.' });
  }
}
