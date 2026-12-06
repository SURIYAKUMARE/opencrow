import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, CircleX, Copy, Download, Play, Printer, RotateCcw, Send, Trash2 } from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import { CODING_EXERCISES, CODING_SAMPLE_COUNT, COMPANY_SQL_EXERCISES, SQL_EXERCISES, STUDY_NOTES } from '../data/practice';
import type { PracticeRunIntent } from '../data/practice';
import { COMPANY_CODING_EXERCISES } from '../data/company-prep';
import type { CompanyQuestion } from '../data/company-prep';
import { ALGOTUTOR_NOTES, ALGOTUTOR_NOTES_PORTAL } from '../data/algotutor';
import { PRACTICE_MODES, practicePath, usePracticeActivity } from '../data/practice-activity';
import type { PracticeMode } from '../data/practice-activity';
import { readPracticeDrafts, writePracticeDrafts } from '../data/practice-drafts';
import { usePortal } from '../context/PortalContext';
import type { CompilerResult } from '../context/PortalContext';

type PracticeResult = CompilerResult & {
  columns?: string[];
  rows?: string[][];
};

const COMPILERS = {
  javascript: { label: 'JavaScript', starter: '' },
  c: { label: 'C', starter: '#include <stdio.h>\n\nint main(void) {\n    // Read input from stdin and print your result.\n    return 0;\n}\n' },
  cpp: { label: 'C++', starter: '#include <iostream>\n#include <sstream>\n#include <string>\n\nint main() {\n    // Read input from stdin and print your result.\n    return 0;\n}\n' },
  python: { label: 'Python', starter: 'import sys\n\n# Read input from sys.stdin and print your result.\n' },
  java: { label: 'Java', starter: 'import java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        // Read input from System.in and print your result.\n    }\n}\n' },
};
type Compiler = keyof typeof COMPILERS;

function codingStarter(parameters: string, language: Compiler) {
  return language === 'javascript'
    ? 'function solve(' + parameters + ') {\n  // Write your solution here.\n}\n'
    : COMPILERS[language].starter;
}

type PracticeEditorProps = {
  mode: 'code' | 'sql';
  question?: CompanyQuestion;
  backTo?: string;
  trackLabel?: string;
};

export function PracticeEditor({ mode, question, backTo, trackLabel }: PracticeEditorProps) {
  const { user } = usePortal();
  const [params] = useSearchParams();
  const initialId = question?.id ?? params.get('exercise');
  const requestedLanguage = params.get('language');
  const initialLanguage = mode === 'code' && requestedLanguage && Object.prototype.hasOwnProperty.call(COMPILERS, requestedLanguage)
    ? requestedLanguage as Compiler : 'javascript';
  return <PracticeSession key={[user?.id, mode, initialId, initialLanguage].join(':')} mode={mode} initialId={initialId} initialLanguage={initialLanguage}
    question={question} backTo={backTo} trackLabel={trackLabel} />;
}

function PracticeSession({ mode, initialId, initialLanguage, question, backTo, trackLabel }: PracticeEditorProps & {
  initialId: string | null; initialLanguage: Compiler;
}) {
  const { user, practiceCompilerEnabled, runPracticeCompiler } = usePortal();
  const { best, recordAttempt } = usePracticeActivity(user?.id);
  const [language, setLanguage] = useState<Compiler>(initialLanguage);
  const exercises = mode === 'code'
    ? (question ? COMPANY_CODING_EXERCISES : CODING_EXERCISES).map((exercise) => ({ ...exercise, starter: codingStarter(exercise.parameters, language) }))
    : question ? COMPANY_SQL_EXERCISES : SQL_EXERCISES;
  const [id, setId] = useState(exercises.find((exercise) => exercise.id === initialId)?.id ?? exercises[0].id);
  const exercise = exercises.find((item) => item.id === id) ?? exercises[0];
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const visibleExercises = exercises.filter(({ title, topic }) => (title + ' ' + topic).toLowerCase().includes(query));
  const topics = Array.from(new Set(visibleExercises.map((item) => item.topic)));
  const [drafts, setDrafts] = useState(() => readPracticeDrafts(user?.id));
  const [storageAvailable, setStorageAvailable] = useState(true);
  const isCurrentDraft = (draft: typeof drafts[number]) =>
    draft.mode === mode && draft.exercise === id && draft.language === language;
  const currentDraft = drafts.find(isCurrentDraft);
  const source = currentDraft?.source ?? exercise.starter;
  const remoteCompiler = mode === 'code' && language !== 'javascript';
  const companyCoding = question?.type === 'code' ? COMPANY_CODING_EXERCISES.find((item) => item.id === id) : undefined;
  const companySql = mode === 'sql' && question ? COMPANY_SQL_EXERCISES.find((item) => item.id === id) : undefined;
  const examples = 'tests' in exercise ? exercise.tests.slice(0, CODING_SAMPLE_COUNT) : [];
  const [result, setResult] = useState<(PracticeResult & { intent: PracticeRunIntent }) | null>(null);
  const [running, setRunning] = useState<PracticeRunIntent | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const attempted = hasRun || best.some((attempt) => attempt.mode === mode && attempt.exercise === id);
  const [retryAt, setRetryAt] = useState(0);
  const [retrySeconds, setRetrySeconds] = useState(0);
  const usesRemoteRunner = remoteCompiler || Boolean(companyCoding);
  const runDisabled = Boolean(running) || !source.trim() || (remoteCompiler && !practiceCompilerEnabled);
  const sampleDisabled = runDisabled || (remoteCompiler && retrySeconds > 0);
  const submitDisabled = runDisabled || (usesRemoteRunner && retrySeconds > 0);
  const solvedExerciseCount = exercises.filter((item) =>
    best.some((attempt) => attempt.mode === mode && attempt.exercise === item.id && attempt.score === attempt.total)).length;
  const visibleIndex = visibleExercises.findIndex((item) => item.id === id);
  const lineCount = source.split('\n').length;
  const active = useRef<{ worker: Worker; timeout: number } | null>(null);
  const remoteRun = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!retryAt) return;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setRetrySeconds(remaining);
      if (!remaining) setRetryAt(0);
    };
    update();
    const timer = window.setInterval(update, 250);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  useEffect(() => () => {
    remoteRun.current?.abort();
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
    setResult(null);
    setHasRun(false);
  }

  function changeSource(value: string) {
    const remaining = drafts.filter((draft) => !isCurrentDraft(draft));
    const next = value === exercise.starter ? remaining
      : [{ mode, exercise: id, title: exercise.title, language, source: value }, ...remaining].slice(0, 25);
    setDrafts(next);
    setStorageAvailable(writePracticeDrafts(user?.id, next));
    setResult(null);
  }

  function showResult(next: PracticeResult, intent: PracticeRunIntent) {
    setRunning(null);
    setResult({ ...next, intent });
    if (next.retryAfter && Number.isFinite(next.retryAfter) && next.retryAfter > 0) {
      setRetryAt(Date.now() + next.retryAfter * 1000);
      setRetrySeconds(Math.ceil(next.retryAfter));
    }
    if (next.checks?.length) setHasRun(true);
    if (intent === 'full' && next.checks?.length) recordAttempt({
      mode, exercise: id, title: exercise.title,
      score: next.checks.filter((check) => check.passed).length, total: next.checks.length,
    });
  }

  function run(intent: PracticeRunIntent) {
    if (active.current || remoteRun.current || (intent === 'sample' ? sampleDisabled : submitDisabled)) return;
    setResult(null);
    setRunning(intent);
    if (remoteCompiler || (companyCoding && intent === 'full')) {
      const controller = new AbortController();
      remoteRun.current = controller;
      void runPracticeCompiler({ id, language, source, intent }, controller.signal)
        .then((next) => { if (!controller.signal.aborted) showResult(next, intent); })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          const retryAfter = error instanceof Error && 'retryAfter' in error && typeof error.retryAfter === 'number'
            ? error.retryAfter : undefined;
          showResult({ retryAfter, error: error instanceof Error ? error.message : 'The compiler could not run your code.' }, intent);
        })
        .finally(() => { remoteRun.current = null; });
      return;
    }
    try {
      const worker = new Worker(new URL('../practice.worker.ts', import.meta.url), { type: 'module' });
      function finish(next: PracticeResult) {
        if (active.current?.worker !== worker) return;
        window.clearTimeout(active.current.timeout);
        worker.terminate();
        active.current = null;
        showResult(next, intent);
      }
      // The JavaScript engine loads WebAssembly on the first run; each test has its own execution limit.
      const timeout = window.setTimeout(() => finish({ error: 'The run timed out. Try again or check for long-running loops or queries.' }),
        mode === 'code' ? 18000 : 8000);
      active.current = { worker, timeout };
      worker.onmessage = ({ data }: MessageEvent<PracticeResult>) => finish(data);
      worker.onerror = () => finish({ error: 'The practice runner could not start. Refresh the page and try again.' });
      worker.postMessage({ mode, id, source, intent });
    } catch {
      if (active.current) {
        active.current.worker.terminate();
        window.clearTimeout(active.current.timeout);
        active.current = null;
      }
      showResult({ error: 'The practice runner could not start in this browser.' }, intent);
    }
  }

  return (
    <div className="oc-workspace-page">
      {backTo && <Link className="oc-text-link mb-4 inline-flex" to={backTo}>{question?.lesson ? '← Back to Lesson 1' : '← Back to track'}</Link>}
      <PageHeading title={question?.title ?? (mode === 'code' ? 'Coding practice' : 'SQL practice')}
        description={trackLabel ?? (mode === 'code' ? 'Run sample tests as you work. Submit to run the full suite and save your score.' : 'Write SQLite queries against a fresh practice database.')}>
        <Link className="oc-secondary-button" to="/practice/activity">Practice activity <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </PageHeading>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(230px,1fr)_minmax(0,2fr)]">
        <section className="oc-panel min-w-0 p-5" aria-labelledby="practice-task">
          {!question && mode === 'code' && (
            <label className="cc-heading mb-4 grid gap-2 text-sm font-semibold">
              Find an exercise
              <input type="search" className="oc-practice-field font-normal" value={search}
                placeholder="Search by title or topic" onChange={(event) => setSearch(event.target.value)} />
            </label>
          )}
          {!question && (
            <>
              <label className="cc-heading block text-sm font-semibold" htmlFor="practice-exercise">Exercise</label>
              <select id="practice-exercise" className="oc-practice-field mt-2" disabled={Boolean(running)} value={id} onChange={(event) => select(event.target.value)}>
                {!visibleExercises.some((item) => item.id === id) && <option value={id}>{exercise.title} · Current</option>}
                {topics.map((topic) => (
                  <optgroup key={topic} label={topic}>
                    {visibleExercises.filter((item) => item.topic === topic).map((item) => {
                      const solved = best.some((attempt) => attempt.mode === mode && attempt.exercise === item.id && attempt.score === attempt.total);
                      return <option key={item.id} value={item.id}>{item.title}{solved ? ' · Solved' : ''}</option>;
                    })}
                  </optgroup>
                ))}
              </select>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="cc-muted text-xs" role="status">
                  {query ? `${visibleExercises.length} of ${exercises.length} exercises` : `${solvedExerciseCount} of ${exercises.length} solved`}
                </p>
                {visibleExercises.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button type="button" className="oc-secondary-button" aria-label="Previous exercise"
                      disabled={Boolean(running) || visibleIndex <= 0}
                      onClick={() => select(visibleExercises[visibleIndex - 1].id)}>
                      <ChevronLeft size={15} aria-hidden="true" /> Prev
                    </button>
                    <button type="button" className="oc-secondary-button" aria-label="Next exercise"
                      disabled={Boolean(running) || visibleIndex === -1 || visibleIndex >= visibleExercises.length - 1}
                      onClick={() => select(visibleExercises[visibleIndex + 1].id)}>
                      Next <ChevronRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          {question && <p className="oc-category-tag">{question.topic} · {question.difficulty}</p>}
          <h2 className="cc-heading mt-5 text-lg font-bold" id="practice-task">{question ? 'Problem statement' : exercise.title}</h2>
          <p className="cc-muted mt-2 text-sm leading-6">{exercise.prompt}</p>
          {companyCoding && <div className="mt-4 text-sm">
            <h3 className="cc-heading font-semibold">Constraints</h3>
            <ul className="cc-muted mt-1 list-disc space-y-1 pl-5">{companyCoding.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul>
          </div>}
          {mode === 'sql' && (
            <div className="oc-schema-card mt-4">
              <h3 className="cc-heading font-semibold">Practice database schema</h3>
              <dl className="cc-muted mt-2 space-y-2">
                <div><dt className="font-mono text-[var(--headingColor)]">courses (id, title)</dt><dd>1 Python · 2 Statistics · 3 Web development</dd></div>
                <div><dt className="font-mono text-[var(--headingColor)]">attempts (id, course_id, score)</dt><dd>(1, 1, 72), (2, 2, 91), (3, 1, 84), (4, 2, 77), (5, 1, 60)</dd></div>
              </dl>
            </div>
          )}
          {!!examples.length && (
            <div className="cc-muted mt-4 space-y-2 text-sm">
              <h3 className="cc-heading font-semibold">Sample tests</h3>
              {remoteCompiler && 'parameters' in exercise && (
                <p>Read one argument per line in this order: <code>{exercise.parameters}</code>. Lists contain space-separated integers and can be blank.</p>
              )}
              <ol className="space-y-3">
                {examples.map(({ args, expected }, index) => (
                  <li key={index}>
                    {remoteCompiler ? <>
                      <pre className="oc-field overflow-auto whitespace-pre-wrap p-3" aria-label={'Sample ' + (index + 1) + ' input'}>
                        {args.map((arg) => Array.isArray(arg) ? arg.join(' ') : String(arg)).join('\n') + '\n'}
                      </pre>
                      <p className="mt-1">Expected output: <code>{expected === '' ? '(empty output)' : String(expected)}</code></p>
                    </> : <code className="break-words">solve({args.map((arg) => JSON.stringify(arg)).join(', ')}) → {JSON.stringify(expected)}</code>}
                    {companyCoding && <p className="mt-1">{companyCoding.tests[index].explanation}</p>}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {companySql && <div className="mt-4 text-sm">
            <h3 className="cc-heading font-semibold">Example result</h3>
            <pre className="oc-field mt-2 overflow-auto whitespace-pre-wrap p-3">{companySql.example}</pre>
          </div>}
          {!question && mode === 'code' && (
            <a className="oc-text-link mt-5 inline-flex items-center gap-1 text-sm" href="https://leetcode.com/problemset/" target="_blank" rel="noreferrer">
              Browse problems on LeetCode <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
        </section>
        <form className="oc-panel min-w-0 p-5" onSubmit={(event) => { event.preventDefault(); run('full'); }}>
          {mode === 'code' && (
            <label className="cc-heading mb-4 grid max-w-xs gap-2 text-sm font-semibold">
              Language
              <select className="oc-practice-field" disabled={Boolean(running)} value={language} onChange={(event) => {
                setLanguage(event.target.value as Compiler);
                setResult(null);
              }}>
                {Object.entries(COMPILERS).map(([value, { label }]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
          )}
          <label className="cc-heading block font-semibold" htmlFor="practice-source">{mode === 'code' ? COMPILERS[language].label + ' solution' : 'SQL query'}</label>
          <div className="oc-editor-bar mt-2">
            <span>{mode === 'code' ? COMPILERS[language].label : 'SQLite'} · {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {source.length} chars</span>
            <span>{mode === 'sql' ? 'Ctrl+Enter to run' : 'Ctrl+Enter Run · Ctrl+Shift+Enter Submit'}</span>
          </div>
          <textarea id="practice-source" className="oc-practice-field oc-editor-textarea min-h-64 font-mono text-sm" spellCheck={false} autoCapitalize="off" maxLength={10000}
            disabled={Boolean(running)} value={source} aria-describedby="practice-draft-status" onChange={(event) => changeSource(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey) || event.repeat || event.nativeEvent.isComposing) return;
              event.preventDefault();
              run(mode === 'sql' || event.shiftKey ? 'full' : 'sample');
            }} />
          <p id="practice-draft-status" className="cc-muted mt-2 text-sm" role="status">
            {!storageAvailable ? 'Browser storage is unavailable. Copy your draft before leaving.'
              : currentDraft ? 'Draft saved in this browser.' : 'Edits save automatically in this browser.'}
          </p>
          {remoteCompiler && <p className="cc-muted mt-2 text-sm">
            {practiceCompilerEnabled ? 'Running this solution sends its source code to the configured compiler service.' : 'The compiler service is not configured. JavaScript runs in your browser.'}
          </p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {mode === 'code' ? <>
              <button className="oc-secondary-button" type="button" disabled={sampleDisabled} onClick={() => run('sample')}
                aria-keyshortcuts="Control+Enter Meta+Enter" title="Run sample tests (Ctrl or Command + Enter in the editor)">
                <Play size={16} aria-hidden="true" />{running === 'sample' ? 'Running samples…' : 'Run'}
              </button>
              <button className="oc-dashboard-primary" type="submit" disabled={submitDisabled}
                aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter" title="Run the full suite (Ctrl or Command + Shift + Enter in the editor)">
                <Send size={16} aria-hidden="true" />{running === 'full' ? 'Submitting…' : 'Submit'}
              </button>
            </> : (
              <button className="oc-dashboard-primary" type="submit" disabled={runDisabled}><Play size={16} aria-hidden="true" />{running ? 'Running…' : 'Run and check'}</button>
            )}
            <button className="oc-secondary-button" type="button" disabled={Boolean(running)} onClick={() => changeSource(exercise.starter)}><RotateCcw size={16} aria-hidden="true" /> Reset editor</button>
          </div>
          {usesRemoteRunner && retrySeconds > 0 && <p className="cc-muted mt-3 text-sm">
            Compiler available to retry in <span role="timer">{retrySeconds}s</span>. You can keep editing while you wait.
          </p>}
          <div className="mt-4" aria-live="polite" aria-busy={Boolean(running)}>
            {result?.error && <p className="text-sm text-[var(--oc-danger)]">{result.error}</p>}
            {result?.checks && (() => {
              const passedCount = result.checks.filter((check) => check.passed).length;
              const allPassed = passedCount === result.checks.length;
              return (
                <>
                  <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${
                    allPassed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--brandMint)]'
                      : 'border-[var(--borderColor)] bg-[var(--elevatedBg)] text-[var(--headingColor)]'
                  }`}>
                    <span>{mode === 'code' ? (result.intent === 'sample' ? 'Sample tests' : 'Full test suite') : 'Query check'}</span>
                    <span>{passedCount} / {result.checks.length} passed</span>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {result.checks.map(({ label, passed, detail }, index) => (
                      <li className="flex items-start gap-2 break-words" key={index}>
                        {passed ? <CheckCircle2 className="cc-mint shrink-0" size={18} /> : <CircleX className="shrink-0 text-[var(--oc-danger)]" size={18} />}
                        <div className="min-w-0"><strong>{passed ? 'Passed' : 'Check your answer'}</strong> · {label}
                          {detail && <pre className="mt-1 whitespace-pre-wrap cc-muted">{detail}</pre>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              );
            })()}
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
      {(companyCoding || companySql) && <section className="oc-panel mt-4 p-5" aria-label="Reference solution">
        {attempted ? <details>
          <summary className="cursor-pointer font-semibold">Reveal solution and explanation</summary>
          <p className="cc-muted mt-3 text-sm leading-6">{companyCoding?.solution.explanation ?? companySql?.explanation}</p>
          {companyCoding && <p className="cc-muted mt-2 text-sm">Time {companyCoding.solution.time} · Space {companyCoding.solution.space}</p>}
          <pre className="oc-field mt-3 overflow-auto p-3 text-sm"><code>{companyCoding?.solution.code ?? companySql?.answer}</code></pre>
        </details> : <p className="cc-muted text-sm">Attempt the problem to unlock its reference solution.</p>}
      </section>}
    </div>
  );
}

export function PracticeActivityPage() {
  const { user } = usePortal();
  const { attempts, best } = usePracticeActivity(user?.id);
  const [filter, setFilter] = useState<PracticeMode | 'all'>('all');
  const visible = attempts.filter((attempt) => filter === 'all' || attempt.mode === filter);
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <div className="oc-workspace-page">
      <PageHeading title="Practice activity" description="Review your last 100 results saved in this browser." />
      <div className="oc-metrics mb-5">
        {Object.entries(PRACTICE_MODES).map(([mode, label]) => {
          const completed = best.filter((item) => item.mode === mode && item.score === item.total).length;
          return <div className="oc-metric" key={mode}><div className="oc-metric-header">{label}</div><strong>{completed}</strong><small>Perfect scores on distinct exercises</small></div>;
        })}
      </div>
      <div className="oc-panel p-5">
        <label className="grid max-w-xs gap-2 text-sm font-semibold">Practice type
          <select className="oc-practice-field" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
            <option value="all">All practice</option>
            {Object.entries(PRACTICE_MODES).map(([mode, label]) => <option key={mode} value={mode}>{label}</option>)}
          </select>
        </label>
        {visible.length ? (
          <div className="mt-4 overflow-auto">
            <table className="oc-practice-results">
              <caption className="sr-only">Practice results</caption>
              <thead><tr><th scope="col">Exercise</th><th scope="col">Type</th><th scope="col">Score</th><th scope="col">Completed</th></tr></thead>
              <tbody>
                {visible.map((attempt, index) => {
                  const to = practicePath(attempt.mode, attempt.exercise);
                  return (
                    <tr key={attempt.at + ':' + index}>
                      <td><Link className="oc-text-link" to={to}>{attempt.title}</Link></td>
                      <td>{PRACTICE_MODES[attempt.mode]}</td>
                      <td>{attempt.score}/{attempt.total}</td>
                      <td><time dateTime={attempt.at}>{date.format(Date.parse(attempt.at))}</time></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-5">
            <p className="cc-muted mb-3">{attempts.length ? 'No attempts for this practice type.' : 'Your results will appear after you complete a quiz or check an exercise.'}</p>
            <Link className="oc-secondary-button" to="/challenges">Browse MCQ practice</Link>
            {' '}<Link className="oc-secondary-button" to="/practice/coding">Browse coding practice</Link>
            {' '}<Link className="oc-secondary-button" to="/practice/sql">Browse SQL practice</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function StudyNotesPage() {
  const [params, setParams] = useSearchParams();
  const [subject, setSubject] = useState('All');
  const search = params.get('q') ?? '';
  const query = search.trim().toLowerCase();
  const subjects = ['All', ...Array.from(new Set([
    ...STUDY_NOTES.map((note) => note.subject),
    ...ALGOTUTOR_NOTES.map((note) => note.subject),
  ])).sort()];
  const notes = STUDY_NOTES.filter((note) =>
    (subject === 'All' || note.subject === subject)
    && [note.title, note.subject, ...note.points].join(' ').toLowerCase().includes(query));
  const imported = ALGOTUTOR_NOTES.filter((note) =>
    (subject === 'All' || note.subject === subject)
    && [note.title, note.subject, 'AlgoTutor'].join(' ').toLowerCase().includes(query));
  const hasFilters = Boolean(query) || subject !== 'All';

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Study notes" description="Review programming, SQL, AI evaluation, and interview fundamentals.">
        <Link to="/learn" className="oc-secondary-button">Learning tracks <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </PageHeading>
      <div className="oc-toolbar mb-5">
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold">
          <span className="sr-only">Search notes</span>
          <input className="oc-field w-full max-w-sm px-3 py-2 text-sm font-normal" type="search" value={search}
            placeholder="Search notes by keyword or topic"
            onChange={(event) => setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} />
        </label>
        <p className="cc-muted text-xs" role="status">
          Showing {notes.length} quick notes and {imported.length} PDF guides
        </p>
      </div>
      <div className="oc-search-filters mb-5" role="group" aria-label="Filter notes by subject">
        {subjects.map((item) => (
          <button key={item} type="button" className="oc-chip-button" aria-pressed={subject === item}
            onClick={() => setSubject(item)}>
            {item}
          </button>
        ))}
        {hasFilters && (
          <button type="button" className="oc-secondary-button" onClick={() => {
            setSubject('All');
            setParams({}, { replace: true });
          }}>Clear filters</button>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {notes.map((note) => (
          <article className="oc-panel p-5" key={note.title}>
            <span className="oc-category-tag">{note.subject}</span>
            <h2 className="cc-heading mt-3 text-lg font-bold">{note.title}</h2>
            <ul className="cc-muted mt-3 list-disc space-y-2 pl-5 text-sm leading-6">
              {note.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </article>
        ))}
        {!notes.length && !imported.length && (
          <div className="oc-panel p-6 md:col-span-2">
            <p className="cc-muted">No notes match your current search or subject filter.</p>
          </div>
        )}
      </div>
      {imported.length > 0 && (
        <section className="mt-7" aria-labelledby="algotutor-notes">
          <h2 className="cc-heading mb-3 text-xl font-bold" id="algotutor-notes">Topic PDF guides</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {imported.map((note) => (
              <li key={note.id} className="oc-panel oc-resource-card flex flex-col items-start gap-3 p-5">
                <span className="oc-category-tag">{note.subject}</span>
                <h3 className="cc-heading font-semibold">{note.title}</h3>
                <a className="oc-secondary-button mt-auto" href={note.pdf ?? ALGOTUTOR_NOTES_PORTAL}
                  target="_blank" rel="noreferrer">
                  {note.pdf ? 'Open PDF' : 'Open AlgoTutor notes'} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

const RESUME_SECTIONS = [
  { key: 'name', label: 'Full name', placeholder: 'e.g. Suriya Kumar' },
  { key: 'contact', label: 'Contact details', placeholder: 'Email · Phone · GitHub · LinkedIn · City' },
  { key: 'summary', label: 'Professional summary', placeholder: '2-3 lines summarizing your focus, strengths, and target role.' },
  { key: 'skills', label: 'Skills', placeholder: 'Languages, frameworks, databases, tools, and ML/AI stack' },
  { key: 'projects', label: 'Projects and experience', placeholder: 'Project or role title, stack, and measurable impact' },
  { key: 'education', label: 'Education', placeholder: 'Degree, institution, graduation year, and key coursework' },
] as const;

type ResumeKey = typeof RESUME_SECTIONS[number]['key'];
type ResumeData = Partial<Record<ResumeKey, string>>;

function readStoredResume(storageKey: string): ResumeData {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as ResumeData : {};
  } catch {
    return {};
  }
}

export function ResumeBuilderPage() {
  const { user, showToast } = usePortal();
  const storageKey = 'opencrow_resume_v1_' + (user?.id ?? 'guest');
  const [sections, setSections] = useState<ResumeData>(() => readStoredResume(storageKey));

  useEffect(() => {
    setSections(readStoredResume(storageKey));
  }, [storageKey]);

  function updateSection(key: ResumeKey, value: string) {
    setSections((current) => {
      const next = { ...current, [key]: value };
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Storage may be disabled. */ }
      return next;
    });
  }

  function clearResume() {
    setSections({});
    try { localStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
    showToast('Resume draft cleared');
  }

  const bodySections = RESUME_SECTIONS.slice(2).filter(({ key }) => Boolean(sections[key]?.trim()));
  const resume = [sections.name, sections.contact,
    ...bodySections.map(({ key, label }) => label.toUpperCase() + '\n' + sections[key]?.trim()),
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
    showToast('Resume downloaded');
  }

  async function copyResume() {
    if (!resume) return;
    try {
      await navigator.clipboard.writeText(resume);
      showToast('Resume copied to clipboard');
    } catch {
      showToast('Unable to copy automatically — select text from preview');
    }
  }

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Resume builder" description="Draft a structured resume saved in this browser, then export as text or print to PDF." />
      <div className="oc-resume-grid grid items-start gap-4 lg:grid-cols-2">
        <form className="oc-resume-form-col oc-panel grid gap-4 p-5" onSubmit={download}>
          {RESUME_SECTIONS.map(({ key, label, placeholder }, index) => (
            <label key={key} className="grid gap-2 text-sm font-semibold">
              {label}
              {index < 2
                ? <input className="oc-practice-field font-normal" required={key === 'name'} maxLength={240}
                    placeholder={placeholder} value={sections[key] ?? ''} onChange={(event) => updateSection(key, event.target.value)} />
                : <textarea className="oc-practice-field min-h-24 font-normal" maxLength={3000}
                    placeholder={placeholder} value={sections[key] ?? ''} onChange={(event) => updateSection(key, event.target.value)} />}
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="oc-dashboard-primary" disabled={!sections.name?.trim()}><Download size={17} aria-hidden="true" /> Download .txt</button>
            <button type="button" className="oc-secondary-button" disabled={!resume} onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print / PDF</button>
            <button type="button" className="oc-secondary-button" disabled={!resume} onClick={() => void copyResume()}><Copy size={16} aria-hidden="true" /> Copy text</button>
            <button type="button" className="oc-secondary-button" disabled={!resume} onClick={clearResume}><Trash2 size={16} aria-hidden="true" /> Clear</button>
          </div>
        </form>
        <section className="oc-resume-preview-panel oc-panel min-w-0 p-5" aria-labelledby="resume-preview">
          <div className="oc-resume-preview-actions mb-4 flex items-center justify-between gap-2">
            <h2 id="resume-preview" className="cc-heading text-lg font-bold">Live resume preview</h2>
            <span className="cc-muted text-xs">Auto-saved in browser</span>
          </div>
          {resume ? (
            <article className="oc-resume-sheet">
              <header className="oc-resume-sheet-header">
                <h3>{sections.name?.trim() || 'Your Name'}</h3>
                {sections.contact?.trim() && <p className="cc-muted mt-1 text-sm">{sections.contact.trim()}</p>}
              </header>
              {bodySections.map(({ key, label }) => (
                <section className="oc-resume-section" key={key}>
                  <h4>{label}</h4>
                  <p>{sections[key]?.trim()}</p>
                </section>
              ))}
            </article>
          ) : (
            <p className="cc-muted text-sm">Fill in your name and sections on the left to preview your formatted resume.</p>
          )}
        </section>
      </div>
    </div>
  );
}
