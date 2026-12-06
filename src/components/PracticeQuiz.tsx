import { useState } from 'react';
import { CheckCircle2, CircleX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { usePracticeActivity } from '../data/practice-activity';
import type { SkillChallenge } from '../types/portal';

export function PracticeQuiz({ active, onBack, backTo, trackLabel }: {
  active: SkillChallenge;
  onBack?: () => void;
  backTo?: string;
  trackLabel?: string;
}) {
  const { user, showToast } = usePortal();
  const { best, recordAttempt } = usePracticeActivity(user?.id);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const answeredCount = Object.keys(picked).length;
  const score = active.questions.filter((q, i) => picked[i] === q.correctIndex).length;
  const canReveal = done || Boolean(backTo && best.some((attempt) => attempt.mode === 'quiz' && attempt.exercise === active.id));
  return (
    <div className="oc-workspace-page oc-workspace-page-narrow">
      {backTo ? <Link className="oc-text-link mb-4 inline-flex" to={backTo}>← Back to track</Link> : (
        <button type="button" onClick={onBack} className="oc-text-link mb-4">← Back to MCQ practice</button>
      )}
      {trackLabel && <p className="cc-muted mb-3 text-sm">{trackLabel}</p>}
      <div className="cc-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="oc-page-title">{active.title}</h1>
            <p className="cc-muted mt-1 text-sm">{answeredCount} of {active.questions.length} answered</p>
          </div>
          <span className="oc-category-tag">{active.technology} · {active.difficulty}</span>
        </div>
        <progress className="oc-quiz-progress mt-4" max={active.questions.length} value={answeredCount} aria-label="Quiz progress" />
        <div className="mt-5 space-y-4">
          {active.questions.map((q, idx) => (
            <div key={idx} className="rounded-xl border border-[var(--borderColor)] bg-[var(--elevatedBg)]/40 p-4">
              <div className="cc-heading mb-3 text-sm font-bold">{idx + 1}. {q.question}</div>
              <div className="space-y-2">
                {q.options.map((o, oIdx) => {
                  const selected = picked[idx] === oIdx;
                  const showCorrect = done && !backTo && oIdx === q.correctIndex;
                  const showWrong = done && !backTo && selected && oIdx !== q.correctIndex;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={done}
                      aria-pressed={selected}
                      onClick={() => setPicked((p) => ({ ...p, [idx]: oIdx }))}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        showCorrect
                          ? 'border-emerald-500 bg-emerald-500/15 text-[var(--headingColor)]'
                          : showWrong
                            ? 'border-rose-500 bg-rose-500/15 text-[var(--headingColor)]'
                            : selected
                              ? 'border-[var(--oc-accent)] bg-[var(--oc-accent-soft)] text-[var(--headingColor)]'
                              : 'border-[var(--borderColor)] hover:border-[var(--oc-accent)]'
                      }`}
                    >
                      <span>{o}</span>
                      {showCorrect && <CheckCircle2 size={16} className="cc-mint shrink-0" aria-hidden="true" />}
                      {showWrong && <CircleX size={16} className="shrink-0 text-[var(--oc-danger)]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              {canReveal && (backTo ? (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-semibold">Reveal answer and explanation</summary>
                  <p className="cc-muted mt-2">{q.options[q.correctIndex]} · {q.explanation}</p>
                </details>
              ) : <p className="mt-3 text-sm cc-muted">{q.explanation}</p>)}
            </div>
          ))}
        </div>
        {!done ? (
          <button
            type="button"
            disabled={answeredCount !== active.questions.length}
            onClick={() => {
              setDone(true);
              recordAttempt({ mode: 'quiz', exercise: active.id, title: active.title, score, total: active.questions.length });
              showToast('Challenge completed');
            }}
            className="mt-5 w-full rounded-lg oc-btn-gradient py-3 text-xs font-bold text-white"
          >
            {answeredCount === active.questions.length ? 'Submit quiz' : `Answer all ${active.questions.length} questions to submit`}
          </button>
        ) : (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--oc-accent-soft)] p-4 text-sm font-bold text-[var(--oc-accent)]">
            <p role="status">Scored {score} of {active.questions.length}</p>
            <div className="flex flex-wrap gap-2">
              <button className="oc-secondary-button" type="button" onClick={() => { setPicked({}); setDone(false); }}>Retry quiz</button>
              <Link className="oc-secondary-button" to="/practice/activity">View activity</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
