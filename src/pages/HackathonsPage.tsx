import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Search, Trophy } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import { RepositoryReport } from '../components/RepositoryReport';
import type { Hackathon } from '../types/hackathon';
import { eventDate, eventPhase } from '../data/hackathons';

const inputClass = 'oc-field w-full px-3 py-2 text-sm';
const labelClass = 'grid gap-1 text-sm font-semibold';

function HackathonDetail({ event }: { event: Hackathon }) {
  const { hackathonAction } = usePortal();
  const [busy, setBusy] = useState(false);
  const team = event.myTeam;
  const phase = eventPhase(event);
  const canSubmit = event.published && !event.resultsPublished && Date.now() < Date.parse(event.submissionEnds);

  async function submit(e: FormEvent<HTMLFormElement>, operation: string, message: string) {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try { await hackathonAction(operation, { ...values, id: event.id }, message); }
    finally { setBusy(false); }
  }

  return (
    <div className="oc-workspace-page space-y-4">
      <Link className="oc-text-link" to="/hackathons"><ArrowLeft size={16} aria-hidden="true" /> All hackathons</Link>
      <div className="oc-dashboard-intro">
        <PageHeading title={event.title} description={event.format + ' · ' + phase} />
      </div>
      <section className="oc-panel p-5" aria-label="Hackathon details">
        <p className="whitespace-pre-wrap break-words">{event.description}</p>
        <dl className="oc-hack-summary mt-5 text-sm">
          <div><dt className="font-semibold">Registration closes</dt><dd><time dateTime={event.registrationEnds}>{eventDate(event.registrationEnds)}</time></dd></div>
          <div><dt className="font-semibold">Submissions close</dt><dd><time dateTime={event.submissionEnds}>{eventDate(event.submissionEnds)}</time></dd></div>
          <div><dt className="font-semibold">Format</dt><dd>{event.format}</dd></div>
          <div><dt className="font-semibold">Team size</dt><dd>{event.teamLimit === 1 ? 'Solo only' : '1–' + event.teamLimit + ' people'}</dd></div>
        </dl>
      </section>
      {phase === 'Registration open' && !team && (
        <section className="oc-panel grid gap-5 p-5 sm:grid-cols-2" aria-label="Registration">
          <form className="grid gap-3" onSubmit={(e) => void submit(e, 'create-team', 'Registration confirmed')}>
            <h2 className="font-semibold">{event.teamLimit === 1 ? 'Register solo' : 'Start a team or enter solo'}</h2>
            <label className={labelClass}>{event.teamLimit === 1 ? 'Entry name' : 'Team name'}<input className={inputClass} maxLength={80} name="name" required /></label>
            <button className="oc-dashboard-primary justify-self-start" disabled={busy}>Register</button>
          </form>
          {event.teamLimit > 1 && <form className="grid gap-3" onSubmit={(e) => void submit(e, 'join-team', 'Team joined')}>
            <h2 className="font-semibold">Join an existing team</h2>
            <label className={labelClass}>Invite code<input className={inputClass} name="inviteCode" maxLength={16} autoCapitalize="none" spellCheck={false} required /></label>
            <button className="oc-secondary-button justify-self-start" disabled={busy}>Join team</button>
          </form>}
        </section>
      )}
      {team && <section className="oc-panel space-y-4 p-5" aria-labelledby="hack-team">
        <h2 id="hack-team" className="font-semibold">{team.name}</h2>
        <p className="text-sm cc-muted">Members · {team.members.join(', ')}</p>
        {team.inviteCode && event.teamLimit > team.members.length && phase === 'Registration open' && (
          <p className="text-sm">Share this invite code with your teammates <strong className="font-mono">{team.inviteCode}</strong></p>
        )}
        {team.captain && canSubmit ? (
          <form className="grid max-w-xl gap-3" onSubmit={(e) => void submit(e, 'submit', 'Project saved')}>
            <h3 className="font-semibold">{team.submission ? 'Edit your submission' : 'Submit your project'}</h3>
            <label className={labelClass}>Project title<input className={inputClass} name="title" maxLength={160} defaultValue={team.submission?.title} required /></label>
            <label className={labelClass}>Project summary<textarea className={inputClass} name="summary" rows={4} maxLength={3000} defaultValue={team.submission?.summary} required /></label>
            <label className={labelClass}>Project HTTPS link<input className={inputClass} name="url" type="url" maxLength={2000} defaultValue={team.submission?.url} required /></label>
            <label className={labelClass}>Public GitHub repository (optional)
              <input className={inputClass} name="repository" type="url" maxLength={250} defaultValue={team.submission?.repository} placeholder="https://github.com/owner/repository" />
              <span className="text-xs font-normal cc-muted">A GitHub link starts automated repository checks and records the reviewed commit.</span>
            </label>
            <button className="oc-dashboard-primary justify-self-start" disabled={busy}>Save submission</button>
          </form>
        ) : team.submission ? (
          <div className="space-y-2">
            <a className="oc-text-link" href={team.submission.url} target="_blank" rel="noreferrer">{team.submission.title}</a>
            <p className="whitespace-pre-wrap break-words text-sm">{team.submission.summary}</p>
            {team.submission.feedback && <p className="whitespace-pre-wrap break-words text-sm">Judge feedback · {team.submission.feedback}</p>}
          </div>
        ) : <p className="text-sm cc-muted">Your team has no project submission.</p>}
        {team.submission?.evaluation && <RepositoryReport evaluation={team.submission.evaluation} repository={team.submission.repository} />}
      </section>}
      {event.resultsPublished && (
        <section className="oc-panel p-5" aria-labelledby="hack-results">
          <h2 id="hack-results" className="mb-3 flex items-center gap-2 font-semibold"><Trophy size={18} aria-hidden="true" /> Leaderboard</h2>
          <ol className="divide-y divide-[var(--borderColor)]">
            {event.results.map((entry) => (
              <li key={entry.id} className="flex justify-between gap-3 py-3 text-sm">
                <div><strong>#{event.results.findIndex((result) => result.score === entry.score) + 1} · {entry.name}</strong><p>{entry.title}</p></div>
                <span className="shrink-0 font-semibold">{entry.score}/100</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

export function HackathonsPage() {
  const { id } = useParams();
  const { hackathons, user } = usePortal();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const published = hackathons.filter((event) => event.published);
  if (id) {
    const event = hackathons.find((item) => item.id === id);
    return event ? <HackathonDetail key={event.id} event={event} /> : (
      <div className="oc-workspace-page"><PageHeading title="Hackathon unavailable"><Link to="/hackathons" className="oc-secondary-button">All hackathons</Link></PageHeading></div>
    );
  }
  const search = query.trim().toLowerCase();
  const visible = published.filter((event) => {
    const matchesFilter = filter === 'all' || (filter === 'mine' ? event.myTeam : eventPhase(event) === filter);
    return matchesFilter && [event.title, event.description, event.format].some((value) => value.toLowerCase().includes(search));
  });
  return (
    <div className="oc-workspace-page">
      <div className="oc-dashboard-intro">
        <PageHeading title="Hackathons" description="Find an event, build solo or with a team, and submit your project.">
          {user?.role === 'admin' && <Link className="oc-dashboard-primary" to="/admin#admin-hackathons">Manage hackathons <ArrowRight size={16} aria-hidden="true" /></Link>}
        </PageHeading>
      </div>
      <div className="oc-toolbar">
        <label className="flex min-w-0 grow items-center gap-2 sm:max-w-sm">
          <Search size={18} className="shrink-0 cc-muted" aria-hidden="true" />
          <span className="sr-only">Search hackathons</span>
          <input className={inputClass} type="search" value={query} placeholder="Search hackathons" onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm">Show
          <select className="oc-field px-3 py-2" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All hackathons</option><option value="mine">My hackathons</option>
            <option>Registration open</option><option>Submissions open</option><option>Judging</option><option>Results published</option>
          </select>
        </label>
      </div>
      {visible.length ? <ul className="grid gap-4 lg:grid-cols-2">{visible.map((event) => (
        <li key={event.id} className="oc-panel oc-hack-card flex flex-col items-start gap-3 p-5">
          <span className="oc-category-tag">{eventPhase(event)} · {event.format}</span>
          <h2 className="cc-heading text-xl font-semibold">{event.title}</h2>
          <p className="cc-muted line-clamp-3 text-sm">{event.description}</p>
          <p className="text-sm">Registration deadline · {eventDate(event.registrationEnds)}</p>
          <Link className="oc-secondary-button mt-auto" to={'/hackathons/' + event.id}>
            {event.myTeam ? 'View my entry' : event.resultsPublished ? 'View results' : 'View hackathon'} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </li>
      ))}</ul> : <EmptyState icon={CalendarDays} title="No hackathons to show"
        description={search || filter !== 'all' ? 'Try a different search or filter.' : 'Published OpenCrow events will appear here.'}>
        {(search || filter !== 'all') && <button type="button" className="oc-secondary-button" onClick={() => { setQuery(''); setFilter('all'); }}>Reset filters</button>}
      </EmptyState>}
    </div>
  );
}
