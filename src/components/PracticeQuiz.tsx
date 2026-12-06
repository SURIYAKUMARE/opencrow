import { useState } from 'react';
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
  const score = active.questions.filter((q, i) => picked[i] === q.correctIndex).length;
  const canReveal = done || Boolean(backTo && best.some((attempt) => attempt.mode === 'quiz' && attempt.exercise === active.id));
  return (
    <div className="oc-workspace-page oc-workspace-page-narrow">
      {backTo ? <Link className="oc-text-link mb-4 inline-flex" to={backTo}>← Back to track</Link> : (
        <button type="button" onClick={onBack} className="oc-text-link mb-4">← Back to MCQ practice</button>
      )}
      {trackLabel && <p className="cc-muted mb-3 text-sm">{trackLabel}</p>}
      <div className="cc-card p-6">
        <h1 className="oc-page-title">{active.title}</h1>
        <p className="cc-muted mt-1 text-sm">{active.questions.length} practice questions</p>
        <div className="mt-5 space-y-4">
          {active.questions.map((q, idx) => (
            <div key={idx} className="rounded-lg border border-[var(--borderColor)] p-4">
              <div className="cc-heading mb-2 text-sm font-bold">{q.question}</div>
              <div className="space-y-2">
                {q.options.map((o, oIdx) => (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={done}
                    aria-pressed={picked[idx] === oIdx}
                    onClick={() => setPicked((p) => ({ ...p, [idx]: oIdx }))}
                    className={`block w-full rounded-lg border px-3 py-2 text-left text-xs ${
                      done && !backTo && oIdx === q.correctIndex
                        ? 'border-emerald-500 bg-emerald-500/15'
                        : picked[idx] === oIdx
                        ? 'border-[var(--oc-accent)] bg-[var(--oc-accent-soft)]'
                        : 'border-[var(--borderColor)]'
                    }`}
                  >
                    {o}
                  </button>
                ))}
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
            disabled={Object.keys(picked).length !== active.questions.length}
            onClick={() => {
              setDone(true);
              recordAttempt({ mode: 'quiz', exercise: active.id, title: active.title, score, total: active.questions.length });
              showToast('Challenge completed');
            }}
            className="mt-5 w-full rounded-lg oc-btn-gradient py-2.5 text-xs font-bold text-white"
          >
            Complete Challenge
          </button>
        ) : (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[var(--oc-accent-soft)] p-4 text-sm font-bold text-[var(--oc-accent)]">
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
