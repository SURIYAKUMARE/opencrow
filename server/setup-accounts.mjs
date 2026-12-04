import { randomBytes } from 'node:crypto';
import { createAccount, readStore, saveStore } from './store.mjs';

const store = readStore();
if (store.accounts.length) {
  console.error('Accounts already exist. Existing credentials and content were left intact.');
  process.exitCode = 1;
} else {
  const credentials = [
    { role: 'admin', username: 'admin', name: 'Administrator' },
    { role: 'user', username: 'user', name: 'Community member' },
  ].map((account) => ({ ...account, password: randomBytes(24).toString('base64url') }));

  store.accounts = credentials.map(({ role, username, name, password }) => createAccount(role, username, name, password));
  saveStore(store);
  console.log('Store these passwords securely. They are shown once.');
  for (const { username, password } of credentials) console.log(username + '  ' + password);
}
