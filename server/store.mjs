import { createHash, createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BlobPreconditionFailedError, get, list, put } from '@vercel/blob';

const directory = resolve(process.env.OPENCROW_DATA_DIR || '.opencrow');
const filename = resolve(directory, 'workspace.json');
const blobPath = 'opencrow/workspace.json';

function emptyStore() {
  return { accounts: [], deletedBootstrapAccounts: [], posts: [], threads: [], ideas: [], preferences: {}, inquiries: [], sessions: {}, loginAttempts: {}, otpChallenges: {}, catalog: [], hiddenCatalogIds: [], settings: {}, hackathons: [], communityEvents: [] };
}

function normalizeStore(value) {
  return { ...emptyStore(), ...value };
}

export function readStore() {
  if (!existsSync(filename)) return emptyStore();
  return normalizeStore(JSON.parse(readFileSync(filename, 'utf8')));
}

export function saveStore(store) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const pending = filename + '.pending';
  writeFileSync(pending, JSON.stringify(store, null, 2), { mode: 0o600 });
  renameSync(pending, filename);
}

export function createAccount(role, username, name, password) {
  const salt = randomBytes(16).toString('hex');
  return { id: randomUUID(), role, username, name, salt, hash: scryptSync(password, salt, 64).toString('hex') };
}

function accountFingerprint(salt, username, name, password) {
  return createHmac('sha256', salt).update(`${username}\0${name}\0${password}`).digest('hex');
}

export function bootstrapAccountKey(slot, username) {
  return slot + ':' + createHash('sha256').update(username).digest('hex');
}

export function syncEnvAccounts(store) {
  const specs = [
    {
      role: 'admin',
      username: process.env.OPENCROW_ADMIN_USERNAME,
      password: process.env.OPENCROW_ADMIN_PASSWORD,
      name: process.env.OPENCROW_ADMIN_NAME || 'Administrator',
    },
    {
      role: 'user',
      username: process.env.OPENCROW_USER_USERNAME,
      password: process.env.OPENCROW_USER_PASSWORD,
      name: process.env.OPENCROW_USER_NAME || 'Community member',
    },
  ];

  let changed = false;
  for (const spec of specs) {
    const username = typeof spec.username === 'string' ? spec.username.trim().toLowerCase() : '';
    const password = typeof spec.password === 'string' ? spec.password : '';
    const name = typeof spec.name === 'string' && spec.name.trim() ? spec.name.trim() : spec.role;
    if (!username || !password) continue;
    if (store.deletedBootstrapAccounts?.includes(bootstrapAccountKey(spec.role, username))) continue;

    const configured = store.accounts.find((record) => record.envSlot === spec.role);
    const usernameOwner = store.accounts.find((record) => record.username === username);
    if (usernameOwner && usernameOwner !== configured && (configured || usernameOwner.envSlot)) continue;
    let account = configured || usernameOwner
      || store.accounts.find((record) => !record.envSlot && record.role === spec.role && record.username === spec.role);

    if (!account) {
      account = createAccount(spec.role, username, name, password);
      account.envSlot = spec.role;
      account.envDigest = accountFingerprint(account.salt, username, name, password);
      store.accounts.push(account);
      changed = true;
      continue;
    }

    if (!account.envSlot) {
      account.envSlot = spec.role;
      changed = true;
    }
    const expectedDigest = accountFingerprint(account.envDigestSalt ?? account.salt, username, name, password);
    if (account.envDigest === expectedDigest) continue;

    const currentMatches = typeof account.salt === 'string' && typeof account.hash === 'string'
      && account.hash.length === 128
      && timingSafeEqual(scryptSync(password, account.salt, 64), Buffer.from(account.hash, 'hex'));

    if (account.username !== username || account.name !== name || !currentMatches) {
      account.username = username;
      account.name = name;
      if (!currentMatches) {
        account.salt = randomBytes(16).toString('hex');
        account.hash = scryptSync(password, account.salt, 64).toString('hex');
      }
      changed = true;
    }
    const updatedDigest = accountFingerprint(account.salt, username, name, password);
    if (account.envDigest !== updatedDigest) {
      account.envDigest = updatedDigest;
      changed = true;
    }
    if (account.envDigestSalt) {
      delete account.envDigestSalt;
      changed = true;
    }
  }
  return changed;
}

async function readBlob() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    throw Object.assign(new Error('OpenCrow storage has not been configured.'), { status: 503 });
  }
  const { blobs } = await list({ prefix: blobPath, limit: 10 });
  const entry = blobs.find((candidate) => candidate.pathname === blobPath);
  if (!entry) return { store: emptyStore(), etag: null };
  const result = await get(entry.url, { access: 'private', useCache: false });
  if (!result) return { store: emptyStore(), etag: null };
  const store = normalizeStore(await new Response(result.stream).json());
  return { store, etag: entry.etag };
}

async function writeBlob(store, etag) {
  return put(blobPath, JSON.stringify(store), {
    access: 'private', contentType: 'application/json', addRandomSuffix: false,
    ...(etag ? { ifMatch: etag, allowOverwrite: true } : { allowOverwrite: false }),
  });
}

export async function loadWorkspaceStore() {
  if (process.env.VERCEL !== '1') {
    const store = readStore();
    if (syncEnvAccounts(store)) saveStore(store);
    return store;
  }
  const { store, etag } = await readBlob();
  if (syncEnvAccounts(store)) {
    try {
      await writeBlob(store, etag);
    } catch {
      return (await readBlob()).store;
    }
  }
  return store;
}

export async function updateWorkspaceStore(apply) {
  if (process.env.VERCEL !== '1') {
    const store = readStore();
    syncEnvAccounts(store);
    const result = apply(store);
    saveStore(store);
    return result;
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const { store, etag } = await readBlob();
    syncEnvAccounts(store);
    const result = apply(store);
    try {
      await writeBlob(store, etag);
      return result;
    } catch (error) {
      if (etag && !(error instanceof BlobPreconditionFailedError)) throw error;
      if (!etag && !(await readBlob()).etag) throw error;
    }
  }
  throw Object.assign(new Error('Workspace is busy. Try again in a moment.'), { status: 503 });
}

export async function seedCloudAccounts(accounts) {
  if ((await readBlob()).etag) return false;
  await writeBlob({ ...emptyStore(), accounts }, null);
  return true;
}
