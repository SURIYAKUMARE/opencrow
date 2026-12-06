import { Copy, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { accountRoleLabels, isAdministrator, usePortal } from '../context/PortalContext';
import type { AccountRole, ManagedUser, NewAccountCredentials } from '../context/PortalContext';

const inputClass = 'oc-field w-full px-3 py-2 text-sm';
const labelClass = 'grid gap-1 text-sm font-semibold';

function RoleOptions({ superAdmin }: { superAdmin: boolean }) {
  return (
    <>
      <option value="user">User</option>
      {superAdmin && <option value="admin">Administrator</option>}
      {superAdmin && <option value="superadmin">Super Admin</option>}
    </>
  );
}

function AccountRow({ account, current, superAdmin, lastSuperAdmin }: {
  account: ManagedUser; current: boolean; superAdmin: boolean; lastSuperAdmin: boolean;
}) {
  const { updateUserAccess } = usePortal();
  const [role, setRole] = useState(account.role);
  const [busy, setBusy] = useState(false);
  const protectedAdmin = !superAdmin && isAdministrator(account.role);
  const canEdit = !protectedAdmin && !lastSuperAdmin;

  async function update(change: { role: AccountRole } | { disabled: boolean }) {
    setBusy(true);
    try { await updateUserAccess(account.id, change); }
    finally { setBusy(false); }
  }

  return (
    <li className="grid gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <strong className="cc-heading break-words">{account.name}</strong>
          {current && <span className="text-xs cc-muted">(you)</span>}
          <span className="oc-category-tag">{accountRoleLabels[account.role]}</span>
          <span className="oc-category-tag">{account.disabled ? 'Disabled' : 'Active'}</span>
        </div>
        <p className="break-all text-sm cc-muted">{account.username}</p>
        {lastSuperAdmin && <p className="mt-1 text-xs cc-muted">Last active Super Admin</p>}
        {protectedAdmin && <p className="mt-1 text-xs cc-muted">Managed by Super Admins</p>}
      </div>
      {canEdit && <div className="flex flex-wrap items-center gap-2">
        <form className="flex flex-wrap gap-2" onSubmit={(event) => {
          event.preventDefault();
          if (!busy && role !== account.role) void update({ role });
        }}>
          <select className="oc-field px-2 py-2 text-sm" aria-label={'Role for ' + account.username}
            disabled={busy} value={role} onChange={(event) => setRole(event.target.value as AccountRole)}>
            <RoleOptions superAdmin={superAdmin} />
          </select>
          <button className="oc-secondary-button" disabled={busy || role === account.role}
            aria-label={'Save role for ' + account.username}>Save role</button>
        </form>
        <button type="button" className="oc-secondary-button" disabled={busy}
          aria-label={(account.disabled ? 'Re-enable ' : 'Disable ') + account.username}
          onClick={() => void update({ disabled: !account.disabled })}>
          {account.disabled ? 'Re-enable' : 'Disable'}
        </button>
      </div>}
    </li>
  );
}

export function UserManagement() {
  const { users, user, createUser } = usePortal();
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [credentials, setCredentials] = useState<NewAccountCredentials | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleUsers = users.filter((account) => [account.name, account.username].some((value) => value.toLowerCase().includes(normalizedQuery)));
  const superAdmin = user?.role === 'superadmin';
  const activeSuperAdmins = users.filter((account) => account.role === 'superadmin' && !account.disabled).length;

  async function addAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const selectedRole = data.get('role');
    const role = superAdmin && (selectedRole === 'admin' || selectedRole === 'superadmin') ? selectedRole : 'user';
    setCreating(true);
    try {
      const created = await createUser({
        name: String(data.get('name')),
        username: String(data.get('username')),
        role,
        password: String(data.get('password') ?? ''),
      });
      if (created) {
        form.reset();
        setCopyStatus('');
        setPasswordVisible(false);
        setCredentials(created);
      }
    } finally {
      setCreating(false);
    }
  }

  async function copyPassword() {
    if (!credentials?.password) return;
    try {
      await navigator.clipboard.writeText(credentials.password);
      setCopyStatus('Password copied.');
    } catch {
      setCopyStatus('Select and copy the password from the field.');
    }
  }

  return (
    <section id="admin-users" className="oc-panel mb-4 scroll-mt-24" aria-labelledby="admin-users-heading">
      <header className="oc-panel-header">
        <div>
          <h2 id="admin-users-heading">User management</h2>
          <p>{superAdmin ? 'Manage users and administrators. Changes to roles or access end the account’s current sessions.' : 'Add and manage member accounts. Super Admins manage administrator access.'}</p>
        </div>
      </header>
      <div className="grid gap-5 p-4 xl:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)]">
        <div>
          {credentials ? (
            <div className="grid gap-3 rounded-lg border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-4">
              <h3 className="cc-heading font-semibold" role="status">Account created for {credentials.username}</h3>
              {credentials.password ? (
                <>
                  <p className="text-sm cc-muted">Copy the generated password and share it privately. It is shown only once.</p>
                  <label className={labelClass}>Generated password
                    <input className={inputClass + ' font-mono'} readOnly value={credentials.password} onFocus={(event) => event.currentTarget.select()} />
                  </label>
                </>
              ) : <p className="text-sm cc-muted">The account is ready to sign in with the password you set.</p>}
              <div className="flex flex-wrap gap-2">
                {credentials.password && <button type="button" className="oc-secondary-button" onClick={() => void copyPassword()}><Copy size={15} aria-hidden="true" /> Copy password</button>}
                <button type="button" className="oc-secondary-button" onClick={() => setCredentials(null)}>Done</button>
              </div>
              {copyStatus && <p className="text-sm cc-muted" role="status">{copyStatus}</p>}
            </div>
          ) : (
            <form className="grid gap-3" onSubmit={addAccount}>
              <h3 className="cc-heading font-semibold">Add an account</h3>
              <label className={labelClass}>Display name
                <input className={inputClass} name="name" required maxLength={100} autoComplete="off" />
              </label>
              <label className={labelClass}>Email or username
                <input className={inputClass} name="username" required minLength={2} maxLength={80} autoComplete="off" autoCapitalize="none" spellCheck={false} />
              </label>
              <label className={labelClass}>New account role
                <select className={inputClass} name="role" defaultValue="user"><RoleOptions superAdmin={superAdmin} /></select>
              </label>
              <div className={labelClass}>
                <label htmlFor="new-account-password">Initial password (optional)</label>
                <div className="flex items-stretch gap-2">
                  <input id="new-account-password" className={inputClass + ' min-w-0'} name="password"
                    type={passwordVisible ? 'text' : 'password'} minLength={8} maxLength={1024}
                    autoComplete="new-password" aria-describedby="new-account-password-hint" />
                  <button className="oc-secondary-button shrink-0" type="button"
                    aria-label={passwordVisible ? 'Hide initial password' : 'Show initial password'}
                    onClick={() => setPasswordVisible((visible) => !visible)}>
                    {passwordVisible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
                <p id="new-account-password-hint" className="text-xs font-normal cc-muted">
                  Use at least 8 characters, or leave blank to generate a password.
                </p>
              </div>
              <button className="oc-dashboard-primary justify-self-start" disabled={creating}>
                <UserPlus size={17} aria-hidden="true" /> {creating ? 'Creating account…' : 'Create account'}
              </button>
            </form>
          )}
        </div>
        <div>
          <label className={labelClass}>Search accounts
            <input className={inputClass} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or username" />
          </label>
          <p className="mt-2 text-sm cc-muted" role="status">{visibleUsers.length} of {users.length} accounts</p>
          <ul className="mt-1 divide-y divide-[var(--borderColor)]">
            {visibleUsers.map((account) => (
              <AccountRow key={account.id + ':' + account.role} account={account} current={user?.id === account.id}
                superAdmin={superAdmin}
                lastSuperAdmin={activeSuperAdmins === 1 && account.role === 'superadmin' && !account.disabled} />
            ))}
          </ul>
          {visibleUsers.length === 0 && <p className="mt-3 text-sm cc-muted">No accounts match your search.</p>}
        </div>
      </div>
    </section>
  );
}
