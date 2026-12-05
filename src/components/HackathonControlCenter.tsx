import type { Hackathon } from '../types/hackathon';
import { programField, programLabel } from './HackathonProgramEditor';
import { eventDate } from '../data/hackathons';

type Team = NonNullable<Hackathon['entries']>[number];
const emailKinds = [
  { id: 'registration', title: 'Registration confirmations', action: 'Send unsent confirmations' },
  { id: 'missing', title: 'Missing submissions', action: 'Send reminders' },
  { id: 'finalist', title: 'Finalists', action: 'Notify finalists' },
] as const;

export function downloadTeams(entries: Team[]) {
  const lines = [
    ['Team', 'Members', 'Status', 'Finalist', 'Score', 'Registration answers'],
    ...entries.map((team) => [team.name, team.members.join(', '), team.submission ? 'Submitted' : 'Missing submission',
      team.finalist ? 'Yes' : 'No', String(team.submission?.score ?? ''),
      (team.answers ?? []).flatMap((person) => person.values.map(({ label, answer }) => person.name + ' | ' + label + ': ' + answer)).join('\n')]),
  ];
  const csv = lines.map((row) => row.map((value) => '"' + (/^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" : '') + value.replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'opencrow-teams.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function HackathonControlCenter({ event, busy, run }: {
  event: Hackathon; busy: boolean; run: (operation: string, values: object, message: string) => Promise<boolean>;
}) {
  return <>
    {event.emailStatus && <details className="mt-4 rounded-xl border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-4">
      <summary className="cursor-pointer font-semibold">Email notifications</summary>
      {event.emailStatus.configured
        ? <p className="mt-2 text-sm cc-muted">Registration confirmations send automatically to accounts with an email address. Each action processes up to 100 unsent notifications.</p>
        : <p className="mt-2 text-sm cc-muted">Email delivery needs a connected provider and verified sender.</p>}
      <ul className="mt-3 divide-y divide-[var(--borderColor)]">
        {emailKinds.map((kind) => {
          const status = event.emailStatus!.groups[kind.id];
          return <li key={kind.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div><strong className="text-sm">{kind.title}</strong>
              <p className="text-xs cc-muted">{status.sent} accepted by provider · {status.remaining} eligible and unsent{status.status === 'uncertain' && ' · Retry available'}</p>
            </div>
            <button type="button" className="oc-secondary-button" disabled={busy || !event.emailStatus?.configured || status.remaining === 0}
              onClick={() => void run('send-email', { kind: kind.id }, 'Batch accepted by the email provider')}>
              {status.status === 'uncertain' ? 'Retry batch' : kind.action}
            </button>
          </li>;
        })}
      </ul>
    </details>}
    <details className="mt-4 rounded-xl border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-4">
    <summary className="cursor-pointer font-semibold">Participant announcements</summary>
    <form className="mt-3 grid gap-3" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (await run('broadcast', Object.fromEntries(new FormData(form)), 'Announcement posted')) form.reset();
    }}>
      <label className={programLabel}>Audience<select className={programField} name="audience">
        <option>All registered teams</option><option>Teams without a submission</option><option>Teams with a submission</option><option>Finalists</option>
      </select></label>
      <label className={programLabel}>Announcement title<input className={programField} name="title" maxLength={120} required /></label>
      <label className={programLabel}>Message<textarea className={programField} name="body" maxLength={4000} rows={3} required /></label>
      <button className="oc-dashboard-primary justify-self-start" disabled={busy}>Post in event</button>
    </form>
    {!!event.updates?.length && <ul className="mt-4 space-y-2 text-sm">
      {event.updates.map((item) => <li key={item.id}><strong>{item.title}</strong><p className="cc-muted">{item.recipients} teams · {item.audience} · {eventDate(item.sentAt)}</p></li>)}
    </ul>}
    </details>
  </>;
}
