import { EmptyState } from '../components/EmptyState';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeading } from '../components/PageHeading';
import React, { useState } from 'react';
import {
  Award,
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Lightbulb,
  MapPin,
  Mic,
  Sparkles,
  Terminal,
  ThumbsUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  CHALLENGES,
  CHAPTERS,
  LEARNING_PATHS,
  SPEAKERS,
  STORIES,
} from '../data/community';
import { useCatalog, usePortal } from '../context/PortalContext';
import { SourceCards } from '../components/SourceCards';
import { CertificationExam, IdeaItem, SkillChallenge } from '../types/portal';
import { usePracticeActivity } from '../data/practice-activity';

export const LearnPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const path = LEARNING_PATHS.find((p) => p.id === params.get('track')) ?? LEARNING_PATHS[0];

  if (!path) return (
    <div className="oc-workspace-page">
      <PageHeading title="Learning tracks" />
      <EmptyState icon={Terminal} title="No learning tracks yet" description="Use the technology directory to find topics to explore."><Link className="oc-secondary-button" to="/technologies">Browse technologies</Link></EmptyState>
    </div>
  );

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Learning tracks" description="Follow lessons from Google, fast.ai, and Hugging Face at your own pace." />

      <div className="mb-6 flex flex-wrap gap-3">
        {LEARNING_PATHS.map((lp) => (
          <button
            key={lp.id}
            type="button"
            onClick={() => setParams({ track: lp.id })}
            aria-pressed={lp.id === path.id}
            className={`rounded-lg border px-4 py-3 text-left transition ${
              lp.id === path.id
                ? 'border-[#0086DC] bg-[var(--oc-accent-soft)]'
                : 'cc-card hover:border-[var(--oc-accent)]/50'
            }`}
          >
            <div className="text-[11px] font-bold text-[var(--brandMint)]">
              {lp.source} • {lp.modules.length} lessons
            </div>
            <div className="cc-heading text-sm font-bold">{lp.title}</div>
          </button>
        ))}
      </div>

      <div className="cc-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--borderColor)] pb-4">
          <div>
            <h2 className="cc-heading text-xl font-bold">{path.title}</h2>
            <p className="cc-muted mt-1 text-xs">{path.description}</p>
          </div>
          <span className="rounded bg-[#67F5DC]/15 px-3 py-1 text-xs font-bold text-[#0B8B79]">
            {path.level}
          </span>
        </div>

        <div className="space-y-4">
          {path.modules.map((mod) => (
            <div
              key={mod.url}
              className="rounded-lg border border-[var(--borderColor)] bg-[var(--elevatedBg)]/70 p-4"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-bold cc-heading">
                  <Terminal className="h-4 w-4 text-[var(--oc-accent)]" /> {mod.title}
                </span>
              </div>
              <p className="cc-muted mt-2 text-xs leading-relaxed">{mod.summary}</p>
              <a className="oc-text-link mt-3" href={mod.url} target="_blank" rel="noreferrer"
                aria-label={'Open lesson: ' + mod.title}>
                Open lesson <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CertificationPage: React.FC = () => {
  const { user, showToast } = usePortal();
  const providers = useCatalog('credentials');
  const [activeExam, setActiveExam] = useState<CertificationExam | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const startExam = (exam: CertificationExam) => {
    setActiveExam(exam);
    setAnswers({});
    setSubmitted(false);
  };

  if (activeExam) {
    const correctCount = activeExam.questions.filter(
      (q, i) => answers[i] === q.correctIndex
    ).length;
    const scorePct = Math.round((correctCount / activeExam.questions.length) * 100);
    const passed = scorePct >= activeExam.passingScore;

    return (
      <div className="oc-workspace-page oc-workspace-page-narrow">
        <button
          type="button"
          onClick={() => setActiveExam(null)}
          className="mb-4 text-xs font-semibold text-[var(--oc-accent)] hover:underline"
        >
          ← Back to Certifications
        </button>

        <div className="cc-card p-6 sm:p-8">
          <div className="mb-6 border-b border-[var(--borderColor)] pb-4">
            <span className="font-mono text-xs font-bold uppercase text-[var(--brandMint)]">
              {activeExam.technology} • {activeExam.level}
            </span>
            <h1 className="oc-page-title">{activeExam.title}</h1>
            <p className="cc-muted mt-1 text-xs">
              Passing threshold: {activeExam.passingScore}% • {activeExam.questions.length} questions
            </p>
          </div>

          <div className="space-y-6">
            {activeExam.questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-lg border border-[var(--borderColor)] p-4"
              >
                <div className="cc-heading mb-3 text-sm font-bold">
                  {qIdx + 1}. {q.question}
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = answers[qIdx] === oIdx;
                    const isRight = q.correctIndex === oIdx;
                    let cls =
                      'border-[var(--borderColor)] hover:border-[var(--oc-accent)] ';
                    if (submitted) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-500/15';
                      else if (selected) cls = 'border-rose-500 bg-rose-500/15';
                    } else if (selected) {
                      cls = 'border-[#0086DC] bg-[var(--oc-accent-soft)]';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`block w-full rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="mt-2.5 text-xs text-[var(--brandMint)]">Explanation: {q.explanation}</p>
                )}
              </div>
            ))}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="mt-6 w-full rounded-lg bg-[var(--mainBlue)] py-3 text-sm font-bold text-white hover:bg-[var(--oc-primary-hover)]"
            >
              Submit & Grade Exam
            </button>
          ) : (
            <div className="mt-6 rounded-lg border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-6 text-center">
              <Award className="mx-auto h-10 w-10 text-[var(--brandMint)]" />
              <h2 className="mt-2 text-xl font-extrabold">
                Score: {scorePct}% ({correctCount}/{activeExam.questions.length})
              </h2>
              <p className="mt-1 text-xs cc-muted">
                {passed
                  ? `Congratulations ${user?.name || 'Developer'}! You passed ${activeExam.title}.`
                  : `You need ${activeExam.passingScore}% to earn the certificate. Review the explanations above and retry!`}
              </p>
              {passed && (
                <div className="mt-4 rounded border border-[var(--borderColor)] bg-[var(--surfaceBg)] p-4 text-xs">
                  <div className="font-mono uppercase tracking-widest text-[var(--brandMint)]">
                    Assessment result
                  </div>
                  <div className="mt-1 text-base font-bold">{user?.name || 'Participant'}</div>
                  <div className="cc-muted">{activeExam.title}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Certifications" description="Explore credentials and exam details from official providers." />
      <section className="mb-6" aria-labelledby="certification-providers-heading">
        <h2 id="certification-providers-heading" className="cc-heading mb-3 font-bold">Certification providers</h2>
        <SourceCards resources={providers} action="View certification" />
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {CERTIFICATIONS.map((c) => (
          <div key={c.id} className="cc-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="rounded bg-[var(--oc-accent-soft)] px-2.5 py-0.5 font-bold text-[var(--oc-accent)]">
                  {c.technology}
                </span>
                <span className="font-mono text-[var(--brandMint)]">{c.level}</span>
              </div>
              <h2 className="cc-heading mt-3 text-lg font-bold">{c.title}</h2>
              <p className="cc-muted mt-2 text-xs leading-relaxed">{c.description}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs cc-muted">
                <span>{c.totalQuestions} questions</span>
                <span>• {c.durationMinutes} mins</span>
                <span>• Pass: {c.passingScore}%</span>
                <span>• {c.enrolled} enrolled</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => startExam(c)}
              className="mt-5 w-full rounded-lg bg-[var(--mainBlue)] py-2.5 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
            >
              Launch Exam Now →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChallengesPage: React.FC = () => {
  const { user, showToast } = usePortal();
  const { attempts, recordAttempt } = usePracticeActivity(user?.id);
  const [active, setActive] = useState<SkillChallenge | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [params, setParams] = useSearchParams();
  const topics = Array.from(new Set(CHALLENGES.map((challenge) => challenge.technology))).sort();
  const topic = topics.find((item) => item === params.get('topic')) ?? '';
  const visible = topic ? CHALLENGES.filter((challenge) => challenge.technology === topic) : CHALLENGES;

  if (active) {
    const score = active.questions.filter((q, i) => picked[i] === q.correctIndex).length;
    return (
      <div className="oc-workspace-page oc-workspace-page-narrow">
        <button
          type="button"
          onClick={() => {
            setActive(null);
            setDone(false);
            setPicked({});
          }}
          className="mb-4 text-xs font-semibold text-[var(--oc-accent)] hover:underline"
        >
          ← Back to MCQ practice
        </button>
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
                        done && oIdx === q.correctIndex
                          ? 'border-emerald-500 bg-emerald-500/15'
                          : picked[idx] === oIdx
                          ? 'border-[#0086DC] bg-[var(--oc-accent-soft)]'
                          : 'border-[var(--borderColor)]'
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                {done && <p className="mt-3 text-sm cc-muted">{q.explanation}</p>}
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
              className="mt-5 w-full rounded-lg bg-[var(--mainBlue)] py-2.5 text-xs font-bold text-white"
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

  return (
    <div className="oc-workspace-page">
      <PageHeading title="MCQ practice" description="Choose a topic, answer the questions, and review each explanation.">
        <Link className="oc-secondary-button" to="/practice/activity">Practice activity <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </PageHeading>
      {!CHALLENGES.length && <EmptyState icon={Zap} title="No active skill challenges"><Link className="oc-secondary-button" to="/ideas">Explore community ideas</Link></EmptyState>}

      <label className="mb-5 grid max-w-xs gap-2 text-sm font-semibold">Topic
        <select className="oc-practice-field" value={topic}
          onChange={(event) => setParams(event.target.value ? { topic: event.target.value } : {}, { replace: true })}>
          <option value="">All topics</option>
          {topics.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <div className="grid gap-5 md:grid-cols-3">
        {visible.map((ch) => (
          <div key={ch.id} id={ch.id} className="cc-card scroll-mt-24 flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--oc-accent)]">{ch.technology}</span>
                <span className="rounded bg-[#D10B4B]/15 px-2 py-0.5 text-[10px] font-bold text-[#F43F5E]">
                  {ch.difficulty}
                </span>
              </div>
              <h2 className="cc-heading mt-2.5 text-base font-bold">{ch.title}</h2>
              <p className="mt-3 text-xs cc-muted">{ch.questions.length} questions</p>
              {attempts.some((attempt) => attempt.mode === 'quiz' && attempt.exercise === ch.id) &&
                <p className="cc-mint mt-2 text-xs font-semibold">Attempted</p>}
            </div>
            <button
              type="button"
              onClick={() => setActive(ch)}
              className="mt-5 w-full rounded-lg bg-[var(--mainBlue)] py-2 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
            >
              Start quiz
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StoriesPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="Developer stories" />
    {!STORIES.length && <EmptyState icon={Sparkles} title="No developer stories yet"><Link className="oc-secondary-button" to="/forums">Browse discussions</Link></EmptyState>}
    <div className="space-y-5">
      {STORIES.map((st) => (
        <article key={st.id} className="cc-card p-6">
          <div className="text-xs font-semibold text-[var(--brandMint)]">
            {st.authorName} • {st.role} ({st.location}) • {st.publishedAt}
          </div>
          <h2 className="cc-heading mt-2 text-xl font-bold">{st.title}</h2>
          <p className="mt-2 text-sm font-medium italic cc-muted">{st.excerpt}</p>
          <div className="mt-4 space-y-3 text-sm leading-relaxed">
            {st.fullStory.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </article>
      ))}
    </div>
  </div>
);

export const ChaptersPage: React.FC = () => {
  const { showToast } = usePortal();
  const [joined, setJoined] = useState<string[]>([]);

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Community chapters" description="Connect with local engineers, attend monthly meetups, and speak at regional events." />
      {!CHAPTERS.length && <EmptyState icon={Globe} title="No community chapters listed"><Link className="oc-secondary-button" to="/events">View events</Link></EmptyState>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CHAPTERS.map((ch) => {
          const isMember = joined.includes(ch.id);
          return (
            <div key={ch.id} className="cc-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 font-bold text-[var(--brandMint)]">
                    <Globe className="h-3.5 w-3.5" /> {ch.region}
                  </span>
                  <span className="cc-muted">{ch.members.toLocaleString()} members</span>
                </div>
                <h2 className="cc-heading mt-2 text-lg font-bold">
                  {ch.city}, {ch.country}
                </h2>
                <div className="mt-1 text-xs cc-muted">Chapter Lead: {ch.leadName}</div>
                <div className="mt-3 rounded-lg bg-[var(--elevatedBg)] p-2.5 text-xs">
                  <span className="font-semibold text-[var(--oc-accent)]">Next Meetup:</span> {ch.nextEvent}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {ch.focus.map((f) => (
                    <span
                      key={f}
                      className="rounded border border-[var(--borderColor)] px-2 py-0.5 text-[11px]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isMember) {
                    setJoined((p) => [...p, ch.id]);
                    showToast(`Joined OpenCrow ${ch.city} Chapter!`);
                  }
                }}
                className={`mt-4 w-full rounded-lg py-2 text-xs font-bold ${
                  isMember
                    ? 'bg-emerald-500/15 text-[var(--brandMint)]'
                    : 'bg-[var(--mainBlue)] text-white hover:bg-[var(--oc-primary-hover)]'
                }`}
              >
                {isMember ? '✓ Chapter Member' : 'Join Chapter'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MvpPage: React.FC = () => {
  const { authors } = usePortal();
  const mvps = Object.values(authors).filter((a) => a.isMvp);
  return (
    <div className="oc-workspace-page">
      <PageHeading
        title="OpenCrow MVP program"
        description="Meet the authors, speakers, mentors, and open-source contributors recognized for their work in the community."
      />

      {!mvps.length && <EmptyState icon={Award} title="No MVPs listed"><Link className="oc-secondary-button" to="/members">View members</Link></EmptyState>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {mvps.map((m) => (
          <div key={m.id} className="cc-card p-5">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full text-base font-bold text-white"
                style={{ backgroundColor: m.avatarColor }}
              >
                {m.avatarInitials}
              </div>
              <div>
                <div className="flex items-center gap-2 font-bold cc-heading">
                  {m.name}
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-[var(--oc-warning)]">
                    MVP {m.mvpYears?.join(', ')}
                  </span>
                </div>
                <div className="text-xs cc-muted">{m.title}</div>
              </div>
            </div>
            <p className="cc-muted mt-3 text-xs leading-relaxed">{m.bio}</p>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--borderColor)] pt-3 text-xs">
              <span>{m.articlesCount} articles</span>
              <span className="font-mono font-bold text-[var(--brandMint)]">
                {m.points.toLocaleString()} pts
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MembersPage: React.FC = () => {
  const { authors } = usePortal();
  const members = Object.values(authors).sort((a, b) => b.points - a.points);
  return (
    <div className="oc-workspace-page">
      <PageHeading title="Leaderboard" />
      {!members.length && <EmptyState icon={Users} title="No members to display" />}
      <div className="cc-card overflow-hidden">
        <div className="divide-y divide-[var(--borderColor)]">
          {members.map((m, idx) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--oc-hover)] font-mono text-xs font-bold">
                  {idx === 0 ? <Trophy className="h-4 w-4 text-[var(--oc-warning)]" /> : `#${idx + 1}`}
                </span>
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: m.avatarColor }}
                >
                  {m.avatarInitials}
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold cc-heading">
                    {m.name}
                    {m.isMvp && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-[var(--oc-warning)]">
                        MVP
                      </span>
                    )}
                  </div>
                  <div className="text-xs cc-muted">
                    {m.title} • {m.location}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-xs">
                <div className="text-center">
                  <div className="font-bold cc-heading">{m.articlesCount}</div>
                  <div className="cc-muted">Articles</div>
                </div>
                <div className="text-center">
                  <div className="font-bold cc-heading">{m.answersCount}</div>
                  <div className="cc-muted">Answers</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-extrabold text-[var(--brandMint)]">
                    {m.points.toLocaleString()}
                  </div>
                  <div className="cc-muted">Reputation</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SpeakersPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="Speakers" />
    {!SPEAKERS.length && <EmptyState icon={Mic} title="No speakers listed"><Link className="oc-secondary-button" to="/events">View events</Link></EmptyState>}
    <div className="grid gap-5 sm:grid-cols-2">
      {SPEAKERS.map((sp) => (
        <div key={sp.id} className="cc-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="cc-heading text-lg font-bold">{sp.name}</h2>
              <div className="text-xs font-semibold text-[var(--oc-accent)]">
                {sp.title} @ {sp.company}
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] cc-muted">
                <MapPin className="h-3 w-3" /> {sp.location}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded bg-[#D10B4B]/15 px-2.5 py-1 text-xs font-bold text-[#F43F5E]">
              <Mic className="h-3.5 w-3.5" /> {sp.sessionsCount} talks
            </span>
          </div>
          <p className="cc-muted mt-3 text-xs leading-relaxed">{sp.bio}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sp.topics.map((t) => (
              <span
                key={t}
                className="rounded-lg bg-[var(--oc-hover)] px-2.5 py-0.5 text-[11px] font-medium"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const IdeasPage: React.FC = () => {
  const { ideas, voteIdea, addIdea } = usePortal();
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [cat, setCat] = useState<IdeaItem['category']>('Platform UX');

  const submitIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    if (await addIdea(title.trim(), desc.trim(), cat)) {
      setTitle('');
      setDesc('');
    }
  };

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Project ideas" />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {!ideas.length && <EmptyState icon={Lightbulb} title="No ideas yet" description="Use the form to propose a change to OpenCrow." />}
          {ideas.map((idea) => (
            <div key={idea.id} className="cc-card flex items-start gap-4 p-5">
              <button
                type="button"
                onClick={() => voteIdea(idea.id)}
                className="flex shrink-0 flex-col items-center rounded-lg border border-[#0086DC]/40 bg-[var(--mainBlue)]/10 px-3 py-2 text-xs font-bold text-[var(--oc-accent)] hover:bg-[var(--mainBlue)] hover:text-white"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span className="mt-1">{idea.votes}</span>
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded bg-[#67F5DC]/15 px-2 py-0.5 font-bold text-[#0B8B79]">
                    {idea.status}
                  </span>
                  <span className="cc-muted">{idea.category}</span>
                  <span className="cc-muted">• {idea.authorName}</span>
                </div>
                <h2 className="cc-heading mt-1 text-base font-bold">{idea.title}</h2>
                <p className="cc-muted mt-1 text-xs leading-relaxed">{idea.description}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submitIdea} className="cc-card h-fit space-y-3 p-5 lg:col-span-5">
          <h2 className="cc-heading flex items-center gap-2 text-base font-bold">
            <Lightbulb className="h-4 w-4 text-[var(--oc-warning)]" /> Propose an Idea
          </h2>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short feature title..."
            className="w-full oc-field px-3 py-2 text-xs"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as IdeaItem['category'])}
            className="w-full oc-field px-3 py-2 text-xs"
          >
            <option>Platform UX</option>
            <option>Content & Learning</option>
            <option>Community</option>
            <option>OpenCrow TV</option>
          </select>
          <textarea
            required
            rows={4}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Describe how this improves OpenCrow..."
            className="w-full oc-field px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-[var(--mainBlue)] py-2.5 text-xs font-bold text-white"
          >
            Submit Feature Request
          </button>
        </form>
      </div>
    </div>
  );
};
