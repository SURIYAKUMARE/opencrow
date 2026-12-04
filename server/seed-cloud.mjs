import { readStore, seedCloudAccounts } from './store.mjs';

try {
  const { accounts } = readStore();
  if (accounts.length !== 2 || !['admin', 'user'].every((role) => accounts.some((account) => account.role === role))) {
    throw new Error('Configure the local admin and user accounts before seeding production.');
  }
  const created = await seedCloudAccounts(accounts.map(({ id, role, username, name, salt, hash }) => ({ id, role, username, name, salt, hash })));
  console.log(created ? 'Provisioned both accounts in private storage.' : 'The cloud workspace already exists. Its data was preserved.');
} catch (error) {
  console.error('Account provisioning failed:', error.message);
  process.exitCode = 1;
}
