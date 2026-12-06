import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { BookOpen, Check, ClipboardList, Code2, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import lessons from '../data/technology-lessons.json';
import { LEARNING_ACTIVITIES } from '../types/learning-path';
import { nextTechnologyActivity, technologyActivityLabels } from '../data/technology-resume';
import type { ActivityResult, LearningActivity, TechnologyActivityChange } from '../types/learning-path';
import { LessonVideo } from './LessonVideo';

type Question = { question: string; options: string[] };
const catalog: Record<string, {
  title: string;
  reading: string;
  takeaway: string;
  video: { id: string; title: string };
  quiz: Question[];
  task: Question;
}> = lessons;
const activityCount = LEARNING_ACTIVITIES.length;

export function TechnologyLesson({ slug, exercise, pathHref }: { slug: string; exercise: string; pathHref: string }) {
  const { technologyActivity, technologyPath, completeTechnologyActivity } = usePortal();
  const lesson = catalog[slug];
  const activities = technologyActivity[slug] ?? {};
  const saved = technologyPath.some((step) => step.slug === slug);
  const completed = LEARNING_ACTIVITIES.filter((activity) => activities[activity]).length;
  const nextActivity = nextTechnologyActivity(activities);
  const inFlight = useRef(new Set<LearningActivity>());
  const [working, setWorking] = useState<Partial<Record<LearningActivity, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<LearningActivity, string>>>({});
  const [results, setResults] = useState<Partial<Record<'quiz' | 'task', ActivityResult>>>({});
  if (!lesson) return null;

  async function submit(change: TechnologyActivityChange) {
    const { activity } = change;
    if (inFlight.current.has(activity) || activities[activity]) return;
    inFlight.current.add(activity);
    setWorking((current) => ({ ...current, [activity]: true }));
    setErrors((current) => ({ ...current, [activity]: undefined }));
    try {
      const result = await completeTechnologyActivity(change);
      if (activity === 'quiz' || activity === 'task') setResults((current) => ({ ...current, [activity]: result }));
    } catch (error) {
      setErrors((current) => ({
        ...current, [activity]: error instanceof Error ? error.message : 'Progress could not be saved. Try again.',
      }));
    } finally {
      inFlight.current.delete(activity);
      setWorking((current) => ({ ...current, [activity]: false }));
    }
  }

  return <section className="oc-panel mb-5" aria-labelledby="technology-lesson-heading" id="technology-lesson">
    <header className="oc-panel-header">
      <div>
        <h2 id="technology-lesson-heading">Learning materials</h2>
        <p role="status">{completed} of {activityCount} activities completed</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {nextActivity && <a className="oc-secondary-button" href={'#technology-' + nextActivity}>
          Next: {technologyActivityLabels[nextActivity]}
        </a>}
        {saved && <Link className="oc-secondary-button" to={pathHref}>View dashboard progress</Link>}
      </div>
    </header>
    <div className="oc-lesson-grid">
      <article className="oc-lesson-card" aria-labelledby="technology-reading">
        <h3 id="technology-reading"><BookOpen size={18} aria-hidden="true" />Read · {lesson.title}</h3>
        <p>{lesson.reading}</p>
        <p><strong className="cc-heading">Key takeaway</strong> {lesson.takeaway}</p>
        {errors.reading && <p role="alert">{errors.reading}</p>}
        <button className="oc-secondary-button" type="button" disabled={working.reading || activities.reading}
          onClick={() => void submit({ slug, activity: 'reading' })}>
          {activities.reading && <Check size={16} aria-hidden="true" />}
          {activities.reading ? 'Reading complete' : working.reading ? 'Saving…' : 'Mark reading complete'}
        </button>
      </article>
      <article className="oc-lesson-card" aria-labelledby="technology-video">
        <h3 id="technology-video"><Video size={18} aria-hidden="true" />YouTube video</h3>
        <p>{lesson.video.title}</p>
        <LessonVideo video={lesson.video} onEnd={() => void submit({ slug, activity: 'video' })} />
        {errors.video && <p role="alert">{errors.video}</p>}
        <button className="oc-secondary-button" type="button" disabled={working.video || activities.video}
          onClick={() => void submit({ slug, activity: 'video' })}>
          {activities.video && <Check size={16} aria-hidden="true" />}
          {activities.video ? 'Video complete' : working.video ? 'Saving…' : 'Mark video watched'}
        </button>
      </article>
      <KnowledgeCheck activity="quiz" questions={lesson.quiz} done={Boolean(activities.quiz)} working={Boolean(working.quiz)}
        result={results.quiz} error={errors.quiz} onSubmit={(answers) => void submit({ slug, activity: 'quiz', answers })} />
      <KnowledgeCheck activity="task" questions={[lesson.task]} done={Boolean(activities.task)} working={Boolean(working.task)}
        exercise={exercise} result={results.task} error={errors.task}
        onSubmit={(answers) => void submit({ slug, activity: 'task', answers })} />
    </div>
  </section>;
}

function KnowledgeCheck({ activity, questions, exercise, done, working, result, error, onSubmit }: {
  activity: 'quiz' | 'task';
  questions: Question[];
  exercise?: string;
  done: boolean;
  working: boolean;
  result?: ActivityResult;
  error?: string;
  onSubmit: (answers: number[]) => void;
}) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const quiz = activity === 'quiz';
  const title = quiz ? 'Knowledge quiz' : 'Practice task';
  const heading = 'technology-' + activity;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (done || working || Object.keys(picked).length !== questions.length) return;
    onSubmit(questions.map((_, i) => picked[i]));
  }
  return <form className="oc-lesson-card" aria-labelledby={heading} onSubmit={submit}>
    <h3 id={heading}>{quiz ? <ClipboardList size={18} aria-hidden="true" /> : <Code2 size={18} aria-hidden="true" />}{title}</h3>
    {exercise && <p>{exercise}</p>}
    {!done || result ? questions.map(({ question, options }, index) => <fieldset key={question} disabled={done || working}>
      <legend>{question}</legend>
      {options.map((option, optionIndex) => <label key={option}>
        <input type="radio" name={activity + '-' + index} value={optionIndex}
          checked={picked[index] === optionIndex}
          onChange={() => setPicked((current) => ({ ...current, [index]: optionIndex }))} />
        <span>{option}</span>
      </label>)}
      {result?.feedback[index] && <p className="mt-2">
        <strong className="cc-heading">{result.feedback[index].correct ? 'Correct.' : 'Try again.'}</strong> {result.feedback[index].explanation}
      </p>}
    </fieldset>) : <p>This activity is complete and saved to your account.</p>}
    {error && <p role="alert">{error}</p>}
    {done ? <p className="oc-lesson-complete" role="status"><Check size={17} aria-hidden="true" />{title} complete</p>
      : <button className="oc-secondary-button" type="submit" disabled={working || Object.keys(picked).length !== questions.length}>
        {working ? 'Checking…' : quiz ? 'Check quiz' : 'Check task'}
      </button>}
  </form>;
}
