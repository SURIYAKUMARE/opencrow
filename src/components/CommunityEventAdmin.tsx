import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { sessionDate } from '../data/community-events';

const field = 'oc-field w-full px-3 py-2 text-sm';
const label = 'grid gap-1 text-sm font-semibold';

function localValue(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function CommunityEventAdmin() {
  const { communityEvents, eventAction, showToast } = usePortal();
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const event = communityEvents.find((item) => item.id === selected);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const dates = { startsAt: '', endsAt: '' };
    for (const key of ['startsAt', 'endsAt'] as const) {
      if (!values[key]) continue;
      const date = new Date(String(values[key]));
      if (!Number.isFinite(+date)) { showToast('Check the session dates.'); return; }
      dates[key] = date.toISOString();
    }
    setBusy(true);
    try {
      if (await eventAction('save', { ...values, ...dates, id: event?.id, published: values.published === 'on' }, 'Session saved') && !event) {
        setVersion((value) => value + 1);
      }
    } finally { setBusy(false); }
  }

  return (
    <section id="admin-events" className="oc-panel" aria-labelledby="admin-events-heading">
      <header className="oc-panel-header"><div><h2 id="admin-events-heading">Workshops & events</h2><p>Publish sessions, add organizer listings, and review RSVPs.</p></div>
        <Link className="oc-secondary-button" to="/events">View calendar</Link>
      </header>
      <div className="grid gap-5 p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <label className={label}>Select a session
            <select className={field} value={selected} onChange={(e) => setSelected(e.target.value)} disabled={busy}>
              <option value="">Create a workshop or event</option>
              {communityEvents.map((item) => <option value={item.id} key={item.id}>{item.title} · {item.published ? 'Published' : 'Draft'}</option>)}
            </select>
          </label>
          <form key={event?.id ?? version} className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => void submit(e)}>
            <label className={label}>Title<input className={field} name="title" required maxLength={120} defaultValue={event?.title} /></label>
            <label className={label}>Organizer<input className={field} name="organizer" required maxLength={120} defaultValue={event?.organizer ?? 'OpenCrow'} /></label>
            <label className={label}>Type<select className={field} name="kind" defaultValue={event?.kind ?? 'Workshop'}><option>Workshop</option><option>Event</option></select></label>
            <label className={label}>Format<select className={field} name="format" defaultValue={event?.format ?? 'Online'}><option>Online</option><option>In person</option><option>Hybrid</option></select></label>
            <label className={label + ' sm:col-span-2'}>Description<textarea className={field} name="description" rows={4} required maxLength={4000} defaultValue={event?.description} /></label>
            <label className={label}>Starts (local time)<input className={field} name="startsAt" type="datetime-local" defaultValue={localValue(event?.startsAt)} /></label>
            <label className={label}>Ends (optional)<input className={field} name="endsAt" type="datetime-local" defaultValue={localValue(event?.endsAt)} /></label>
            <label className={label}>Venue or city<input className={field} name="location" maxLength={160} defaultValue={event?.location} /></label>
            <label className={label}>External registration URL (optional)<input className={field} type="url" name="registrationUrl" maxLength={2000} defaultValue={event?.registrationUrl} /></label>
            <p className="text-sm cc-muted sm:col-span-2">For OpenCrow RSVPs, set a start time and leave the external URL blank.</p>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input name="published" type="checkbox" defaultChecked={event?.published} /> Publish for signed-in members</label>
            <button className="oc-dashboard-primary justify-self-start" disabled={busy}>Save session</button>
          </form>
        </div>
        {event && <aside className="self-start rounded-xl border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-4">
          <h3 className="cc-heading font-semibold">{event.title}</h3>
          <p className="mt-1 text-sm cc-muted">{sessionDate(event)}</p>
          <p className="mt-3 text-sm">{event.registrationUrl ? 'Registration is handled by the organizer.' : event.registrationCount + ' OpenCrow RSVPs'}</p>
          {!!event.participants?.length && <ul className="mt-2 list-disc pl-5 text-sm">{event.participants.map((name, index) => <li key={index}>{name}</li>)}</ul>}
        </aside>}
      </div>
    </section>
  );
}
