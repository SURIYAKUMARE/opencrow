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
  return <ProfileForm key={user.id} profile={{ name: user.name, title, location, bio }} />;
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
    <div className="oc-workspace-page">
      <PageHeading title="Edit profile" description="Choose how your name and details appear to signed-in OpenCrow members." />
      <form className="oc-panel max-w-2xl p-4 sm:p-6" onSubmit={save} aria-busy={busy}>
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
    </div>
  );
}
