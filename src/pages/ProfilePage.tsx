import { useState } from 'react';
import type { FormEvent } from 'react';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import type { ProfileDetails } from '../context/PortalContext';

const fieldClass = 'oc-field w-full px-3 py-2 text-base font-normal';

export function ProfilePage() {
  const { user, authors } = usePortal();
  if (!user) return null;

  const { title = '', location = '', bio = '' } = authors[user.id] ?? {};
  return (
    <div className="oc-workspace-page">
      <PageHeading title="Edit profile" description="Update your profile details or change your sign-in password." />
      <div key={user.id} className="grid max-w-2xl gap-5">
        <ProfileForm profile={{ name: user.name, title, location, bio }} />
        <PasswordForm />
        <DeleteAccountSection />
      </div>
    </div>
  );
}

function ProfileForm({ profile }: { profile: ProfileDetails }) {
  const { updateProfile } = usePortal();
  const [draft, setDraft] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const changed = draft.name.trim() !== profile.name || draft.title.trim() !== profile.title
    || draft.location.trim() !== profile.location || draft.bio.trim() !== profile.bio;

  function change(field: keyof ProfileDetails, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setSaved(false);
    setError('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !changed || !draft.name.trim()) return;
    setBusy(true);
    setError('');
    try {
      setDraft(await updateProfile(draft));
      setSaved(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save your profile.');
    } finally {
      setBusy(false);
    }
  }

  return (
      <form className="oc-panel p-4 sm:p-6" onSubmit={save} aria-busy={busy}>
        <fieldset className="grid min-w-0 gap-4" disabled={busy}>
          <label className="grid gap-1.5 text-sm font-semibold">
            Display name
            <input name="name" className={fieldClass} autoComplete="nickname" maxLength={100}
              required value={draft.name} onChange={(event) => change('name', event.target.value)} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
              Title (optional)
              <input name="title" className={fieldClass} autoComplete="organization-title" maxLength={80}
                value={draft.title} onChange={(event) => change('title', event.target.value)} />
            </label>
            <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
              Location (optional)
              <input name="location" className={fieldClass} maxLength={80}
                value={draft.location} onChange={(event) => change('location', event.target.value)} />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold">
            Bio (optional)
            <textarea name="bio" className={fieldClass} rows={4} maxLength={400}
              value={draft.bio} onChange={(event) => change('bio', event.target.value)} />
          </label>
          {error && <p className="text-sm font-medium text-[var(--oc-accent)]" role="alert">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button className="oc-dashboard-primary" type="submit" disabled={!changed || !draft.name.trim()}>
              {busy ? 'Saving…' : 'Save changes'}
            </button>
            {saved && <p className="cc-muted text-sm" role="status">Profile saved.</p>}
          </div>
        </fieldset>
      </form>
  );
}

function PasswordForm() {
  const { changePassword } = usePortal();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const currentPassword = String(fields.get('currentPassword') ?? '');
    const newPassword = String(fields.get('newPassword') ?? '');
    setSaved(false);
    if (newPassword !== fields.get('confirmPassword')) {
      setError('The new passwords do not match.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await changePassword({ currentPassword, newPassword });
      form.reset();
      setSaved(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not change your password.');
    } finally {
      setBusy(false);
    }
  }

  const labelClass = 'grid gap-1.5 text-sm font-semibold';
  return (
    <section className="oc-panel p-4 sm:p-6" aria-labelledby="change-password-heading">
      <h2 id="change-password-heading" className="cc-heading text-xl font-bold">Change password</h2>
      <p className="cc-muted mb-4 mt-1 text-sm">Changing your password signs you out on other devices.</p>
      <form onSubmit={save} aria-busy={busy} onChange={() => { setError(''); setSaved(false); }}>
        <fieldset className="grid min-w-0 gap-4" disabled={busy}>
          <label className={labelClass}>
            Current password
            <input className={fieldClass} name="currentPassword" type="password" autoComplete="current-password" required maxLength={1024} />
          </label>
          <label className={labelClass}>
            New password (at least 8 characters)
            <input className={fieldClass} name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={1024} />
          </label>
          <label className={labelClass}>
            Confirm new password
            <input className={fieldClass} name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={1024} />
          </label>
          <button className="oc-dashboard-primary justify-self-start" type="submit">
            {busy ? 'Updating…' : 'Update password'}
          </button>
          {error && <p className="text-sm font-medium text-[var(--oc-accent)]" role="alert">{error}</p>}
          {saved && <p className="cc-muted text-sm" role="status">Password updated.</p>}
        </fieldset>
      </form>
    </section>
  );
}

function DeleteAccountSection() {
  const { deleteAccount, showToast } = usePortal();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || confirmation !== 'DELETE') return;
    const passwordInput = new FormData(event.currentTarget).get('currentPassword');
    setBusy(true);
    setError('');
    try {
      await deleteAccount({ currentPassword: String(passwordInput ?? ''), confirmation });
      showToast('Your account was deleted.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not delete your account.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="oc-panel p-4 sm:p-6" aria-labelledby="delete-account-heading">
      <h2 id="delete-account-heading" className="cc-heading text-xl font-bold">Delete account</h2>
      <p className="cc-muted mb-4 mt-1 text-sm">
        Permanently remove your profile and sign-in access. Community contributions may remain.
      </p>
      {!open ? (
        <button className="oc-secondary-button !text-[var(--oc-danger)]" type="button" onClick={() => setOpen(true)}>
          Delete my account
        </button>
      ) : (
        <form onSubmit={remove} aria-busy={busy} onChange={() => setError('')}>
          <fieldset className="grid min-w-0 gap-4" disabled={busy}>
            <label className="grid gap-1.5 text-sm font-semibold">
              Current password
              <input className={fieldClass} name="currentPassword" type="password" autoComplete="current-password"
                required maxLength={1024} />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Type DELETE to confirm
              <input className={fieldClass} name="confirmation" value={confirmation} autoComplete="off" maxLength={6}
                required onChange={(event) => setConfirmation(event.target.value)} />
            </label>
            {error && <p className="text-sm font-medium text-[var(--oc-danger)]" role="alert">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <button className="oc-secondary-button !text-[var(--oc-danger)]" type="submit" disabled={confirmation !== 'DELETE'}>
                {busy ? 'Deleting…' : 'Permanently delete account'}
              </button>
              <button className="oc-secondary-button" type="button" onClick={() => {
                setOpen(false);
                setConfirmation('');
                setError('');
              }}>Cancel</button>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}
