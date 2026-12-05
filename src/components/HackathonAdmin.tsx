import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { eventDate, eventPhase } from '../data/hackathons';
import type { Hackathon } from '../types/hackathon';
import { RepositoryReport } from './RepositoryReport';

const fieldClass = 'oc-field w-full px-3 py-2 text-sm';
const labelClass = 'grid gap-1 text-sm font-semibold';

function localDateTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function HackathonAdmin() {
  const { hackathons, hackathonAction, showToast } = usePortal();
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [formReset, setFormReset] = useState(0);
  const event = hackathons.find((item) => item.id === selected);
  const phase = event && eventPhase(event);
  const entries = event?.entries ?? [];
  const submissions = entries.filter((team) => team.submission);

  async function run(operation: string, values: object, message: string) {
    if (busy) return false;
    setBusy(true);
    try { return await hackathonAction(operation, { ...values, id: event?.id }, message); }
    finally { setBusy(false); }
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const registrationEnds = new Date(String(values.registrationEnds));
    const submissionEnds = new Date(String(values.submissionEnds));
    if (!Number.isFinite(+registrationEnds) || !Number.isFinite(+submissionEnds)) {
      showToast('Enter both deadlines.');
      return;
    }
    const saved = await run('save', {
      ...values, registrationEnds: registrationEnds.toISOString(), submissionEnds: submissionEnds.toISOString(),
      published: values.published === 'on', teamLimit: Number(values.teamLimit),
    }, 'Hackathon saved');
    if (saved && !event) setFormReset((key) => key + 1);
  }

  return (
    <section id="admin-hackathons" className="oc-panel mb-4 scroll-mt-24" aria-labelledby="admin-hackathons-heading">
      <header className="oc-panel-header"><div><h2 id="admin-hackathons-heading">Hackathons</h2>
        <p>Set deadlines, view registrations, judge submissions, and publish results.</p></div></header>
      <div className={event ? 'grid gap-5 p-4 lg:grid-cols-2' : 'p-4'}>
        <div className="min-w-0 max-w-4xl">
          <label className={labelClass}>Manage an event
            <select className={fieldClass} value={selected} disabled={busy} onChange={(e) => setSelected(e.target.value)}>
              <option value="">Create a hackathon</option>
              {hackathons.map((item) => <option key={item.id} value={item.id}>{item.title} · {eventPhase(item)}</option>)}
            </select>
          </label>
          {event?.resultsPublished ? (
            <p className="mt-4 text-sm cc-muted">Results published. <Link className="oc-text-link" to={'/hackathons/' + event.id}>View leaderboard</Link></p>
          ) : <form className="mt-4 grid gap-3 sm:grid-cols-2" key={event?.id ?? formReset} onSubmit={(e) => void save(e)}>
            <label className={labelClass + ' sm:col-span-2'}>Event title<input className={fieldClass} name="title" defaultValue={event?.title} maxLength={120} required /></label>
            <label className={labelClass + ' sm:col-span-2'}>Overview and rules<textarea className={fieldClass} name="description" defaultValue={event?.description} maxLength={4000} rows={4} required /></label>
            <label className={labelClass}>Format
              <select className={fieldClass} name="format" defaultValue={event?.format ?? 'Online'}><option>Online</option><option>In person</option><option>Hybrid</option></select>
            </label>
            <label className={labelClass}>Maximum team size<input className={fieldClass} type="number" min={1} max={10} name="teamLimit" defaultValue={event?.teamLimit ?? 4} required /></label>
            <label className={labelClass}>Registration deadline (local time)<input className={fieldClass} type="datetime-local" name="registrationEnds" defaultValue={localDateTime(event?.registrationEnds)} required /></label>
            <label className={labelClass}>Submission deadline (local time)<input className={fieldClass} type="datetime-local" name="submissionEnds" defaultValue={localDateTime(event?.submissionEnds)} required /></label>
            <label className="flex items-center gap-2 py-2 text-sm sm:col-span-2"><input type="checkbox" name="published" defaultChecked={event?.published} /> Publish for signed-in members</label>
            <button className="oc-dashboard-primary justify-self-start" disabled={busy}>Save hackathon</button>
          </form>}
        </div>
        {event && <div>
          <h3 className="font-semibold">{event.title}</h3>
          <p className="mt-1 text-sm cc-muted">{event.teamCount} teams · {event.participantCount} participants · {submissions.length} submissions</p>
          <Link className="oc-text-link mt-2" to={'/hackathons/' + event.id}>{event.published ? 'View event' : 'Preview draft'}</Link>
          {entries.length === 0 && <p className="mt-3 text-sm cc-muted">No registrations yet.</p>}
          {entries.map((team) => <div className="mt-3 rounded-lg border border-[var(--borderColor)] p-3" key={team.id}>
            <h4 className="font-semibold">{team.name}</h4>
            <p className="text-sm cc-muted">{team.members.join(', ')}</p>
            {team.submission ? <div className="mt-2 space-y-2">
              <a className="oc-text-link" href={team.submission.url} target="_blank" rel="noreferrer">{team.submission.title}</a>
              <p className="whitespace-pre-wrap break-words text-sm">{team.submission.summary}</p>
              {team.submission.repository && <p><a className="oc-text-link" href={team.submission.repository} target="_blank" rel="noreferrer">Open repository</a></p>}
              {team.submission.evaluation && <RepositoryReport evaluation={team.submission.evaluation} repository={team.submission.repository} />}
              {!event.resultsPublished && (team.submission.repository || team.submission.url.startsWith('https://github.com/')) && (
                <button type="button" className="oc-secondary-button" disabled={busy}
                  onClick={() => void run('evaluate', { teamId: team.id }, 'Evaluation updated')}>Run full evaluation</button>
              )}
              {phase === 'Judging' && <form className="grid gap-2" onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                void run('score', { teamId: team.id, score: Number(data.get('score')), feedback: data.get('feedback') }, 'Score saved');
              }}>
                <label className={labelClass}>Score (0–100)<input className={fieldClass} type="number" name="score" min={0} max={100} defaultValue={team.submission.score} required /></label>
                <label className={labelClass}>Private feedback<textarea className={fieldClass} name="feedback" maxLength={2000} defaultValue={team.submission.feedback} /></label>
                <button className="oc-secondary-button justify-self-start" disabled={busy}>Save score</button>
              </form>}
              {event.resultsPublished && <p className="text-sm">Final score · {team.submission.score}/100</p>}
            </div> : <p className="mt-2 text-sm cc-muted">No submission</p>}
          </div>)}
          {(phase === 'Registration open' || phase === 'Submissions open') && <p className="mt-4 text-sm cc-muted">Judging opens after {eventDate(event.submissionEnds)}.</p>}
          {phase === 'Judging' && submissions.length > 0 && <button type="button" className="oc-dashboard-primary mt-4"
            disabled={busy || submissions.some((team) => team.submission?.score == null)}
            onClick={() => void run('publish-results', {}, 'Leaderboard published')}>Publish results</button>}
        </div>}
      </div>
    </section>
  );
}
