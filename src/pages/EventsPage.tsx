import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock, MapPin, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading } from '../components/PageHeading';
import { EmptyState } from '../components/EmptyState';
import { SourceCards } from '../components/SourceCards';
import { isAdministrator, useCatalog, usePortal } from '../context/PortalContext';
import { sessionDate } from '../data/community-events';
import type { CommunityEvent } from '../types/community-event';

const filters = ['All sessions', 'Workshops', 'Events', 'My RSVPs'] as const;
type Filter = typeof filters[number];

function SessionCard({ event }: { event: CommunityEvent }) {
  const { eventAction } = usePortal();
  const [busy, setBusy] = useState(false);
  const finished = event.startsAt && Date.parse(event.endsAt || event.startsAt) <= Date.now();
  const hasStarted = event.startsAt && Date.parse(event.startsAt) <= Date.now();
  return (
    <li id={event.id} className="oc-session-card oc-panel">
      <div className="oc-session-body">
        <div className="flex items-center gap-2">
          <span className="oc-session-icon"><CalendarDays size={20} aria-hidden="true" /></span>
          <span className="oc-category-tag">{event.kind}</span>
          {event.registered && <span className="oc-category-tag">RSVP confirmed</span>}
        </div>
        <h2>{event.title}</h2>
        <p className="text-sm font-semibold cc-muted">{event.organizer}</p>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{event.description}</p>
        <dl className="oc-session-meta">
          <div><dt><Clock size={16} aria-hidden="true" /><span className="sr-only">Schedule</span></dt><dd>{sessionDate(event)}</dd></div>
          <div><dt><MapPin size={16} aria-hidden="true" /><span className="sr-only">Location and format</span></dt><dd>{event.format}{event.location && ' · ' + event.location}</dd></div>
        </dl>
      </div>
      <div className="oc-session-actions">
        {event.registrationUrl ? <a className="oc-secondary-button" href={event.registrationUrl} target="_blank" rel="noreferrer">
          Organizer details <ArrowUpRight size={15} aria-hidden="true" />
        </a> : event.registered || !hasStarted ? (
          <button type="button" className={event.registered ? 'oc-secondary-button' : 'oc-dashboard-primary'} disabled={busy}
            onClick={async () => {
              setBusy(true);
              try { await eventAction('rsvp', { id: event.id, registered: !event.registered }, event.registered ? 'RSVP cancelled' : 'RSVP confirmed'); }
              finally { setBusy(false); }
            }}>{event.registered ? 'Cancel RSVP' : 'RSVP'}</button>
        ) : <span className="text-sm cc-muted">{finished ? 'Session ended' : 'Registration closed'}</span>}
      </div>
    </li>
  );
}

export function EventsPage() {
  const { user, communityEvents } = usePortal();
  const organizers = useCatalog('events');
  const [filter, setFilter] = useState<Filter>('All sessions');
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const sessions = communityEvents.filter((event) => event.published &&
    (filter === 'All sessions' || (filter === 'Workshops' && event.kind === 'Workshop') ||
      (filter === 'Events' && event.kind === 'Event') || (filter === 'My RSVPs' && event.registered)) &&
    [event.title, event.organizer, event.description, event.location].some((value) => value.toLowerCase().includes(term)))
    .sort((a, b) => {
      const now = Date.now();
      const past = (event: CommunityEvent) => Number(Date.parse(event.endsAt || event.startsAt) <= now);
      return past(a) - past(b) || (Date.parse(a.startsAt) || Infinity) - (Date.parse(b.startsAt) || Infinity) || a.title.localeCompare(b.title);
    });
  return (
    <div className="oc-workspace-page">
      <div className="oc-dashboard-intro">
        <PageHeading title="Workshops & events" description="Find hands-on AI sessions, community conferences, and ways to build with others.">
          <Link className="oc-dashboard-secondary" to="/hackathons">Explore hackathons <ArrowRight size={16} aria-hidden="true" /></Link>
          {isAdministrator(user?.role) && <Link className="oc-dashboard-primary" to="/admin#admin-events">Manage sessions</Link>}
        </PageHeading>
      </div>
      <div className="oc-toolbar oc-event-toolbar">
        <div className="flex flex-wrap gap-2" aria-label="Filter sessions">
          {filters.map((item) => <button key={item} type="button" className="oc-chip-button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
            {item === 'My RSVPs' && <Users size={15} aria-hidden="true" />}{item}
          </button>)}
        </div>
        <label className="flex min-w-0 items-center gap-2"><Search size={18} aria-hidden="true" className="cc-muted" />
          <span className="sr-only">Search sessions</span><input className="oc-field px-3 py-2 text-sm" type="search" value={query} placeholder="Search sessions" onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <p className="oc-result-note" role="status">{sessions.length} {sessions.length === 1 ? 'listing' : 'listings'}</p>
      {sessions.length ? <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{sessions.map((event) => <SessionCard key={event.id} event={event} />)}</ul> :
        <EmptyState icon={CalendarDays} title={filter === 'My RSVPs' && !term ? 'No RSVPs yet' : 'No matching sessions'}>
          <button className="oc-secondary-button" type="button" onClick={() => { setFilter('All sessions'); setQuery(''); }}>Show all sessions</button>
        </EmptyState>}
      {organizers.length > 0 && <section className="mt-8" aria-labelledby="event-organizers">
        <h2 id="event-organizers" className="mb-3 text-xl font-semibold cc-heading">More organizer calendars</h2>
        <SourceCards resources={organizers} action="Visit organizer" />
      </section>}
    </div>
  );
}
