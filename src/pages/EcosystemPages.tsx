import React, { useState } from 'react';
import {
  Award,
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
import { AUTHORS } from '../data/content';
import {
  CERTIFICATIONS,
  CHALLENGES,
  CHAPTERS,
  LEARNING_PATHS,
  SPEAKERS,
  STORIES,
} from '../data/community';
import { usePortal } from '../context/PortalContext';
import { CodeSnippet } from '../components/CodeSnippet';
import { CertificationExam, IdeaItem, SkillChallenge } from '../types/portal';

export const LearnPage: React.FC = () => {
  const [selectedPathId, setSelectedPathId] = useState(LEARNING_PATHS[0].id);
  const path = LEARNING_PATHS.find((p) => p.id === selectedPathId) || LEARNING_PATHS[0];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          AI Workshops & Guided Tracks
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Hands-On AI Project & Workshop Curriculum
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Step-by-step AI build tracks covering MCP agents, LangGraph, Hybrid RAG, and Multimodal Vision AI.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {LEARNING_PATHS.map((lp) => (
          <button
            key={lp.id}
            type="button"
            onClick={() => setSelectedPathId(lp.id)}
            className={`rounded-[6px] border px-4 py-3 text-left transition ${
              lp.id === path.id
                ? 'border-[#0086DC] bg-[#0086DC]/15'
                : 'cc-card hover:border-[#0086DC]/50'
            }`}
          >
            <div className="text-[11px] font-bold text-[#67F5DC]">
              {lp.technology} • {lp.estimatedHours}
            </div>
            <div className="cc-heading text-sm font-bold">{lp.title}</div>
          </button>
        ))}
      </div>

      <div className="cc-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-[#1E3159]">
          <div>
            <h2 className="cc-heading text-xl font-bold">{path.title}</h2>
            <p className="cc-muted mt-1 text-xs">{path.description}</p>
          </div>
          <span className="rounded bg-[#67F5DC]/15 px-3 py-1 text-xs font-bold text-[#0B8B79] dark:text-[#67F5DC]">
            {path.level}
          </span>
        </div>

        <div className="space-y-4">
          {path.modules.map((mod, idx) => (
            <div
              key={idx}
              className="rounded-[6px] border border-slate-200 bg-slate-50/70 p-4 dark:border-[#1E3159] dark:bg-[#091227]"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-bold cc-heading">
                  <Terminal className="h-4 w-4 text-[#0086DC]" /> {mod.title}
                </span>
                <span className="font-mono cc-muted">{mod.duration}</span>
              </div>
              <p className="cc-muted mt-2 text-xs leading-relaxed">{mod.summary}</p>
              {mod.code && <CodeSnippet code={mod.code} language="csharp" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CertificationPage: React.FC = () => {
  const { user, showToast } = usePortal();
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
      <div className="mx-auto max-w-[900px] px-4 py-8">
        <button
          type="button"
          onClick={() => setActiveExam(null)}
          className="mb-4 text-xs font-semibold text-[#0086DC] hover:underline"
        >
          ← Back to Certifications
        </button>

        <div className="cc-card p-6 sm:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4 dark:border-[#1E3159]">
            <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
              {activeExam.technology} • {activeExam.level}
            </span>
            <h1 className="cc-heading mt-1 text-2xl font-extrabold">{activeExam.title}</h1>
            <p className="cc-muted mt-1 text-xs">
              Passing threshold: {activeExam.passingScore}% • {activeExam.questions.length} questions
            </p>
          </div>

          <div className="space-y-6">
            {activeExam.questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-[6px] border border-slate-200 p-4 dark:border-[#1E3159]"
              >
                <div className="cc-heading mb-3 text-sm font-bold">
                  {qIdx + 1}. {q.question}
                </div>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = answers[qIdx] === oIdx;
                    const isRight = q.correctIndex === oIdx;
                    let cls =
                      'border-slate-200 hover:border-[#0086DC] dark:border-[#1E3159]';
                    if (submitted) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-500/15';
                      else if (selected) cls = 'border-rose-500 bg-rose-500/15';
                    } else if (selected) {
                      cls = 'border-[#0086DC] bg-[#0086DC]/15';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`block w-full rounded-[6px] border px-3.5 py-2.5 text-left text-xs font-medium transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="mt-2.5 text-xs text-[#67F5DC]">Explanation: {q.explanation}</p>
                )}
              </div>
            ))}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="mt-6 w-full rounded-[6px] bg-[#0086DC] py-3 text-sm font-bold text-white hover:bg-[#0073BF]"
            >
              Submit & Grade Exam
            </button>
          ) : (
            <div className="mt-6 rounded-[6px] border border-[#67F5DC]/40 bg-gradient-to-br from-[#0F1A34] to-[#091227] p-6 text-center text-white">
              <Award className="mx-auto h-10 w-10 text-[#67F5DC]" />
              <h2 className="mt-2 text-xl font-extrabold">
                Score: {scorePct}% ({correctCount}/{activeExam.questions.length})
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {passed
                  ? `Congratulations ${user?.name || 'Developer'}! You passed ${activeExam.title}.`
                  : `You need ${activeExam.passingScore}% to earn the certificate. Review the explanations above and retry!`}
              </p>
              {passed && (
                <div className="mt-4 rounded border border-[#67F5DC]/30 bg-black/30 p-4 text-xs">
                  <div className="font-mono uppercase tracking-widest text-[#67F5DC]">
                    Official OpenCrow Credential
                  </div>
                  <div className="mt-1 text-base font-bold">{user?.name || 'Alex Rivera'}</div>
                  <div className="text-slate-300">{activeExam.title}</div>
                  <button
                    type="button"
                    onClick={() => showToast('Certificate verification ID copied!')}
                    className="mt-3 rounded bg-[#67F5DC] px-4 py-1.5 font-bold text-[#091227]"
                  >
                    Copy Credential ID (OC-2026-8841)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1150px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          OpenCrow AI Certifications
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Free AI Engineering Certifications & Exams
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Take timed AI systems exams on MCP agents, Hybrid RAG, and AI Evals to earn verifiable credentials.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {CERTIFICATIONS.map((c) => (
          <div key={c.id} className="cc-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="rounded bg-[#0086DC]/15 px-2.5 py-0.5 font-bold text-[#0086DC]">
                  {c.technology}
                </span>
                <span className="font-mono text-[#67F5DC]">{c.level}</span>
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
              className="mt-5 w-full rounded-[6px] bg-[#0086DC] py-2.5 text-xs font-bold text-white hover:bg-[#0073BF]"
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
  const { showToast } = usePortal();
  const [active, setActive] = useState<SkillChallenge | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);

  if (active) {
    const score = active.questions.filter((q, i) => picked[i] === q.correctIndex).length;
    return (
      <div className="mx-auto max-w-[850px] px-4 py-8">
        <button
          type="button"
          onClick={() => {
            setActive(null);
            setDone(false);
            setPicked({});
          }}
          className="mb-4 text-xs font-semibold text-[#0086DC] hover:underline"
        >
          ← All Skill Challenges
        </button>
        <div className="cc-card p-6">
          <h1 className="cc-heading text-xl font-extrabold">{active.title}</h1>
          <p className="cc-muted mt-1 text-xs">
            Reward: <strong className="text-[#67F5DC]">{active.badgeName}</strong> (+{active.xp} XP)
          </p>
          <div className="mt-5 space-y-4">
            {active.questions.map((q, idx) => (
              <div key={idx} className="rounded-[6px] border border-slate-200 p-4 dark:border-[#1E3159]">
                <div className="cc-heading mb-2 text-sm font-bold">{q.question}</div>
                <div className="space-y-2">
                  {q.options.map((o, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={done}
                      onClick={() => setPicked((p) => ({ ...p, [idx]: oIdx }))}
                      className={`block w-full rounded-[6px] border px-3 py-2 text-left text-xs ${
                        done && oIdx === q.correctIndex
                          ? 'border-emerald-500 bg-emerald-500/15'
                          : picked[idx] === oIdx
                          ? 'border-[#0086DC] bg-[#0086DC]/15'
                          : 'border-slate-200 dark:border-[#1E3159]'
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {!done ? (
            <button
              type="button"
              onClick={() => {
                setDone(true);
                showToast(`Challenge completed! Earned +${active.xp} XP`);
              }}
              className="mt-5 w-full rounded-[6px] bg-[#0086DC] py-2.5 text-xs font-bold text-white"
            >
              Complete Challenge
            </button>
          ) : (
            <div className="mt-5 rounded-[6px] bg-[#0086DC]/15 p-4 text-center text-sm font-bold text-[#67F5DC]">
              Scored {score}/{active.questions.length} — Badge "{active.badgeName}" Unlocked!
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1150px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          AI Skill Sprints
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          AI & LLM Skill Challenges
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Test your AI engineering instincts in fast sprints covering MCP, RAG, and vLLM serving.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {CHALLENGES.map((ch) => (
          <div key={ch.id} className="cc-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0086DC]">{ch.technology}</span>
                <span className="rounded bg-[#D10B4B]/15 px-2 py-0.5 text-[10px] font-bold text-[#F43F5E]">
                  {ch.difficulty}
                </span>
              </div>
              <h2 className="cc-heading mt-2.5 text-base font-bold">{ch.title}</h2>
              <div className="mt-3 flex items-center gap-3 text-xs cc-muted">
                <span className="flex items-center gap-1 text-[#67F5DC]">
                  <Zap className="h-3.5 w-3.5" /> +{ch.xp} XP
                </span>
                <span>• {ch.participants.toLocaleString()} players</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActive(ch)}
              className="mt-5 w-full rounded-[6px] bg-[#0086DC] py-2 text-xs font-bold text-white hover:bg-[#0073BF]"
            >
              Play Challenge
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StoriesPage: React.FC = () => (
  <div className="mx-auto max-w-[1100px] px-4 py-8">
    <div className="mb-6">
      <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
        Community Spotlights
      </span>
      <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
        Developer Stories & Career Milestones
      </h1>
    </div>
    <div className="space-y-5">
      {STORIES.map((st) => (
        <article key={st.id} className="cc-card p-6">
          <div className="text-xs font-semibold text-[#67F5DC]">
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
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          Local User Groups Worldwide
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          OpenCrow Global Chapters
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Connect with local engineers, attend monthly meetups, and speak at regional events.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CHAPTERS.map((ch) => {
          const isMember = joined.includes(ch.id);
          return (
            <div key={ch.id} className="cc-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 font-bold text-[#67F5DC]">
                    <Globe className="h-3.5 w-3.5" /> {ch.region}
                  </span>
                  <span className="cc-muted">{ch.members.toLocaleString()} members</span>
                </div>
                <h2 className="cc-heading mt-2 text-lg font-bold">
                  {ch.city}, {ch.country}
                </h2>
                <div className="mt-1 text-xs cc-muted">Chapter Lead: {ch.leadName}</div>
                <div className="mt-3 rounded-[6px] bg-slate-50 p-2.5 text-xs dark:bg-[#091227]">
                  <span className="font-semibold text-[#0086DC]">Next Meetup:</span> {ch.nextEvent}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {ch.focus.map((f) => (
                    <span
                      key={f}
                      className="rounded border border-slate-200 px-2 py-0.5 text-[11px] dark:border-[#1E3159]"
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
                className={`mt-4 w-full rounded-[6px] py-2 text-xs font-bold ${
                  isMember
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-[#0086DC] text-white hover:bg-[#0073BF]'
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
  const mvps = Object.values(AUTHORS).filter((a) => a.isMvp);
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="cc-card mb-6 bg-gradient-to-r from-[#0F1A34] via-[#13244A] to-[#0F1A34] p-7 text-white">
        <span className="inline-flex items-center gap-1.5 rounded bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-300">
          <Award className="h-4 w-4" /> OpenCrow MVP Program
        </span>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Most Valuable Professionals (MVPs)
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Recognizing top community authors, speakers, forum mentors, and open-source contributors who elevate developers worldwide.
        </p>
      </div>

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
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-400">
                    MVP {m.mvpYears?.join(', ')}
                  </span>
                </div>
                <div className="text-xs cc-muted">{m.title}</div>
              </div>
            </div>
            <p className="cc-muted mt-3 text-xs leading-relaxed">{m.bio}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-[#1E3159]">
              <span>{m.articlesCount} articles</span>
              <span className="font-mono font-bold text-[#67F5DC]">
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
  const members = Object.values(AUTHORS).sort((a, b) => b.points - a.points);
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          Community Leaderboard
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Top Contributors & Reputation Rankings
        </h1>
      </div>
      <div className="cc-card overflow-hidden">
        <div className="divide-y divide-slate-200 dark:divide-[#1E3159]">
          {members.map((m, idx) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold dark:bg-[#091227]">
                  {idx === 0 ? <Trophy className="h-4 w-4 text-amber-400" /> : `#${idx + 1}`}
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
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-400">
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
                  <div className="font-mono text-sm font-extrabold text-[#67F5DC]">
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
  <div className="mx-auto max-w-[1150px] px-4 py-8">
    <div className="mb-6">
      <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
        OpenCrow Global Speakers
      </span>
      <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
        Conference & OpenCrow TV Speakers
      </h1>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      {SPEAKERS.map((sp) => (
        <div key={sp.id} className="cc-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="cc-heading text-lg font-bold">{sp.name}</h2>
              <div className="text-xs font-semibold text-[#0086DC]">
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
                className="rounded-[6px] bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium dark:bg-[#091227]"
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

  const submitIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    addIdea(title.trim(), desc.trim(), cat);
    setTitle('');
    setDesc('');
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          Product Roadmap & Suggestions
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Community Feature Ideas
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {ideas.map((idea) => (
            <div key={idea.id} className="cc-card flex items-start gap-4 p-5">
              <button
                type="button"
                onClick={() => voteIdea(idea.id)}
                className="flex shrink-0 flex-col items-center rounded-[6px] border border-[#0086DC]/40 bg-[#0086DC]/10 px-3 py-2 text-xs font-bold text-[#0086DC] hover:bg-[#0086DC] hover:text-white"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span className="mt-1">{idea.votes}</span>
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded bg-[#67F5DC]/15 px-2 py-0.5 font-bold text-[#0B8B79] dark:text-[#67F5DC]">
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
            <Lightbulb className="h-4 w-4 text-amber-400" /> Propose an Idea
          </h2>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short feature title..."
            className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as IdeaItem['category'])}
            className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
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
            className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
          />
          <button
            type="submit"
            className="w-full rounded-[6px] bg-[#0086DC] py-2.5 text-xs font-bold text-white"
          >
            Submit Feature Request
          </button>
        </form>
      </div>
    </div>
  );
};
