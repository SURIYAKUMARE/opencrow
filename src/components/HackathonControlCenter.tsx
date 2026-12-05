import type { Hackathon } from '../types/hackathon';
import { programField, programLabel } from './HackathonProgramEditor';
import { eventDate } from '../data/hackathons';

type Team = NonNullable<Hackathon['entries']>[number];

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
  return <details className="mt-4 rounded-xl border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-4">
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
  </details>;
}
