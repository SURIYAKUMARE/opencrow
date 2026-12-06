import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Route as RouteIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { learningPathHref } from '../components/LearningPath';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import { TECHNOLOGIES } from '../data/content';
import roadmaps from '../data/technology-roadmaps.json';
import { nextTechnologyActivity, technologyResumeHref } from '../data/technology-resume';

const hubNames = new Map(TECHNOLOGIES.map(({ slug, name }) => [slug, name]));

export function TechnologyRoadmapsPage() {
  const { user, technologyPath, technologyActivity, updateLearningPath } = usePortal();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const saved = new Set(technologyPath.map(({ slug }) => slug));

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Technology roadmaps" description="Choose a goal and add an ordered set of technology hubs to your learning path.">
        <Link className="oc-secondary-button" to="/technologies"><ArrowLeft size={16} aria-hidden="true" /> Technology directory</Link>
        <Link className="oc-secondary-button" to={learningPathHref(user?.role)}>My learning path</Link>
      </PageHeading>
      <p className="sr-only" role="status">{feedback}</p>
      <ul className="oc-roadmap-grid">
        {roadmaps.map((roadmap) => {
          const missing = roadmap.hubs.filter((slug) => !saved.has(slug));
          const done = roadmap.hubs.filter((slug) => !nextTechnologyActivity(technologyActivity[slug])).length;
          return <li className="oc-panel oc-roadmap-card" key={roadmap.id}>
            <header className="oc-roadmap-header">
              <RouteIcon className="oc-list-icon" size={21} aria-hidden="true" />
              <div>
                <h2 className="cc-heading font-bold">{roadmap.title}</h2>
                <p className="cc-muted mt-1 text-sm">{roadmap.outcome}</p>
              </div>
            </header>
            <div className="oc-roadmap-progress">
              <p className="text-sm cc-muted">{done} of {roadmap.hubs.length} hubs completed</p>
              <progress value={done} max={roadmap.hubs.length} aria-label={roadmap.title + ' progress'} />
            </div>
            <ol className="oc-roadmap-steps" aria-label={roadmap.title + ' sequence'}>
              {roadmap.hubs.map((slug, index) => {
                const activity = nextTechnologyActivity(technologyActivity[slug]);
                return <li key={slug}>
                  <span className="oc-learning-step-number" aria-hidden="true">{index + 1}</span>
                  <Link className="oc-text-link break-words" to={technologyResumeHref(slug, activity)}>{hubNames.get(slug)}</Link>
                  <span className="text-sm cc-muted">{!activity ? 'Completed' : saved.has(slug) ? 'Saved' : 'To do'}</span>
                </li>;
              })}
            </ol>
            {missing.length ? <button className="oc-secondary-button min-h-11 justify-self-start" type="button"
              disabled={pendingId !== null}
              onClick={async () => {
                setPendingId(roadmap.id);
                setFeedback('');
                try {
                  if (await updateLearningPath({ operation: 'add-roadmap', roadmapId: roadmap.id })) {
                    setFeedback(roadmap.title + ' is ready in your learning path.');
                  }
                } finally {
                  setPendingId(null);
                }
              }}>
              {pendingId === roadmap.id ? 'Adding roadmap…' : `Add ${missing.length} ${missing.length === 1 ? 'hub' : 'hubs'} to my path`}
              <ArrowRight size={16} aria-hidden="true" />
            </button> : <Link className="oc-secondary-button min-h-11 justify-self-start" to={learningPathHref(user?.role)}>
              <Check size={16} aria-hidden="true" /> Open my learning path
            </Link>}
          </li>;
        })}
      </ul>
    </div>
  );
}
