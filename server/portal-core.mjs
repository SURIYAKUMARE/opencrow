import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { loadWorkspaceStore, updateWorkspaceStore } from './store.mjs';

const derive = promisify(scrypt);
const sessionDuration = 8 * 60 * 60 * 1000;
const attemptWindow = 15 * 60 * 1000;
const cookieName = 'opencrow_session';
const postKinds = new Set(['article', 'blog', 'news', 'video']);
const ideaCategories = new Set(['Platform UX', 'Content & Learning', 'Community', 'OpenCrow TV']);

export const ALLOWED_API_ACTIONS = new Set([
  'workspace', 'sign-in', 'sign-out', 'post', 'thread',
  'comment', 'reply', 'idea', 'idea-vote', 'like', 'bookmark', 'inquiry',
]);

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function field(input, name, max, required = true) {
  const value = typeof input[name] === 'string' ? input[name].trim() : '';
  if ((required && !value) || value.length > max) fail(400, 'Check the ' + name + ' field.');
  return value;
}

function digestOf(value) {
  return createHash('sha256').update(value).digest('hex');
}

function sessionKey(cookieHeader) {
  const token = cookieHeader?.match(/(?:^|;\s*)opencrow_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  return token ? digestOf(token) : null;
}

function sessionAccount(store, key) {
  const session = key && store.sessions[key];
  if (!session || session.expires <= Date.now()) return null;
  return store.accounts.find((account) => account.id === session.accountId && account.hash === session.credentialHash);
}

function cookieHeaderValue(token, maxAge, isHttps) {
  const secure = isHttps || process.env.OPENCROW_SECURE_COOKIE === '1';
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'OC';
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
    store.inquiries.unshift({
      id, category, createdAt: today, subject: field(input, 'subject', 180),
      message: field(input, 'message', 8000), email: field(input, 'email', 254, false),
    });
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
    const item = {
      id, kind: input.kind, title, technology, techSlug,
      slug: (title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'resource') + '-' + id,
      summary: field(input, 'summary', 1000, false) || body.slice(0, 150),
      tags: [technology], authorId: account.id, publishedAt: today,
      readTime: Math.max(1, Math.ceil(body.split(/\s+/).length / 200)) + ' min read',
      views: 0, likes: 0, commentsCount: 0, coverGradient: '', comments: [],
      sections: [{
        heading: 'Overview', paragraphs: body.split(/\n\s*\n/),
        ...(code ? { codeBlock: { language: 'text', code } } : {}),
      }],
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
    const item = {
      id, title: field(input, 'title', 240), body: field(input, 'body', 20000),
      code: field(input, 'code', 12000, false), technology: field(input, 'technology', 100),
      techSlug: field(input, 'techSlug', 100), authorId: account.id, createdAt: today,
      tags: [], views: 0, votes: 0, status: 'Open', replies: [],
    };
    store.threads.unshift(item);
    return item;
  }
  if (action === 'comment') {
    const post = findRecord(store.posts, input.id);
    post.comments.push({
      id, authorName: account.name, authorInitials: initials(account.name),
      createdAt: today, body: field(input, 'body', 12000), likes: 0,
    });
    post.commentsCount = post.comments.length;
    return null;
  }
  if (action === 'reply') {
    findRecord(store.threads, input.id).replies.push({
      id, authorId: account.id,
      createdAt: today, body: field(input, 'body', 12000), votes: 0,
    });
    return null;
  }
  if (action === 'idea') {
    if (!ideaCategories.has(input.category)) fail(400, 'Choose a valid idea category.');
    store.ideas.unshift({
      id, title: field(input, 'title', 240), description: field(input, 'description', 12000),
      category: input.category, status: 'Under Review', votes: 0, authorName: account.name, createdAt: today,
    });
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

function parseJsonBody(rawText) {
  try {
    const input = JSON.parse(rawText);
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    return input;
  } catch {
    fail(400, 'Invalid request data.');
  }
}

function buildResponseHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra,
  };
}

export async function handlePortalRequest({ method, action, getHeader, readBodyText, remoteAddress, isHttps }) {
  try {
    let input = null;
    if (method === 'POST') {
      if (
        getHeader('sec-fetch-site') === 'cross-site' ||
        getHeader('x-opencrow-request') !== '1' ||
        !getHeader('content-type')?.startsWith('application/json')
      ) {
        fail(403, 'Invalid request.');
      }
      input = parseJsonBody(await readBodyText(128 * 1024));
    }

    const previousKey = sessionKey(getHeader('cookie'));
    if (method === 'POST' && action === 'sign-in') {
      const username = field(input, 'username', 80).toLowerCase();
      const password = typeof input.password === 'string' ? input.password : '';
      if (!password || password.length > 1024) fail(400, 'Enter your username and password.');

      const ipKey = digestOf(remoteAddress || 'unknown');
      const account = await updateWorkspaceStore((store) => {
        if (!store.accounts.length) fail(503, 'OpenCrow accounts have not been configured.');
        const now = Date.now();
        for (const [key, attempt] of Object.entries(store.loginAttempts)) {
          if (attempt.expires <= now) delete store.loginAttempts[key];
        }
        const attempt = store.loginAttempts[ipKey] ??= { count: 0, expires: now + attemptWindow };
        if (attempt.count >= 10) fail(429, 'Too many sign-in attempts. Try again later.');
        attempt.count++;
        return store.accounts.find((record) => record.username === username);
      });
      const digest = await derive(password, account?.salt ?? '00000000000000000000000000000000', 64);
      if (!account || !timingSafeEqual(digest, Buffer.from(account.hash, 'hex'))) {
        fail(401, 'The username or password is incorrect.');
      }

      const token = randomBytes(32).toString('hex');
      const workspace = await updateWorkspaceStore((store) => {
        const current = store.accounts.find((record) => record.id === account.id && record.username === username && record.hash === account.hash);
        if (!current) fail(401, 'The username or password is incorrect.');
        const now = Date.now();
        delete store.loginAttempts[ipKey];
        if (previousKey) delete store.sessions[previousKey];
        for (const [key, session] of Object.entries(store.sessions)) {
          if (session.expires <= now) delete store.sessions[key];
        }
        store.sessions[digestOf(token)] = { accountId: current.id, credentialHash: current.hash, expires: now + sessionDuration };
        return snapshot(store, current);
      });
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue(token, sessionDuration / 1000, isHttps) }),
        body: workspace,
      };
    }

    if (method === 'GET' && action === 'workspace') {
      const store = previousKey ? await loadWorkspaceStore() : null;
      const body = store ? snapshot(store, sessionAccount(store, previousKey)) : SIGNED_OUT_WORKSPACE;
      return { status: 200, headers: buildResponseHeaders(), body };
    }
    if (method !== 'POST') fail(404, 'Unknown endpoint.');
    if (action === 'sign-out') {
      if (previousKey) await updateWorkspaceStore((store) => { delete store.sessions[previousKey]; });
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue('', 0, isHttps) }),
        body: SIGNED_OUT_WORKSPACE,
      };
    }
    if (!previousKey) fail(401, 'Sign in to continue.');

    const body = await updateWorkspaceStore((store) => {
      const account = sessionAccount(store, previousKey);
      if (!account) fail(401, 'Sign in to continue.');
      const result = writeAction(action, store, account, input);
      return { workspace: snapshot(store, account), result };
    });
    return { status: 200, headers: buildResponseHeaders(), body };
  } catch (error) {
    if (!error.status) console.error(error);
    return {
      status: error.status || 500,
      headers: buildResponseHeaders(),
      body: { error: error.status ? error.message : 'OpenCrow could not complete the request.' },
    };
  }
}
