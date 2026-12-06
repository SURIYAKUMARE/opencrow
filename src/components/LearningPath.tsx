import { useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Bookmark, Check, GraduationCap, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardPath, isAdministrator, usePortal } from '../context/PortalContext';
import type { AccountRole } from '../context/PortalContext';
import { TECHNOLOGIES } from '../data/content';
import type { LearningPathChange } from '../types/learning-path';
import { LEARNING_ACTIVITIES } from '../types/learning-path';
import { LearningCertificates } from './LearningCertificate';
import { nextTechnologyActivity, technologyActivityLabels, technologyResumeHref } from '../data/technology-resume';

const hubNames = new Map(TECHNOLOGIES.map(({ slug, name }) => [slug, name]));

export function learningPathHref(role?: AccountRole) {
  return dashboardPath(role) + (isAdministrator(role) ? '#admin-learning' : '#learning-path');
}

export function SaveTechnologyHub({ slug, name }: { slug: string; name: string }) {
  const { technologyPath, updateLearningPath } = usePortal();
  const [pending, setPending] = useState(false);
  const saved = technologyPath.some((step) => step.slug === slug);

  return <button type="button" className="oc-secondary-button oc-save-hub"
    aria-label={'Save ' + name + ' to learning path'} aria-pressed={saved} disabled={pending}
    onClick={async () => {
      setPending(true);
      try { await updateLearningPath({ operation: saved ? 'remove' : 'save', slug }); }
      finally { setPending(false); }
    }}>
    {saved ? <Check size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
    {saved ? 'Saved to path' : 'Save to path'}
  </button>;
}

export function LearningPath({ id = 'learning-path' }: { id?: string }) {
  const { technologyPath, technologyActivity, updateLearningPath } = usePortal();
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const completed = technologyPath.filter((step) => step.completed).length;
  const nextStep = technologyPath.find(({ slug }) => nextTechnologyActivity(technologyActivity[slug]));
  const nextActivity = nextStep && nextTechnologyActivity(technologyActivity[nextStep.slug]);
  const activityTotal = technologyPath.length * LEARNING_ACTIVITIES.length;
  const activitiesDone = technologyPath.reduce((total, step) => total + (step.activitiesDone ?? 0), 0);

  async function change(input: LearningPathChange) {
    if (busy) return;
    setBusy(true);
    try {
      const updated = await updateLearningPath(input);
      if (updated && input.operation === 'remove') heading.current?.focus({ preventScroll: true });
    } finally {
      setBusy(false);
    }
  }

  return <section className="oc-panel oc-learning-path" id={id} aria-labelledby={id + '-heading'}>
    <header className="oc-panel-header">
      <div>
        <h2 ref={heading} tabIndex={-1} id={id + '-heading'}>My technology learning path</h2>
        <p role="status">{technologyPath.length
          ? `${completed} of ${technologyPath.length} hubs completed`
          : 'Save hubs from the directory to plan what you want to learn.'}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="oc-secondary-button" to="/technologies"><GraduationCap size={17} aria-hidden="true" /> Browse technology hubs</Link>
        <Link className="oc-secondary-button" to="/technologies/roadmaps">Guided roadmaps</Link>
      </div>
    </header>
    {technologyPath.length > 0 && <>
      <div className="oc-learning-path-progress">
        <div className="oc-learning-activity-summary">
          <p className="mb-1 text-sm cc-muted">{activitiesDone} of {activityTotal} activities completed</p>
          <progress aria-label="Technology learning path activity progress" value={activitiesDone} max={activityTotal} />
        </div>
        {nextStep && nextActivity && <div className="grid gap-1">
          <Link className="oc-secondary-button justify-self-start" to={technologyResumeHref(nextStep.slug, nextActivity)}>
            Continue learning <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="text-sm cc-muted">{hubNames.get(nextStep.slug)} · {technologyActivityLabels[nextActivity]}</p>
        </div>}
      </div>
      <ol className="oc-learning-path-steps" aria-label="Learning path steps" aria-busy={busy}>
        {technologyPath.map((step, index) => {
          const { slug, completed: done, activitiesDone = 0, manuallyCompleted = done } = step;
          const autoCompleted = activitiesDone === LEARNING_ACTIVITIES.length;
          const name = hubNames.get(slug) ?? slug;
          const previous = technologyPath[index - 1];
          const following = technologyPath[index + 1];
          return <li key={slug}>
            <div className="oc-learning-step-main">
              <span className="oc-learning-step-number" aria-hidden="true">{index + 1}</span>
              <div className="min-w-0">
                <Link className="oc-text-link break-words" to={'/technologies/' + slug}>{name}</Link>
                <span className="block text-sm cc-muted">
                  {autoCompleted ? 'Completed' : manuallyCompleted ? 'Marked complete' : 'In progress'} · {activitiesDone}/{LEARNING_ACTIVITIES.length} activities
                </span>
              </div>
            </div>
            <div className="oc-learning-step-actions">
              {!autoCompleted && <button className="oc-secondary-button" type="button" disabled={busy}
                aria-label={(manuallyCompleted ? 'Mark incomplete: ' : 'Mark complete: ') + name}
                onClick={() => change({ operation: 'complete', slug, completed: !manuallyCompleted })}>
                <Check size={16} aria-hidden="true" />{manuallyCompleted ? 'Mark incomplete' : 'Mark complete'}
              </button>}
              <button className="oc-secondary-button" type="button" disabled={busy || !previous} aria-label={'Move up: ' + name} title="Move up"
                onClick={() => previous && change({ operation: 'move', slug, relativeTo: previous.slug, placement: 'before' })}>
                <ArrowUp size={17} aria-hidden="true" />
              </button>
              <button className="oc-secondary-button" type="button" disabled={busy || !following} aria-label={'Move down: ' + name} title="Move down"
                onClick={() => following && change({ operation: 'move', slug, relativeTo: following.slug, placement: 'after' })}>
                <ArrowDown size={17} aria-hidden="true" />
              </button>
              <button className="oc-secondary-button" type="button" disabled={busy} aria-label={'Remove from path: ' + name} title="Remove from path"
                onClick={() => change({ operation: 'remove', slug })}>
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </li>;
        })}
      </ol>
    </>}
    <LearningCertificates />
  </section>;
}
