import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const directory = resolve(process.env.OPENCROW_DATA_DIR || '.opencrow');
const filename = resolve(directory, 'workspace.json');

export function readStore() {
  if (!existsSync(filename)) return { accounts: [], posts: [], threads: [], ideas: [], preferences: {}, inquiries: [] };
  return JSON.parse(readFileSync(filename, 'utf8'));
}

export function saveStore(store) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const pending = filename + '.pending';
  writeFileSync(pending, JSON.stringify(store, null, 2), { mode: 0o600 });
  renameSync(pending, filename);
}

export function createAccount(role, username, name, password) {
  const salt = randomBytes(16).toString('hex');
  return {
    id: randomUUID(), role, username, name, salt,
    hash: scryptSync(password, salt, 64).toString('hex'),
  };
}
