import { useState } from 'react';
import { ArrowUpRight, BookOpen, BriefcaseBusiness } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PageHeading } from '../components/PageHeading';
import { PracticeQuiz } from '../components/PracticeQuiz';
import { usePortal } from '../context/PortalContext';
import { COMPANIES, COMPANY_MCQS, COMPANY_PREP_ROOT, COMPANY_QUESTIONS, companyQuestionPath } from '../data/company-prep';
import type { CompanyQuestion } from '../data/company-prep';
import { PRACTICE_MODES, usePracticeActivity } from '../data/practice-activity';
import type { PracticeAttempt } from '../data/practice-activity';
import { PracticeEditor } from './PracticePages';

function solved(question: CompanyQuestion, attempts: PracticeAttempt[]) {
  return attempts.some((attempt) => attempt.mode === question.type && attempt.exercise === question.id && attempt.score === attempt.total);
}

function progress(questions: CompanyQuestion[], attempts: PracticeAttempt[]) {
  return questions.filter((question) => solved(question, attempts)).length;
}

function difficultyBreakdown(questions: CompanyQuestion[]) {
  const difficulties = Array.from(new Set(questions.map(({ difficulty }) => difficulty)));
  return difficulties.map((difficulty) => questions.filter((question) => question.difficulty === difficulty).length + ' ' + difficulty).join(' · ');
}

export function CompanyPreparationPage() {
  const { user } = usePortal();
  const { best } = usePracticeActivity(user?.id);
  const [search, setSearch] = useState('');
  const visible = COMPANIES.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Company Preparation" description="Explore original OpenCrow practice tracks for technical interviews. Tracks are independently authored and unaffiliated with the named companies.">
        <Link className="oc-secondary-button" to={COMPANY_PREP_ROOT + '/ai'}>AI interview Q&amp;A <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </PageHeading>
      <label className="mb-5 grid max-w-sm gap-2 text-sm font-semibold">
        Search companies
        <input className="oc-practice-field" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(({ id, name }) => {
          const questions = COMPANY_QUESTIONS.filter(({ company }) => company === id);
          return <Link className="oc-metric" key={id} to={COMPANY_PREP_ROOT + '/' + id}>
            <span className="oc-metric-header"><BriefcaseBusiness size={18} aria-hidden="true" /> {name}</span>
            <strong>{questions.length} questions</strong>
            <small>{progress(questions, best)} of {questions.length} solved</small>
          </Link>;
        })}
      </div>
      {!visible.length && <p className="cc-muted" role="status">No companies match your search.</p>}
    </div>
  );
}

export function CompanyTrackPage({ lesson = false }: { lesson?: boolean }) {
  const { company: companyId } = useParams();
  const company = COMPANIES.find(({ id }) => id === companyId);
  if (!company || (lesson && company.id !== 'amazon')) return <Navigate to={COMPANY_PREP_ROOT} replace />;
  const trackPath = COMPANY_PREP_ROOT + '/' + company.id;
  const allQuestions = COMPANY_QUESTIONS.filter((question) => question.company === company.id);
  const lessonQuestions = allQuestions.filter((question) => question.lesson === 'lesson-1');
  return <CompanyTrack key={trackPath + ':' + lesson}
    title={lesson ? 'Lesson 1' : company.name + ' interview practice'}
    description={lesson ? 'Amazon interview practice · Original coding problems from easy to medium.' : 'Original OpenCrow practice for this track. Questions are independently authored and unaffiliated.'}
    questions={lesson ? lessonQuestions : allQuestions}
    lessonQuestions={lesson ? [] : lessonQuestions}
    lessonPath={trackPath + '/lesson-1'}
    backTo={lesson ? trackPath : COMPANY_PREP_ROOT}
    backLabel={lesson ? 'Amazon interview practice' : 'Company Preparation'} />;
}

function CompanyTrack({ title, description, questions, lessonQuestions, lessonPath, backTo, backLabel }: {
  title: string; description: string; questions: CompanyQuestion[]; lessonQuestions: CompanyQuestion[];
  lessonPath: string; backTo: string; backLabel: string;
}) {
  const { user } = usePortal();
  const { best } = usePracticeActivity(user?.id);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [remainingOnly, setRemainingOnly] = useState(false);
  const topics = Array.from(new Set(questions.map((question) => question.topic)));
  const difficulties = Array.from(new Set(questions.map((question) => question.difficulty)));
  const visible = questions.filter((question) => (!topic || question.topic === topic)
    && (!difficulty || question.difficulty === difficulty) && (!remainingOnly || !solved(question, best)));
  const nextQuestion = questions.find((question) => !solved(question, best));

  return (
    <div className="oc-workspace-page">
      <Link className="oc-text-link mb-4 inline-flex" to={backTo}>← {backLabel}</Link>
      <PageHeading title={title} description={description}>
        {nextQuestion && <Link className="oc-secondary-button" to={companyQuestionPath(nextQuestion)}>
          Next unsolved question <ArrowUpRight size={16} aria-hidden="true" />
        </Link>}
      </PageHeading>
      {!!lessonQuestions.length && <Link className="oc-metric mb-5 max-w-xl" to={lessonPath}>
        <span className="oc-metric-header"><BookOpen size={18} aria-hidden="true" /> Coding problems</span>
        <strong>Lesson 1</strong>
        <small>{lessonQuestions.length} problems · {difficultyBreakdown(lessonQuestions)}</small>
        <small>{progress(lessonQuestions, best)} of {lessonQuestions.length} solved</small>
      </Link>}
      <section className="oc-panel p-4 sm:p-6" aria-labelledby="company-question-list">
        <h2 className="cc-heading text-lg font-bold" id="company-question-list">{lessonQuestions.length ? 'Track questions' : 'Practice questions'}</h2>
        <p className="cc-muted mt-1 text-sm" role="status">
          Showing {visible.length} of {questions.length} · {progress(questions, best)} of {questions.length} solved
        </p>
        <div className="my-4 grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-2 text-sm font-semibold">Topic
            <select className="oc-practice-field" value={topic} onChange={(event) => setTopic(event.target.value)}>
              <option value="">All topics</option>
              {topics.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-2 text-sm font-semibold">Difficulty
            <select className="oc-practice-field" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
              <option value="">All difficulties</option>
              {difficulties.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={remainingOnly} onChange={(event) => setRemainingOnly(event.target.checked)} />
            Unsolved questions only
          </label>
          {(topic || difficulty || remainingOnly) && <button className="oc-secondary-button" type="button"
            onClick={() => { setTopic(''); setDifficulty(''); setRemainingOnly(false); }}>Clear filters</button>}
        </div>
        {visible.length ? <ol className="divide-y divide-[var(--borderColor)]">
          {visible.map((question) => <li key={question.id}>
            <Link className="flex items-center justify-between gap-3 py-3" to={companyQuestionPath(question)}>
              <span className="min-w-0">
                <strong className="cc-heading block break-words">{question.title}</strong>
                <span className="cc-muted text-sm">{PRACTICE_MODES[question.type]} · {question.topic} · {question.difficulty}</span>
              </span>
              {solved(question, best) ? <span className="cc-mint text-sm">Solved</span> : <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />}
            </Link>
          </li>)}
        </ol> : <p className="cc-muted py-3 text-sm">No questions match these filters.</p>}
      </section>
    </div>
  );
}

export function CompanyQuestionPage({ lesson = false }: { lesson?: boolean }) {
  const { company: companyId, questionId } = useParams();
  const company = COMPANIES.find(({ id }) => id === companyId);
  if (!company) return <Navigate to={COMPANY_PREP_ROOT} replace />;
  const trackPath = COMPANY_PREP_ROOT + '/' + company.id;
  const backTo = lesson && company.id === 'amazon' ? trackPath + '/lesson-1' : trackPath;
  const question = COMPANY_QUESTIONS.find((item) =>
    item.id === questionId && item.company === company.id && Boolean(item.lesson) === lesson);
  if (!question) return <Navigate to={backTo} replace />;
  const trackLabel = company.name + ' interview practice' + (question.lesson ? ' · Lesson 1' : '');
  if (question.type === 'quiz') {
    const mcq = COMPANY_MCQS[question.id];
    const difficulty = question.difficulty === 'Medium' ? 'Medium' : 'Easy';
    return <PracticeQuiz key={question.id} backTo={backTo} trackLabel={trackLabel}
      active={{ id: question.id, title: question.title, technology: question.topic, difficulty, questions: [mcq] }} />;
  }
  return <PracticeEditor mode={question.type} question={question} backTo={backTo} trackLabel={trackLabel} />;
}
