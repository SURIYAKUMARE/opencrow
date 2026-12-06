import { randomBytes } from 'node:crypto';
import technologies from '../src/data/technologies.json' with { type: 'json' };
import { completedLearningPath } from './learning-path.mjs';

const hubNames = new Map(technologies.map(({ slug, name }) => [slug, name]));

function storedCertificates(preferences) {
  return preferences?.learningCertificates ?? [];
}

function pathKey(slugs) {
  return [...slugs].sort().join(',');
}

function publicCertificate({ name, hubs, issuedAt }) {
  return { kind: 'learning-path', name, hubs, issuedAt };
}

export function learningCertificateSnapshot(preferences, activity) {
  const slugs = completedLearningPath(preferences, activity);
  const eligible = slugs.length > 0;
  const published = storedCertificates(preferences).filter(({ revoked }) => !revoked);
  const current = eligible ? published.find((entry) => pathKey(entry.slugs) === pathKey(slugs)) : undefined;
  return {
    eligible, currentCode: current?.code ?? null,
    issued: published.map((entry) => ({ ...publicCertificate(entry), code: entry.code })).reverse(),
  };
}

export function writeLearningCertificate(preferences, name, { operation, code }, fail) {
  const entries = storedCertificates(preferences);
  if (operation === 'revoke') {
    const existing = entries.find((entry) => entry.code === code);
    if (!existing) fail(404, 'Certificate not found.');
    existing.revoked = true;
    return null;
  }
  if (operation !== 'publish') fail(400, 'Choose a certificate action.');
  const slugs = completedLearningPath(preferences);
  if (!slugs.length) fail(409, 'Finish all four activities in every hub on your path to earn a certificate.');
  const existing = entries.find((entry) => pathKey(entry.slugs) === pathKey(slugs));
  if (existing) existing.revoked = false;
  else {
    preferences.learningCertificates = [...entries, {
      code: randomBytes(24).toString('hex'), name, issuedAt: new Date().toISOString(),
      slugs, hubs: slugs.map((slug) => hubNames.get(slug)),
    }];
  }
  return null;
}

export function findLearningCertificate(store, code) {
  if (!/^[a-f0-9]{48}$/.test(code)) return null;
  for (const preferences of Object.values(store.preferences)) {
    const entry = storedCertificates(preferences).find((item) => !item.revoked && item.code === code);
    if (entry) return publicCertificate(entry);
  }
  return null;
}
