import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { metric } from '@vercel/functions';
import { bootstrapAccountKey, createAccount, loadWorkspaceStore, updateWorkspaceStore } from './store.mjs';
import { accountRoles, isAdministrator } from './account-roles.mjs';
import {
  createOtpChallenge, isAuthEmailConfigured, OTP_COOLDOWN_MS, OTP_MAX_ATTEMPTS, sendAuthOtpEmail, verifyOtpCode,
} from './auth-mail.mjs';
import { findCertificate, hackathonSnapshot, writeHackathon } from './hackathons.mjs';
import { evaluateRepository } from './repository-evaluation.mjs';
import { deliverHackathonEmail, finishHackathonEmail } from './hackathon-mail.mjs';
import { communityEventSnapshot, writeCommunityEvent } from './community-events.mjs';
import { practiceCompilerConfigured, preparePracticeRun, runPracticeCompiler } from './practice-compiler.mjs';
import { readLearningPath, readTechnologyActivity, writeLearningPath, writeTechnologyActivity } from './learning-path.mjs';
import { findLearningCertificate, learningCertificateSnapshot, writeLearningCertificate } from './learning-certificates.mjs';

const derive = promisify(scrypt);
const sessionDuration = 8 * 60 * 60 * 1000;
const attemptWindow = 15 * 60 * 1000;
const cookieName = 'opencrow_session';
const postKinds = new Set(['article', 'blog', 'news', 'video']);
const ideaCategories = new Set(['Platform UX', 'Content & Learning', 'Community', 'OpenCrow TV']);
const ideaStatuses = new Set(['Under Review', 'Planned', 'In Progress', 'Shipped']);
const catalogSections = new Set(['books', 'repositories', 'projects', 'datasets', 'videos', 'blogs', 'news', 'events', 'careers', 'credentials', 'reference', 'community']);
const emailPattern = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/;
const otpPurposes = new Set(['register', 'sign-in', 'reset-password']);
const deletedAuthorId = 'deleted-member';
const deletedAuthorName = 'Deleted member';

export const ALLOWED_API_ACTIONS = new Set([
  'workspace', 'sign-in', 'auth-otp-send', 'auth-otp-verify', 'sign-out', 'post', 'thread',
  'comment', 'reply', 'idea', 'idea-vote', 'like', 'bookmark', 'inquiry', 'admin', 'hackathon', 'community-event', 'certificate-verify',
  'profile', 'password-change', 'account-delete', 'practice-run', 'learning-path', 'technology-activity', 'learning-certificate',
]);

function fail(status, message, headers) {
  throw Object.assign(new Error(message), { status, headers });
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
  return store.accounts.find((account) => !account.disabled && account.id === session.accountId && account.hash === session.credentialHash);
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
  catalog: [], hiddenCatalogIds: [], settings: {}, moderation: null, users: [], hackathons: [], communityEvents: [],
  technologyPath: [], technologyActivity: {},
  learningCertificates: { eligible: false, currentCode: null, issued: [] },
  emailAuthEnabled: false,
};

function signedOutSnapshot(settings = {}) {
  return { ...SIGNED_OUT_WORKSPACE, emailAuthEnabled: isAuthEmailConfigured(), settings };
}

function accountSummary(account) {
  return { id: account.id, name: account.name, username: account.username, role: account.role, disabled: Boolean(account.disabled) };
}

function accountProfile(account) {
  return {
    name: account.profile?.name ?? account.name,
    title: account.profile?.title ?? '',
    location: account.profile?.location ?? '',
    bio: account.profile?.bio ?? '',
  };
}

function snapshot(store, account) {
  if (!account) return signedOutSnapshot(store.settings);
  const isAdmin = isAdministrator(account.role);
  const posts = store.posts.filter((post) => !post.hidden);
  const threads = store.threads.filter((thread) => !thread.hidden);
  const authors = Object.fromEntries(store.accounts.map((member) => {
    const { id } = member;
    const profile = accountProfile(member);
    return [id, {
      id, ...profile, handle: '', isMvp: false,
      avatarInitials: initials(profile.name), avatarColor: '#1d56bb', points: 0,
      articlesCount: posts.filter((post) => post.authorId === id).length,
      answersCount: threads.flatMap((thread) => thread.replies).filter((reply) => reply.authorId === id).length,
    }];
  }));
  if (posts.some((post) => post.authorId === deletedAuthorId)
    || threads.some((thread) => thread.authorId === deletedAuthorId || thread.replies.some((reply) => reply.authorId === deletedAuthorId))) {
    authors[deletedAuthorId] = {
      id: deletedAuthorId, name: deletedAuthorName, handle: '', title: '', location: '', bio: '',
      avatarInitials: 'DM', avatarColor: '#64748b', points: 0, articlesCount: 0, answersCount: 0, isMvp: false, isDeleted: true,
    };
  }
  const preferences = store.preferences[account.id] ?? {};
  const technologyActivity = readTechnologyActivity(preferences);
  const name = authors[account.id].name;
  return {
    user: { id: account.id, name, handle: '@' + account.username, role: account.role, initials: initials(name) },
    authors, posts, threads, ideas: store.ideas.filter((idea) => !idea.hidden),
    likedIds: preferences.likes ?? [], bookmarkedIds: (preferences.bookmarks ?? []).filter((id) => posts.some((post) => post.id === id)),
    technologyPath: readLearningPath(preferences, technologyActivity), technologyActivity,
    learningCertificates: learningCertificateSnapshot(preferences, technologyActivity),
    inquiries: isAdmin ? store.inquiries : [],
    settings: store.settings,
    catalog: store.catalog.filter((item) => isAdmin || !store.hiddenCatalogIds.includes(item.id)),
    hiddenCatalogIds: store.hiddenCatalogIds,
    users: isAdmin ? store.accounts.map(accountSummary) : [],
    hackathons: hackathonSnapshot(store, account),
    communityEvents: communityEventSnapshot(store, account),
    emailAuthEnabled: isAuthEmailConfigured(),
    practiceCompilerEnabled: practiceCompilerConfigured(),
    moderation: isAdmin ? {
      posts: store.posts,
      threads: store.threads.map(({ id, title, status, hidden }) => ({ id, title, status, hidden })),
      ideas: store.ideas.map(({ id, title, status, hidden }) => ({ id, title, status, hidden })),
    } : null,
  };
}

function findRecord(records, id) {
  const record = records.find((candidate) => candidate.id === id);
  if (!record) fail(404, 'This item no longer exists.');
  return record;
}

function httpsUrl(value, label) {
  let url;
  try { url = new URL(value); } catch { fail(400, 'Enter a valid ' + label + ' URL.'); }
  if (url.protocol !== 'https:' || url.username || url.password) fail(400, 'Enter an HTTPS ' + label + ' URL.');
  return url.href;
}

function validateRole(role) {
  if (!accountRoles.has(role)) fail(400, 'Choose a valid account role.');
}

function saveAccountAccess(store, actor, input) {
  const account = findRecord(store.accounts, input.id);
  const changingRole = input.role !== undefined;
  const changingStatus = input.disabled !== undefined;
  if (changingRole === changingStatus) fail(400, 'Choose one account setting to change.');
  if (changingRole) validateRole(input.role);
  if (changingStatus && typeof input.disabled !== 'boolean') fail(400, 'Choose a valid account status.');
  const role = changingRole ? input.role : account.role;
  const disabled = changingStatus ? input.disabled : Boolean(account.disabled);
  if (actor.role !== 'superadmin' && (isAdministrator(account.role) || isAdministrator(role))) {
    fail(403, 'Only a Super Admin can manage administrator access.');
  }
  if (account.role === role && Boolean(account.disabled) === disabled) return accountSummary(account);

  const removesSuperAdmin = account.role === 'superadmin' && !account.disabled && (role !== 'superadmin' || disabled);
  if (removesSuperAdmin && !store.accounts.some((other) => other.id !== account.id && other.role === 'superadmin' && !other.disabled)) {
    fail(409, 'Keep at least one active Super Admin.');
  }

  account.role = role;
  account.disabled = disabled;
  for (const [key, session] of Object.entries(store.sessions)) {
    if (session.accountId === account.id) delete store.sessions[key];
  }
  return accountSummary(account);
}

function adminAction(store, actor, input) {
  if (input.operation === 'user-create') {
    validateRole(input.role);
    if (actor.role !== 'superadmin' && isAdministrator(input.role)) {
      fail(403, 'Only a Super Admin can create administrator accounts.');
    }
    const username = field(input, 'username', 80).toLowerCase();
    if (!/^[a-z0-9][a-z0-9._+@-]{1,79}$/.test(username)) {
      fail(400, 'Use an email address or a username with 2–80 letters, numbers, or . _ + @ - characters.');
    }
    if (store.accounts.some((account) => account.username.toLowerCase() === username)) {
      fail(409, 'An account already uses that username.');
    }
    const name = field(input, 'name', 100);
    const generated = input.password === undefined || input.password === '';
    const password = generated ? randomBytes(24).toString('base64url') : validatePassword(input.password, 8);
    const account = createAccount(input.role, username, name, password);
    store.accounts.push(account);
    return { username, ...(generated ? { password } : {}) };
  }
  if (input.operation === 'user-access') return saveAccountAccess(store, actor, input);
  if (input.operation === 'settings') {
    store.settings = {
      headline: field(input, 'headline', 100, false),
      description: field(input, 'description', 300, false),
      announcement: field(input, 'announcement', 250, false),
    };
    return null;
  }
  if (input.operation === 'catalog-save') {
    if (!catalogSections.has(input.section)) fail(400, 'Choose a catalog section.');
    const url = httpsUrl(field(input, 'url', 2000), 'resource');
    if (input.section === 'repositories') {
      const repository = new URL(url);
      if (repository.host !== 'github.com' || !/^\/[\w.-]+\/[\w.-]+\/?$/.test(repository.pathname)) {
        fail(400, 'Enter the GitHub repository URL, including its owner and repository name.');
      }
    }
    const item = {
      section: input.section, title: field(input, 'title', 240), source: field(input, 'source', 140),
      description: field(input, 'description', 1200), url,
      techSlug: field(input, 'techSlug', 100, false),
    };
    const id = field(input, 'id', 100, false) || 'catalog-' + randomUUID();
    if (!/^[a-z0-9-]+$/.test(id)) fail(400, 'Invalid catalog selection.');
    const existing = store.catalog.find((resource) => resource.id === id);
    if (existing) Object.assign(existing, item);
    else store.catalog.unshift({ ...item, id });
    return null;
  }
  if (input.operation === 'catalog-visibility') {
    const id = field(input, 'id', 100);
    if (!/^[a-z0-9-]+$/.test(id) || typeof input.hidden !== 'boolean') fail(400, 'Invalid catalog selection.');
    store.hiddenCatalogIds = store.hiddenCatalogIds.filter((value) => value !== id);
    if (input.hidden) store.hiddenCatalogIds.push(id);
    return null;
  }
  if (input.operation === 'post-edit') {
    const post = findRecord(store.posts, input.id);
    post.title = field(input, 'title', 240);
    post.summary = field(input, 'summary', 1000);
    const body = field(input, 'body', 20000);
    post.sections[0].paragraphs = body.split(/\n\s*\n/);
    post.readTime = Math.max(1, Math.ceil(body.split(/\s+/).length / 200)) + ' min read';
    if (post.kind === 'video') post.videoUrl = httpsUrl(field(input, 'videoUrl', 2000), 'recording');
    return null;
  }
  if (input.operation === 'visibility') {
    if (!['posts', 'threads', 'ideas'].includes(input.collection) || typeof input.hidden !== 'boolean') fail(400, 'Invalid moderation selection.');
    findRecord(store[input.collection], input.id).hidden = input.hidden;
    return null;
  }
  if (input.operation === 'thread-status') {
    if (!['Open', 'Solved'].includes(input.status)) fail(400, 'Invalid discussion status.');
    findRecord(store.threads, input.id).status = input.status;
    return null;
  }
  if (input.operation === 'idea-status') {
    if (!ideaStatuses.has(input.status)) fail(400, 'Invalid idea status.');
    findRecord(store.ideas, input.id).status = input.status;
    return null;
  }
  if (input.operation === 'inquiry-status') {
    if (typeof input.resolved !== 'boolean') fail(400, 'Invalid inbox status.');
    findRecord(store.inquiries, input.id).resolved = input.resolved;
    return null;
  }
  fail(400, 'Choose an administrative operation.');
}

function findVisibleRecord(records, id) {
  const record = findRecord(records, id);
  if (record.hidden) fail(404, 'This item is unavailable.');
  return record;
}

function writeAction(action, store, account, input) {
  if (action === 'learning-certificate') return writeLearningCertificate(store.preferences[account.id] ??= {}, accountProfile(account).name, input, fail);
  if (action === 'learning-path') return writeLearningPath(store.preferences[account.id] ??= {}, input, fail);
  if (action === 'technology-activity') return writeTechnologyActivity(store.preferences[account.id] ??= {}, input, fail);
  if (action === 'profile') {
    account.profile = {
      name: field(input, 'name', 100),
      title: field(input, 'title', 80, false),
      location: field(input, 'location', 80, false),
      bio: field(input, 'bio', 400, false),
    };
    return account.profile;
  }
  if (action === 'community-event') return writeCommunityEvent(store, account, input, { fail, field, httpsUrl, newId: randomUUID });
  if (action === 'hackathon') return writeHackathon(store, account, input, { fail, field, httpsUrl });
  if (action === 'admin') {
    if (!isAdministrator(account.role)) fail(403, 'Administrator access is required.');
    return adminAction(store, account, input);
  }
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
    if (!isAdministrator(account.role)) fail(403, 'Only administrators can publish resources.');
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
      item.videoUrl = httpsUrl(rawUrl, 'recording');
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
    const post = findVisibleRecord(store.posts, input.id);
    const { name } = accountProfile(account);
    post.comments.push({
      id, authorId: account.id, authorName: name, authorInitials: initials(name),
      createdAt: today, body: field(input, 'body', 12000), likes: 0,
    });
    post.commentsCount = post.comments.length;
    return null;
  }
  if (action === 'reply') {
    findVisibleRecord(store.threads, input.id).replies.push({
      id, authorId: account.id,
      createdAt: today, body: field(input, 'body', 12000), votes: 0,
    });
    return null;
  }
  if (action === 'idea') {
    if (!ideaCategories.has(input.category)) fail(400, 'Choose a valid idea category.');
    store.ideas.unshift({
      id, title: field(input, 'title', 240), description: field(input, 'description', 12000),
      category: input.category, status: 'Under Review', votes: 0, authorId: account.id, authorName: accountProfile(account).name, createdAt: today,
    });
    return null;
  }
  if (['like', 'bookmark', 'idea-vote'].includes(action)) {
    const record = findVisibleRecord(action === 'idea-vote' ? store.ideas : store.posts, input.id);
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

function emailField(input) {
  const value = field(input, 'email', 80).toLowerCase();
  if (!emailPattern.test(value)) fail(400, 'Enter a valid email address.');
  return value;
}

function otpChallengeKey(purpose, email) {
  return digestOf(purpose === 'reset-password' ? purpose + ':' + email : email);
}

function validatePassword(value, minLength = 1) {
  if (typeof value !== 'string' || !value || value.length > 1024) {
    fail(400, 'Enter a valid password.');
  }
  if (value.length < minLength) {
    fail(400, `Use at least ${minLength} characters for your password.`);
  }
  return value;
}

function pruneExpired(records, now) {
  if (!records) return;
  for (const [key, entry] of Object.entries(records)) {
    if (!entry || entry.expires <= now) delete records[key];
  }
}

function createSessionForAccount(store, account, previousKey, ipKey) {
  const token = randomBytes(32).toString('hex');
  const now = Date.now();
  delete store.loginAttempts[ipKey];
  delete store.loginAttempts['otp:' + ipKey];
  if (previousKey) delete store.sessions[previousKey];
  pruneExpired(store.sessions, now);
  store.sessions[digestOf(token)] = { accountId: account.id, credentialHash: account.hash, expires: now + sessionDuration };
  return { token, workspace: snapshot(store, account) };
}

function revokeAccountAccess(store, account) {
  if (store.otpChallenges) {
    delete store.otpChallenges[otpChallengeKey('sign-in', account.username)];
    delete store.otpChallenges[otpChallengeKey('reset-password', account.username)];
  }
  for (const [key, session] of Object.entries(store.sessions)) {
    if (session.accountId === account.id) delete store.sessions[key];
  }
  delete store.loginAttempts['password-change:' + account.id];
}

function replaceAccountPassword(store, account, salt, hash) {
  // Keep a manually changed password across deploys until the provisioning credentials change.
  if (account.envDigest) account.envDigestSalt ??= account.salt;
  account.salt = salt;
  account.hash = hash;
  revokeAccountAccess(store, account);
}

async function verifyCurrentPassword(previousKey, password) {
  const credentials = await updateWorkspaceStore((store) => {
    const account = sessionAccount(store, previousKey);
    if (!account) fail(401, 'Sign in to continue.');
    const now = Date.now();
    pruneExpired(store.loginAttempts, now);
    const attempt = store.loginAttempts['password-change:' + account.id] ??= { count: 0, expires: now + attemptWindow };
    if (attempt.count >= 5) fail(429, 'Too many password verification attempts. Try again later.');
    attempt.count++;
    return { id: account.id, salt: account.salt, hash: account.hash };
  });
  const currentHash = await derive(password, credentials.salt, 64);
  if (!timingSafeEqual(currentHash, Buffer.from(credentials.hash, 'hex'))) fail(400, 'Your current password is incorrect.');
  return credentials;
}

function deleteOwnAccount(store, account) {
  const { id, role } = account;
  const activeOthers = store.accounts.filter((record) => record.id !== id && !record.disabled);
  if (role === 'superadmin' && !activeOthers.some((record) => record.role === 'superadmin')) {
    fail(409, 'Make another account a Super Admin before deleting yours.');
  }
  if (role === 'admin' && !activeOthers.some((record) => isAdministrator(record.role))) {
    fail(409, 'Keep at least one active administrator.');
  }

  if (account.envSlot) {
    (store.deletedBootstrapAccounts ??= []).push(bootstrapAccountKey(account.envSlot, account.username));
  }
  revokeAccountAccess(store, account);
  store.accounts = store.accounts.filter((record) => record.id !== id);
  delete store.preferences[id];

  for (const post of store.posts) {
    if (post.authorId === id) post.authorId = deletedAuthorId;
    for (const comment of post.comments ?? []) {
      if (comment.authorId !== id) continue;
      comment.authorId = deletedAuthorId;
      comment.authorName = deletedAuthorName;
      comment.authorInitials = 'DM';
    }
  }
  for (const thread of store.threads) {
    if (thread.authorId === id) thread.authorId = deletedAuthorId;
    for (const reply of thread.replies) if (reply.authorId === id) reply.authorId = deletedAuthorId;
  }
  for (const idea of store.ideas) {
    if (idea.authorId !== id) continue;
    idea.authorId = deletedAuthorId;
    idea.authorName = deletedAuthorName;
  }
  for (const event of store.communityEvents) {
    event.attendees = event.attendees.filter((attendee) => attendee !== id);
  }
  for (const event of store.hackathons) {
    for (const team of event.teams) {
      if (!team.members.includes(id)) continue;
      team.members = team.members.filter((member) => member !== id);
      if (team.registration) delete team.registration[id];
      if (team.captainId === id) team.captainId = team.members[0] ?? null;
      if (!team.members.length) team.recruiting = false;
    }
    if (event.joinRequests) event.joinRequests = event.joinRequests.filter((request) => request.accountId !== id);
    if (event.certificates) event.certificates = event.certificates.filter((certificate) => certificate.accountId !== id);
  }
}

export async function handlePortalRequest({
  method, action, getHeader, readBodyText, remoteAddress, isHttps, sendOtpEmail = sendAuthOtpEmail,
}) {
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
    if (method === 'POST' && action === 'certificate-verify') {
      const code = field(input, 'code', 48);
      const store = await loadWorkspaceStore();
      const certificate = findCertificate(store, code) ?? findLearningCertificate(store, code);
      if (!certificate) fail(404, 'Certificate not found.');
      return { status: 200, headers: buildResponseHeaders(), body: certificate };
    }
    if (method === 'POST' && action === 'sign-in') {
      const username = field(input, 'username', 80).toLowerCase();
      const password = typeof input.password === 'string' ? input.password : '';
      if (!password || password.length > 1024) fail(400, 'Enter your username and password.');

      const ipKey = digestOf(remoteAddress || 'unknown');
      const account = await updateWorkspaceStore((store) => {
        if (!store.accounts.length) fail(503, 'OpenCrow accounts have not been configured.');
        const now = Date.now();
        pruneExpired(store.loginAttempts, now);
        const attempt = store.loginAttempts[ipKey] ??= { count: 0, expires: now + attemptWindow };
        if (attempt.count >= 10) fail(429, 'Too many sign-in attempts. Try again later.');
        attempt.count++;
        return store.accounts.find((record) => record.username === username);
      });
      const digest = await derive(password, account?.salt ?? '00000000000000000000000000000000', 64);
      if (!account || !timingSafeEqual(digest, Buffer.from(account.hash, 'hex')) || account.disabled) {
        fail(401, 'The username or password is incorrect.');
      }

      const session = await updateWorkspaceStore((store) => {
        const current = store.accounts.find((record) => !record.disabled && record.id === account.id && record.username === username && record.hash === account.hash);
        if (!current) fail(401, 'The username or password is incorrect.');
        return createSessionForAccount(store, current, previousKey, ipKey);
      });
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue(session.token, sessionDuration / 1000, isHttps) }),
        body: session.workspace,
      };
    }

    if (method === 'POST' && action === 'auth-otp-send') {
      const { purpose } = input;
      if (!otpPurposes.has(purpose)) fail(400, 'Choose a valid verification action.');
      const email = emailField(input);
      const name = purpose === 'register' ? field(input, 'name', 100) : undefined;
      const password = purpose === 'register' ? validatePassword(input.password, 8) : undefined;
      if (!isAuthEmailConfigured()) fail(503, 'Email verification via Resend is not configured on this server.');

      let passwordSalt;
      let passwordHash;
      if (purpose === 'register') {
        passwordSalt = randomBytes(16).toString('hex');
        passwordHash = (await derive(password, passwordSalt, 64)).toString('hex');
      }

      const ipKey = digestOf(remoteAddress || 'unknown');
      const otpIpKey = 'otp:' + ipKey;
      const challengeKey = otpChallengeKey(purpose, email);
      const prep = await updateWorkspaceStore((store) => {
        const now = Date.now();
        const challenges = store.otpChallenges ??= {};
        pruneExpired(store.loginAttempts, now);
        pruneExpired(challenges, now);

        const attempt = store.loginAttempts[otpIpKey] ??= { count: 0, expires: now + attemptWindow };
        if (attempt.count >= 12) return { status: 429, error: 'Too many verification code requests. Try again later.' };
        attempt.count++;

        const account = store.accounts.find((record) => record.username === email);
        if (purpose === 'register' && account) {
          return { status: 409, error: 'An account already uses this email. Sign in with your password or an email code.' };
        }
        if (purpose !== 'register' && (!account || account.disabled)) {
          return { skipSend: true };
        }

        const existing = challenges[challengeKey];
        if (existing && now - existing.sentAt < OTP_COOLDOWN_MS) {
          if (purpose === 'reset-password') return { skipSend: true };
          const wait = Math.ceil((OTP_COOLDOWN_MS - (now - existing.sentAt)) / 1000);
          return { status: 429, error: `Please wait ${wait} seconds before requesting another code.` };
        }

        const created = createOtpChallenge({
          purpose,
          email,
          name: purpose === 'register' ? name : account?.name,
          passwordSalt,
          passwordHash,
          account: purpose === 'reset-password' ? account : undefined,
        });
        challenges[challengeKey] = created.record;
        return { skipSend: false, code: created.code, sentAt: created.sentAt, name: created.record.name };
      });
      if (prep.status) fail(prep.status, prep.error);

      if (!prep.skipSend) {
        const mail = await sendOtpEmail({ email, code: prep.code, purpose, name: prep.name });
        if (!mail.ok) {
          await updateWorkspaceStore((store) => {
            if (store.otpChallenges?.[challengeKey]?.sentAt === prep.sentAt) {
              delete store.otpChallenges[challengeKey];
            }
          });
          if (purpose !== 'reset-password') fail(mail.status || 502, mail.error || 'Could not send verification email.');
        }
      }

      return {
        status: 200,
        headers: buildResponseHeaders(),
        body: {
          ok: true,
          cooldownSeconds: Math.ceil(OTP_COOLDOWN_MS / 1000),
          message: {
            register: 'Verification code sent. Check your inbox and enter the 6-digit code.',
            'sign-in': 'If an active account matches that email, a 6-digit sign-in code has been sent.',
            'reset-password': 'If an active account matches that email, check your inbox for a 6-digit reset code.',
          }[purpose],
        },
      };
    }

    if (method === 'POST' && action === 'auth-otp-verify') {
      const { purpose } = input;
      if (!otpPurposes.has(purpose)) fail(400, 'Choose a valid verification action.');
      const email = emailField(input);
      const code = field(input, 'code', 12).replace(/\s+/g, '');
      if (!/^\d{6}$/.test(code)) fail(400, 'Enter the 6-digit verification code from your email.');
      const resetSalt = purpose === 'reset-password' ? randomBytes(16).toString('hex') : null;
      const resetHash = resetSalt ? (await derive(validatePassword(input.password, 8), resetSalt, 64)).toString('hex') : null;

      const ipKey = digestOf(remoteAddress || 'unknown');
      const challengeKey = otpChallengeKey(purpose, email);
      const outcome = await updateWorkspaceStore((store) => {
        const now = Date.now();
        const challenges = store.otpChallenges ??= {};
        pruneExpired(store.loginAttempts, now);
        pruneExpired(challenges, now);

        const attempt = store.loginAttempts[ipKey] ??= { count: 0, expires: now + attemptWindow };
        if (attempt.count >= 10) return { status: 429, error: 'Too many verification attempts. Try again later.' };
        attempt.count++;

        const challenge = challenges[challengeKey];
        if (!challenge || challenge.purpose !== purpose || challenge.expires <= now) {
          return { status: 401, error: 'The verification code is invalid or expired. Request a new code.' };
        }
        if (!verifyOtpCode(challenge, code)) {
          challenge.attempts = (challenge.attempts || 0) + 1;
          if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
            delete challenges[challengeKey];
            return { status: 429, error: 'Too many incorrect codes. Request a new verification code.' };
          }
          return { status: 401, error: 'Incorrect verification code. Check your email and try again.' };
        }

        delete challenges[challengeKey];
        let account = store.accounts.find((record) => record.username === email);
        if (purpose === 'register') {
          if (account) return { status: 409, error: 'An account already uses this email. Sign in instead.' };
          account = {
            id: randomUUID(),
            role: 'user',
            username: email,
            name: challenge.name,
            salt: challenge.passwordSalt,
            hash: challenge.passwordHash,
          };
          store.accounts.push(account);
        } else if (!account || account.disabled) {
          return { status: 401, error: 'No active account matches this email.' };
        }

        if (resetSalt) {
          if (challenge.accountId !== account.id || challenge.credentialHash !== account.hash) {
            return { status: 401, error: 'The verification code is invalid or expired. Request a new code.' };
          }
          replaceAccountPassword(store, account, resetSalt, resetHash);
          return { passwordReset: true };
        }

        return { session: createSessionForAccount(store, account, previousKey, ipKey) };
      });
      if (outcome.status) fail(outcome.status, outcome.error);

      if (outcome.passwordReset) {
        return { status: 200, headers: buildResponseHeaders(), body: { ok: true } };
      }
      metric('opencrow.auth.session_created', 1, { method: purpose === 'register' ? 'otp_register' : 'otp_signin' });
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue(outcome.session.token, sessionDuration / 1000, isHttps) }),
        body: outcome.session.workspace,
      };
    }

    if (method === 'GET' && action === 'workspace') {
      const store = await loadWorkspaceStore();
      const body = snapshot(store, sessionAccount(store, previousKey));
      return { status: 200, headers: buildResponseHeaders(), body };
    }
    if (method !== 'POST') fail(404, 'Unknown endpoint.');
    if (action === 'sign-out') {
      const settings = previousKey
        ? await updateWorkspaceStore((store) => { delete store.sessions[previousKey]; return store.settings; })
        : (await loadWorkspaceStore()).settings;
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue('', 0, isHttps) }),
        body: signedOutSnapshot(settings),
      };
    }
    if (!previousKey) fail(401, 'Sign in to continue.');

    if (action === 'password-change') {
      const currentPassword = validatePassword(input.currentPassword);
      const newPassword = validatePassword(input.newPassword, 8);
      if (currentPassword === newPassword) fail(400, 'Choose a password different from your current one.');
      const credentials = await verifyCurrentPassword(previousKey, currentPassword);
      const salt = randomBytes(16).toString('hex');
      const hash = (await derive(newPassword, salt, 64)).toString('hex');
      const ipKey = digestOf(remoteAddress || 'unknown');
      const session = await updateWorkspaceStore((store) => {
        const account = sessionAccount(store, previousKey);
        if (!account || account.id !== credentials.id || account.hash !== credentials.hash) fail(401, 'Sign in to continue.');
        replaceAccountPassword(store, account, salt, hash);
        return createSessionForAccount(store, account, previousKey, ipKey);
      });
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue(session.token, sessionDuration / 1000, isHttps) }),
        body: { workspace: session.workspace, result: { ok: true } },
      };
    }

    if (action === 'account-delete') {
      if (input.confirmation !== 'DELETE') fail(400, 'Type DELETE to confirm account deletion.');
      const credentials = await verifyCurrentPassword(previousKey, validatePassword(input.currentPassword));
      const settings = await updateWorkspaceStore((store) => {
        const account = sessionAccount(store, previousKey);
        if (!account || account.id !== credentials.id || account.hash !== credentials.hash) fail(401, 'Sign in to continue.');
        deleteOwnAccount(store, account);
        return store.settings;
      });
      return {
        status: 200,
        headers: buildResponseHeaders({ 'Set-Cookie': cookieHeaderValue('', 0, isHttps) }),
        body: { workspace: signedOutSnapshot(settings), result: { ok: true } },
      };
    }

    if (action === 'practice-run') {
      const prepared = await updateWorkspaceStore((store) => {
        const account = sessionAccount(store, previousKey);
        if (!account) fail(401, 'Sign in to continue.');
        const job = preparePracticeRun(input, { fail, field });
        const preferences = store.preferences[account.id] ??= {};
        const now = Date.now();
        const quota = preferences.compilerQuota?.expires > now
          ? preferences.compilerQuota : { count: 0, expires: now + 60000 };
        if (quota.count >= 5) {
          fail(429, 'The compiler allows five runs per minute.', {
            'Retry-After': String(Math.ceil((quota.expires - now) / 1000)),
          });
        }
        preferences.compilerQuota = { ...quota, count: quota.count + 1 };
        return job;
      });
      return { status: 200, headers: buildResponseHeaders(), body: await runPracticeCompiler(prepared) };
    }

    const body = await updateWorkspaceStore((store) => {
      const account = sessionAccount(store, previousKey);
      if (!account) fail(401, 'Sign in to continue.');
      const result = writeAction(action, store, account, input);
      return { workspace: snapshot(store, sessionAccount(store, previousKey)), result };
    });
    let responseBody = body;
    if (action === 'hackathon' && body.result?.mail) {
      const target = body.result.mail;
      const outcome = await deliverHackathonEmail(target);
      responseBody = await updateWorkspaceStore((store) => {
        finishHackathonEmail(store, target, outcome);
        return { workspace: snapshot(store, sessionAccount(store, previousKey)), result: null };
      });
      if (input.operation === 'send-email' && outcome !== 'accepted') {
        fail(502, outcome === 'rejected' ? 'The email provider rejected this batch. Check the sender configuration.' : 'Delivery could not be confirmed. Retry the batch from this event.');
      }
    }
    if (action === 'hackathon' && body.result?.evaluation) {
      const target = body.result.evaluation;
      const evaluation = await evaluateRepository(target);
      responseBody = await updateWorkspaceStore((store) => {
        const event = store.hackathons.find((item) => item.id === target.eventId);
        const submission = event?.teams.find((item) => item.id === target.teamId)?.submission;
        if (submission?.evaluationRequest === target.requestId) {
          submission.evaluation = evaluation;
          delete submission.evaluationRequest;
        }
        return { workspace: snapshot(store, sessionAccount(store, previousKey)), result: null };
      });
    }
    const headers = responseBody.workspace.user ? {} : { 'Set-Cookie': cookieHeaderValue('', 0, isHttps) };
    return { status: 200, headers: buildResponseHeaders(headers), body: responseBody };
  } catch (error) {
    if (!error.status) console.error(error);
    return {
      status: error.status || 500,
      headers: buildResponseHeaders(error.headers),
      body: { error: error.status ? error.message : 'OpenCrow could not complete the request.' },
    };
  }
}
