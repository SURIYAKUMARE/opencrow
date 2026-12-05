import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { eventDate, eventPhase } from '../data/hackathons';
import { RepositoryReport } from './RepositoryReport';
import { HackathonProgramEditor } from './HackathonProgramEditor';
import { HackathonControlCenter, downloadTeams } from './HackathonControlCenter';

const fieldClass = 'oc-field w-full px-3 py-2 text-sm';
const labelClass = 'grid gap-1 text-sm font-semibold';

export function HackathonAdmin() {
  const { hackathons, hackathonAction } = usePortal();
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const [formReset, setFormReset] = useState(0);
  const [teamQuery, setTeamQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('all');
  const event = hackathons.find((item) => item.id === selected);
  const phase = event && eventPhase(event);
  const entries = event?.entries ?? [];
  const submissions = entries.filter((team) => team.submission);
  const visibleTeams = entries.filter((team) => [team.name, ...team.members].some((name) => name.toLowerCase().includes(teamQuery.trim().toLowerCase())) &&
    (teamFilter === 'all' || (teamFilter === 'submitted' && team.submission) || (teamFilter === 'missing' && !team.submission) || (teamFilter === 'finalists' && team.finalist)));

  async function run(operation: string, values: object, message: string) {
    if (busy) return false;
    setBusy(true);
    try { return await hackathonAction(operation, { ...values, id: event?.id }, message); }
    finally { setBusy(false); }
  }

  async function save(values: object) {
    const saved = await run('save', values, 'Hackathon saved');
    if (saved) setFormReset((key) => key + 1);
    return saved;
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
          ) : <HackathonProgramEditor key={(event?.id ?? 'new') + ':' + formReset} event={event} busy={busy} onSave={save} />}
        </div>
        {event && <div>
          <h3 className="font-semibold">{event.title}</h3>
          <p className="mt-1 text-sm cc-muted">{event.teamCount} teams · {event.participantCount} participants · {submissions.length} submissions</p>
          <Link className="oc-text-link mt-2" to={'/hackathons/' + event.id}>{event.published ? 'View event' : 'Preview draft'}</Link>
          {event.published && <HackathonControlCenter key={event.id} event={event} busy={busy} run={run} />}
          {entries.length > 0 && <div className="mt-4 flex flex-wrap items-end gap-2">
            <label className={labelClass}>Search teams<input className={fieldClass} type="search" value={teamQuery} onChange={(e) => setTeamQuery(e.target.value)} /></label>
            <label className={labelClass}>Team status<select className={fieldClass} value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
              <option value="all">All teams</option><option value="submitted">Submitted</option><option value="missing">Missing submission</option><option value="finalists">Finalists</option>
            </select></label>
            <button type="button" className="oc-secondary-button" disabled={!visibleTeams.length} onClick={() => downloadTeams(visibleTeams)}>Export CSV</button>
          </div>}
          {entries.length === 0 && <p className="mt-3 text-sm cc-muted">No registrations yet.</p>}
          {entries.length > 0 && !visibleTeams.length && <p className="mt-3 text-sm cc-muted">No teams match these filters.</p>}
          {visibleTeams.map((team) => <div className="mt-3 rounded-lg border border-[var(--borderColor)] p-3" key={team.id}>
            <h4 className="font-semibold">{team.name}</h4>
            <p className="text-sm cc-muted">{team.members.join(', ')}</p>
            {team.answers?.some((person) => person.values.length > 0) && <details className="mt-2 text-sm"><summary>Registration answers</summary>
              {team.answers.map((person, index) => <div className="mt-2" key={index}><strong>{person.name}</strong>
                {person.values.map(({ label, answer }) => <p className="break-words" key={label}>{label} · {answer}</p>)}
              </div>)}
            </details>}
            {event.program?.milestones.map((milestone) => {
              const checked = team.checkpoints?.[milestone.id];
              if (!checked) return null;
              return <form className="mt-3 grid gap-2 rounded-lg border border-[var(--borderColor)] p-3" key={milestone.id} onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                void run('checkpoint-review', { teamId: team.id, milestoneId: milestone.id, status: data.get('status'), feedback: data.get('feedback') }, 'Checkpoint reviewed');
              }}>
                <a className="oc-text-link" href={checked.url} target="_blank" rel="noreferrer">{milestone.title} · {checked.status}</a>
                {!event.resultsPublished && <>
                  <label className={labelClass}>Outcome<select className={fieldClass} name="status" defaultValue={checked.status === 'Needs changes' ? 'Needs changes' : 'Accepted'}><option>Accepted</option><option>Needs changes</option></select></label>
                  <label className={labelClass}>Checkpoint feedback<textarea className={fieldClass} name="feedback" maxLength={1000} defaultValue={checked.feedback} /></label>
                  <button className="oc-secondary-button justify-self-start" disabled={busy}>Save checkpoint review</button>
                </>}
              </form>;
            })}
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
              {!event.resultsPublished && <button type="button" className="oc-secondary-button" disabled={busy}
                onClick={() => void run('finalist', { teamId: team.id, finalist: !team.finalist }, 'Finalist status updated')}>
                {team.finalist ? 'Remove finalist status' : 'Mark as finalist'}
              </button>}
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
