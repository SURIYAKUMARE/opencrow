import { useState } from 'react';
import type { Hackathon, HackathonProgram } from '../types/hackathon';
import { eventDate } from '../data/hackathons';

export const programField = 'oc-field w-full px-3 py-2 text-sm';
export const programLabel = 'grid gap-1 text-sm font-semibold';
const themes = ['Indigo', 'Crimson', 'Forest'] as const;
const linkKinds = ['Resource', 'Webinar', 'Community', 'Sponsor'] as const;

export function localDateTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function ProgramBanner({ title, theme, banner }: { title: string; theme: string; banner?: string }) {
  return <div className="oc-program-banner" data-theme={theme}>
    {banner && <img src={banner} alt="" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.hidden = true; }} />}
    <strong>{title}</strong>
  </div>;
}

export function HackathonProgramEditor({ event, busy, onSave }: {
  event?: Hackathon;
  busy: boolean;
  onSave: (values: object) => Promise<boolean>;
}) {
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(event?.title ?? '');
  const [theme, setTheme] = useState<HackathonProgram['theme']>(event?.program?.theme ?? 'Indigo');
  const [banner, setBanner] = useState(event?.program?.banner ?? '');
  const [links, setLinks] = useState(event?.program?.links ?? []);
  const [questions, setQuestions] = useState(event?.program?.questions ?? []);
  const [milestones, setMilestones] = useState(() => (event?.program?.milestones ?? []).map((item) => ({ ...item, due: localDateTime(item.due) })));
  const [error, setError] = useState('');

  return <form className="mt-4 space-y-4" onSubmit={async (e) => {
    e.preventDefault();
    if (busy) return;
    if (step < 2) { setStep(step + 1); return; }
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const registration = new Date(String(data.registrationEnds)), submission = new Date(String(data.submissionEnds));
    if (!Number.isFinite(+registration) || !Number.isFinite(+submission) || registration >= submission ||
      milestones.some(({ due }) => !Number.isFinite(+new Date(due)) || +new Date(due) > +submission)) {
      setError('Set the registration deadline before final submission and each checkpoint on or before final submission.');
      setStep(1);
      return;
    }
    setError('');
    const saved = await onSave({
      ...data, title, registrationEnds: registration.toISOString(), submissionEnds: submission.toISOString(),
      published: data.published === 'on', teamLimit: Number(data.teamLimit),
      program: { theme, banner, links, questions: questions.map((label) => ({ label })),
        milestones: milestones.map((item) => ({ ...item, due: new Date(item.due).toISOString() })) },
    });
    if (saved) setStep(0);
  }}>
    <ol className="oc-program-steps" aria-label="Event setup">
      {['Event page', 'Registration & dates', 'Resources & publish'].map((name, index) => <li key={name} aria-current={step === index ? 'step' : undefined}>{index + 1}. {name}</li>)}
    </ol>
    {error && <p role="alert" className="text-sm text-[var(--oc-danger)]">{error}</p>}
    <fieldset hidden={step !== 0} className={step === 0 ? 'grid gap-3 sm:grid-cols-2' : ''}>
      <label className={programLabel + ' sm:col-span-2'}>Event title<input className={programField} name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required={step === 0} /></label>
      <label className={programLabel + ' sm:col-span-2'}>Overview and rules<textarea className={programField} name="description" defaultValue={event?.description} rows={4} maxLength={4000} required={step === 0} /></label>
      <label className={programLabel}>Format<select className={programField} name="format" defaultValue={event?.format ?? 'Online'}><option>Online</option><option>In person</option><option>Hybrid</option></select></label>
      <label className={programLabel}>Theme<select className={programField} value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}>{themes.map((item) => <option key={item} value={item}>{item === 'Indigo' ? 'Graphite' : item}</option>)}</select></label>
      <label className={programLabel + ' sm:col-span-2'}>Banner image HTTPS URL (optional)<input className={programField} value={banner} maxLength={2000} onChange={(e) => setBanner(e.target.value)} type={step === 0 ? 'url' : 'text'} /></label>
      <div className="sm:col-span-2"><ProgramBanner key={banner} title={title || 'Event preview'} banner={/^https:\/\//i.test(banner) ? banner : ''} theme={theme} /></div>
    </fieldset>
    <fieldset hidden={step !== 1} className={step === 1 ? 'grid gap-3 sm:grid-cols-2' : ''}>
      <label className={programLabel}>Maximum team size<input className={programField} type="number" min={1} max={10} name="teamLimit" defaultValue={event?.teamLimit ?? 4} required={step === 1} /></label>
      <label className={programLabel}>Registration deadline (local)<input className={programField} type="datetime-local" name="registrationEnds" defaultValue={localDateTime(event?.registrationEnds)} required={step === 1} /></label>
      <label className={programLabel}>Submission deadline (local)<input className={programField} type="datetime-local" name="submissionEnds" defaultValue={localDateTime(event?.submissionEnds)} required={step === 1} /></label>
      <section className="space-y-3 rounded-xl border border-[var(--borderColor)] p-3 sm:col-span-2">
        <h3 className="font-semibold">Registration questions</h3>
        {questions.map((label, index) => <div key={index} className="flex items-end gap-2">
          <label className={programLabel + ' grow'}>Question {index + 1}<input className={programField} required={step === 1} maxLength={120} value={label} onChange={(e) => setQuestions((items) => items.map((item, row) => row === index ? e.target.value : item))} /></label>
          <button type="button" className="oc-secondary-button" onClick={() => setQuestions((items) => items.filter((_, row) => row !== index))}>Remove</button>
        </div>)}
        <button type="button" className="oc-secondary-button" disabled={questions.length >= 6} onClick={() => setQuestions((items) => [...items, ''])}>Add question</button>
      </section>
      <section className="space-y-3 rounded-xl border border-[var(--borderColor)] p-3 sm:col-span-2">
        <h3 className="font-semibold">Milestone checkpoints</h3>
        {milestones.map((item, index) => <div key={item.id || index} className="grid gap-2 sm:grid-cols-2">
          <label className={programLabel}>Checkpoint title<input className={programField} required={step === 1} maxLength={100} value={item.title} onChange={(e) => setMilestones((items) => items.map((old, row) => row === index ? { ...old, title: e.target.value } : old))} /></label>
          <label className={programLabel}>Checkpoint deadline (local)<input className={programField} required={step === 1} type="datetime-local" value={item.due} onChange={(e) => setMilestones((items) => items.map((old, row) => row === index ? { ...old, due: e.target.value } : old))} /></label>
          <button type="button" className="oc-secondary-button justify-self-start" onClick={() => setMilestones((items) => items.filter((_, row) => row !== index))}>Remove checkpoint</button>
        </div>)}
        <button type="button" className="oc-secondary-button" disabled={milestones.length >= 6} onClick={() => setMilestones((items) => [...items, { id: '', title: '', due: '' }])}>Add checkpoint</button>
      </section>
    </fieldset>
    <fieldset hidden={step !== 2} className={step === 2 ? 'grid gap-3' : ''}>
      {links.map((item, index) => <div key={index} className="grid gap-2 rounded-lg border border-[var(--borderColor)] p-3 sm:grid-cols-2">
        <label className={programLabel}>Link category<select className={programField} value={item.kind} onChange={(e) => setLinks((all) => all.map((old, row) => row === index ? { ...old, kind: e.target.value as typeof item.kind } : old))}>{linkKinds.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
        <label className={programLabel}>Link title<input className={programField} required={step === 2} maxLength={100} value={item.title} onChange={(e) => setLinks((all) => all.map((old, row) => row === index ? { ...old, title: e.target.value } : old))} /></label>
        <label className={programLabel + ' sm:col-span-2'}>HTTPS URL<input className={programField} required={step === 2} type={step === 2 ? 'url' : 'text'} value={item.url} maxLength={2000} onChange={(e) => setLinks((all) => all.map((old, row) => row === index ? { ...old, url: e.target.value } : old))} /></label>
        <button type="button" className="oc-secondary-button justify-self-start" onClick={() => setLinks((all) => all.filter((_, row) => row !== index))}>Remove link</button>
      </div>)}
      <button type="button" className="oc-secondary-button justify-self-start" disabled={links.length >= 12} onClick={() => setLinks((items) => [...items, { title: '', url: '', kind: 'Resource' }])}>Add resource, webinar, or partner link</button>
      {event && <p className="text-sm cc-muted">Current registration deadline {eventDate(event.registrationEnds)}</p>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={event?.published} /> Publish for signed-in members</label>
    </fieldset>
    <div className="flex flex-wrap gap-2">
      {step > 0 && <button className="oc-secondary-button" type="button" disabled={busy} onClick={() => setStep(step - 1)}>Back</button>}
      <button className="oc-dashboard-primary" disabled={busy}>{step === 2 ? 'Save hackathon' : 'Continue'}</button>
    </div>
  </form>;
}
