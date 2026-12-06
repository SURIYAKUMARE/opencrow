import { readStore, seedCloudAccounts } from './store.mjs';
import { isAdministrator } from './account-roles.mjs';

try {
  const { accounts } = readStore();
  if (!accounts.some((account) => isAdministrator(account.role) && !account.disabled)) {
    throw new Error('Configure an active local administrator before seeding production.');
  }
  const created = await seedCloudAccounts(accounts.map(({ id, role, username, name, salt, hash, disabled, envSlot }) => (
    { id, role, username, name, salt, hash, disabled, envSlot }
  )));
  console.log(created ? 'Provisioned local accounts in private storage.' : 'The cloud workspace already exists. Its data was preserved.');
} catch (error) {
  console.error('Account provisioning failed:', error.message);
  process.exitCode = 1;
}
