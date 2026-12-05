import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, CircleX, Download, Play, RotateCcw } from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import { CODING_EXERCISES, SQL_EXERCISES, STUDY_NOTES } from '../data/practice';

type PracticeResult = {
  error?: string;
  checks?: { label: string; passed: boolean }[];
  columns?: string[];
  rows?: string[][];
};

export function PracticeEditor({ mode }: { mode: 'code' | 'sql' }) {
  const exercises = mode === 'code'
    ? CODING_EXERCISES.map((exercise) => ({ ...exercise, starter: 'function solve(' + exercise.parameters + ') {\n  // Write your solution here.\n}\n' }))
    : SQL_EXERCISES;
  const [id, setId] = useState(exercises[0].id);
  const exercise = exercises.find((item) => item.id === id) ?? exercises[0];
  const [source, setSource] = useState(exercise.starter);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [running, setRunning] = useState(false);
  const active = useRef<{ worker: Worker; timeout: number } | null>(null);

  useEffect(() => () => {
    if (active.current) {
      window.clearTimeout(active.current.timeout);
      active.current.worker.terminate();
      active.current = null;
    }
  }, []);

  function select(nextId: string) {
    const next = exercises.find((item) => item.id === nextId);
    if (!next) return;
    setId(next.id);
    setSource(next.starter);
    setResult(null);
  }

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || !source.trim()) return;
    setResult(null);
    setRunning(true);
    try {
      const worker = new Worker(new URL('../practice.worker.ts', import.meta.url), { type: 'module' });
      function finish(next: PracticeResult) {
        if (active.current?.worker !== worker) return;
        window.clearTimeout(active.current.timeout);
        worker.terminate();
        active.current = null;
        setRunning(false);
        setResult(next);
      }
      const timeout = window.setTimeout(() => finish({ error: 'The run timed out. Check for long-running loops or queries and try again.' }), 8000);
      active.current = { worker, timeout };
      worker.onmessage = ({ data }: MessageEvent<PracticeResult>) => finish(data);
      worker.onerror = () => finish({ error: 'The practice runner could not start. Refresh the page and try again.' });
      worker.postMessage({ mode, id, source });
    } catch {
      if (active.current) {
        active.current.worker.terminate();
        window.clearTimeout(active.current.timeout);
        active.current = null;
      }
      setRunning(false);
      setResult({ error: 'The practice runner could not start in this browser.' });
    }
  }

  return (
    <div className="oc-workspace-page">
      <PageHeading title={mode === 'code' ? 'Coding practice' : 'SQL practice'}
        description={mode === 'code' ? 'Write a JavaScript function and run it against example tests.' : 'Write SQLite queries against a fresh practice database.'} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(230px,1fr)_minmax(0,2fr)]">
        <section className="oc-panel p-5" aria-labelledby="practice-task">
          <label className="cc-heading block text-sm font-semibold" htmlFor="practice-exercise">Exercise</label>
          <select id="practice-exercise" className="oc-practice-field mt-2" disabled={running} value={id} onChange={(event) => select(event.target.value)}>
            {exercises.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          <h2 className="cc-heading mt-5 text-lg font-bold" id="practice-task">{exercise.title}</h2>
          <p className="cc-muted mt-2 text-sm leading-6">{exercise.prompt}</p>
          {mode === 'sql' && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold">Database tables and rows</summary>
              <dl className="cc-muted mt-3 space-y-2">
                <div><dt className="font-mono">courses (id, title)</dt><dd>1 Python · 2 Statistics · 3 Web development</dd></div>
                <div><dt className="font-mono">attempts (id, course_id, score)</dt><dd>(1, 1, 72), (2, 2, 91), (3, 1, 84), (4, 2, 77), (5, 1, 60)</dd></div>
              </dl>
            </details>
          )}
          {'tests' in exercise && (
            <p className="cc-muted mt-4 break-words text-sm"><code>solve({exercise.tests[0].args.map((arg) => JSON.stringify(arg)).join(', ')}) → {JSON.stringify(exercise.tests[0].expected)}</code></p>
          )}
        </section>
        <form className="oc-panel min-w-0 p-5" onSubmit={run}>
          <label className="cc-heading block font-semibold" htmlFor="practice-source">{mode === 'code' ? 'JavaScript solution' : 'SQL query'}</label>
          <textarea id="practice-source" className="oc-practice-field mt-2 min-h-60 font-mono" spellCheck={false} autoCapitalize="off" maxLength={10000}
            disabled={running} value={source} onChange={(event) => { setSource(event.target.value); setResult(null); }} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="oc-dashboard-primary" disabled={running || !source.trim()}><Play size={16} aria-hidden="true" />{running ? 'Running…' : 'Run and check'}</button>
            <button className="oc-secondary-button" type="button" disabled={running} onClick={() => select(id)}><RotateCcw size={16} aria-hidden="true" /> Reset editor</button>
          </div>
          <div className="mt-4" aria-live="polite" aria-busy={running}>
            {result?.error && <p className="text-sm text-[var(--oc-danger)]">{result.error}</p>}
            {result?.checks && (
              <ul className="space-y-2 text-sm">
                {result.checks.map(({ label, passed }) => (
                  <li className="flex items-start gap-2 break-all" key={label}>
                    {passed ? <CheckCircle2 className="cc-mint shrink-0" size={18} /> : <CircleX className="shrink-0 text-[var(--oc-danger)]" size={18} />}
                    <span><strong>{passed ? 'Passed' : 'Check your answer'}</strong> · {label}</span>
                  </li>
                ))}
              </ul>
            )}
            {!!result?.columns?.length && (
              <div className="mt-4 max-w-full overflow-auto">
                <table className="oc-practice-results">
                  <caption className="sr-only">Query results</caption>
                  <thead><tr>{result.columns.map((column, index) => <th scope="col" key={index}>{column}</th>)}</tr></thead>
                  <tbody>{result.rows?.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody>
                </table>
                {result.rows?.length === 0 && <p className="cc-muted mt-2 text-sm">The query returned no rows.</p>}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export function StudyNotesPage() {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const notes = STUDY_NOTES.filter((note) => [note.title, note.subject, ...note.points].join(' ').toLowerCase().includes(query));
  return (
    <div className="oc-workspace-page">
      <PageHeading title="Study notes" description="Review programming, SQL, AI evaluation, and interview fundamentals.">
        <Link to="/learn" className="oc-secondary-button">Learning tracks <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </PageHeading>
      <label className="grid max-w-sm gap-2 text-sm font-semibold">Search notes
        <input className="oc-practice-field" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {notes.map((note) => (
          <article className="oc-panel p-5" key={note.title}>
            <span className="oc-category-tag">{note.subject}</span>
            <h2 className="cc-heading mt-3 text-lg font-bold">{note.title}</h2>
            <ul className="cc-muted mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
              {note.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </article>
        ))}
        {!notes.length && <p className="cc-muted">No notes match your search.</p>}
      </div>
    </div>
  );
}

const RESUME_SECTIONS = [
  { key: 'name', label: 'Full name' },
  { key: 'contact', label: 'Contact details' },
  { key: 'summary', label: 'Professional summary' },
  { key: 'skills', label: 'Skills' },
  { key: 'projects', label: 'Projects and experience' },
  { key: 'education', label: 'Education' },
] as const;

export function ResumeBuilderPage() {
  const [sections, setSections] = useState<Partial<Record<typeof RESUME_SECTIONS[number]['key'], string>>>({});
  const resume = [sections.name, sections.contact,
    ...RESUME_SECTIONS.slice(2).flatMap(({ key, label }) => sections[key]?.trim() ? [label.toUpperCase() + '\n' + sections[key]?.trim()] : []),
  ].filter(Boolean).join('\n\n');

  function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const blob = new Blob([resume + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'opencrow-resume.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Resume builder" description="Draft a resume and download a text copy. Your entries stay in this tab." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <form className="oc-panel grid gap-4 p-5" onSubmit={download}>
          {RESUME_SECTIONS.map(({ key, label }, index) => (
            <label key={key} className="grid gap-2 text-sm font-semibold">
              {label}
              {index < 2
                ? <input className="oc-practice-field" required={key === 'name'} maxLength={240} value={sections[key] ?? ''} onChange={(event) => setSections({ ...sections, [key]: event.target.value })} />
                : <textarea className="oc-practice-field min-h-20" maxLength={3000} value={sections[key] ?? ''} onChange={(event) => setSections({ ...sections, [key]: event.target.value })} />}
            </label>
          ))}
          <button type="submit" className="oc-dashboard-primary justify-self-start" disabled={!sections.name?.trim()}><Download size={17} aria-hidden="true" /> Download resume</button>
        </form>
        <section className="oc-panel min-w-0 p-5" aria-labelledby="resume-preview">
          <h2 id="resume-preview" className="cc-heading text-lg font-bold">Resume preview</h2>
          <pre className="cc-muted mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-6">{resume || 'Fill in your details to preview the resume.'}</pre>
        </section>
      </div>
    </div>
  );
}
