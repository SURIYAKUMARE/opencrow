import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  HelpCircle,
  MapPin,
  MessageSquare,
  Star,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import { AUTHORS } from '../data/content';
import { EBOOKS, EVENTS, INTERVIEW_QUESTIONS, JOBS } from '../data/community';
import { usePortal } from '../context/PortalContext';
import { CodeSnippet } from '../components/CodeSnippet';
import { EbookItem, JobItem } from '../types/portal';

export const ForumsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { threads, addThreadReply, openContribute } = usePortal();
  const [filter, setFilter] = useState<'all' | 'Solved' | 'Open'>('all');
  const [replyText, setReplyText] = useState('');

  if (id) {
    const thread = threads.find((t) => t.id === id) || threads[0];
    const author = AUTHORS[thread.authorId] || AUTHORS['david-chen'];

    const submitReply = (e: React.FormEvent) => {
      e.preventDefault();
      if (!replyText.trim()) return;
      addThreadReply(thread.id, replyText);
      setReplyText('');
    };

    return (
      <div className="mx-auto max-w-[1050px] px-4 py-8">
        <Link
          to="/forums"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0086DC] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Forums
        </Link>

        <div className="cc-card p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded px-2 py-0.5 font-bold ${
                thread.status === 'Solved'
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-amber-500/15 text-amber-400'
              }`}
            >
              {thread.status}
            </span>
            <span className="rounded bg-[#0086DC]/15 px-2 py-0.5 font-semibold text-[#0086DC]">
              {thread.technology}
            </span>
            <span className="cc-muted">Asked {thread.createdAt} by {author.name}</span>
          </div>

          <h1 className="cc-heading text-xl font-extrabold sm:text-2xl">{thread.title}</h1>
          <p className="mt-3 text-sm leading-relaxed">{thread.body}</p>
          {thread.code && <CodeSnippet code={thread.code} language="csharp" />}

          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-[#1E3159]">
            <h2 className="cc-heading mb-4 text-base font-bold">
              Community Answers ({thread.replies.length})
            </h2>
            <div className="space-y-4">
              {thread.replies.map((r) => {
                const rAuthor = AUTHORS[r.authorId] || AUTHORS['mahesh-chand'];
                return (
                  <div
                    key={r.id}
                    className={`rounded-[6px] border p-4 ${
                      r.isAccepted
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-slate-200 dark:border-[#1E3159]'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-bold cc-heading">
                        {rAuthor.name}
                        {r.isAccepted && (
                          <span className="ml-2 inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Accepted Solution
                          </span>
                        )}
                      </span>
                      <span className="cc-muted">{r.createdAt}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{r.body}</p>
                  </div>
                );
              })}
            </div>

            <form onSubmit={submitReply} className="mt-6 space-y-3">
              <label className="block text-xs font-bold cc-heading">Post Your Answer</label>
              <textarea
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Share a clear explanation or code fix..."
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <button
                type="submit"
                className="rounded-[6px] bg-[#0086DC] px-5 py-2 text-xs font-bold text-white hover:bg-[#0073BF]"
              >
                Submit Answer
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const visibleThreads =
    filter === 'all' ? threads : threads.filter((t) => t.status === filter);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="cc-card mb-6 flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
            OpenCrow AI Q&A Forums
          </span>
          <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
            Debug AI Projects. Ship Smarter.
          </h1>
          <p className="cc-muted mt-1 text-sm">
            Troubleshoot RAG chunking, MCP tool loops, vLLM GPU memory, and prompt guardrails with AI architects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openContribute('forum')}
          className="rounded-[6px] bg-[#0086DC] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0073BF]"
        >
          + Ask a Question
        </button>
      </div>

      <div className="mb-5 flex gap-2">
        {(['all', 'Solved', 'Open'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-[6px] px-3.5 py-1.5 text-xs font-bold ${
              filter === f ? 'bg-[#0086DC] text-white' : 'cc-card cc-muted'
            }`}
          >
            {f === 'all' ? 'All Questions' : f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visibleThreads.map((t) => {
          const author = AUTHORS[t.authorId] || AUTHORS['david-chen'];
          return (
            <Link
              key={t.id}
              to={`/forums/${t.id}`}
              className="cc-card block p-5 transition hover:border-[#0086DC]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center gap-2 text-xs">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        t.status === 'Solved'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {t.status}
                    </span>
                    <span className="font-semibold text-[#0086DC]">{t.technology}</span>
                    <span className="cc-muted">• {author.name} • {t.createdAt}</span>
                  </div>
                  <h2 className="cc-heading text-base font-bold">{t.title}</h2>
                  <p className="cc-muted mt-1 line-clamp-2 text-xs">{t.body}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-xs cc-muted">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" /> {t.votes}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-[#67F5DC]">
                    <MessageSquare className="h-3.5 w-3.5" /> {t.replies.length}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const EbooksPage: React.FC = () => {
  const { showToast } = usePortal();
  const [previewBook, setPreviewBook] = useState<EbookItem | null>(null);

  return (
    <div className="mx-auto max-w-[1250px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          OpenCrow AI Library
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Free AI Engineering & Project Ebooks
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Download peer-reviewed AI project blueprints, RAG field guides, and MLOps playbooks written by AI MVPs.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EBOOKS.map((book) => (
          <div key={book.id} className="cc-card flex flex-col overflow-hidden">
            <div className={`bg-gradient-to-br ${book.coverGradient} p-6 text-white`}>
              <span className="rounded bg-black/30 px-2 py-0.5 text-[10px] font-bold uppercase">
                {book.technology} • {book.publishedYear}
              </span>
              <h2 className="mt-3 text-lg font-extrabold leading-snug">{book.title}</h2>
              <p className="mt-1 text-xs text-slate-200">{book.subtitle}</p>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="text-xs font-semibold cc-heading">By {book.authorName}</div>
                <p className="cc-muted mt-2 text-xs leading-relaxed">{book.description}</p>
                <div className="mt-3 flex items-center gap-4 text-[11px] cc-muted">
                  <span>{book.pages} pages</span>
                  <span>• {book.downloads} downloads</span>
                  <span className="flex items-center gap-0.5 text-amber-400">
                    <Star className="h-3 w-3 fill-current" /> {book.rating}
                  </span>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewBook(book)}
                  className="flex-1 rounded-[6px] border border-slate-200 py-2 text-xs font-bold hover:border-[#0086DC] dark:border-[#1E3159]"
                >
                  <BookOpen className="mr-1 inline h-3.5 w-3.5" /> Preview TOC
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Downloading "${book.title}.pdf"...`)}
                  className="flex-1 rounded-[6px] bg-[#0086DC] py-2 text-xs font-bold text-white hover:bg-[#0073BF]"
                >
                  <Download className="mr-1 inline h-3.5 w-3.5" /> Free PDF
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {previewBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="cc-card w-full max-w-lg p-6">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h3 className="cc-heading text-lg font-bold">{previewBook.title}</h3>
                <p className="text-xs cc-muted">Table of Contents ({previewBook.pages} pages)</p>
              </div>
              <button type="button" onClick={() => setPreviewBook(null)}>
                <X className="h-5 w-5 cc-muted" />
              </button>
            </div>
            <ul className="space-y-2 rounded-[6px] bg-slate-50 p-4 text-xs dark:bg-[#091227]">
              {previewBook.chapters.map((c) => (
                <li key={c} className="font-medium">
                  {c}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                showToast(`Downloading "${previewBook.title}.pdf"...`);
                setPreviewBook(null);
              }}
              className="mt-4 w-full rounded-[6px] bg-[#0086DC] py-2.5 text-xs font-bold text-white"
            >
              Download Complete Edition
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const EventsPage: React.FC = () => {
  const { rsvpEventIds, toggleRsvp } = usePortal();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          AI Conferences, Hands-On Workshops & Meetups
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Upcoming AI Workshops & Events
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Join live AI build-along workshops, global AI summits, and local AI builder chapter meetups.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {EVENTS.map((ev) => {
          const reserved = rsvpEventIds.includes(ev.id);
          return (
            <div key={ev.id} className="cc-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded bg-[#D10B4B]/15 px-2.5 py-0.5 font-bold text-[#F43F5E]">
                    {ev.type}
                  </span>
                  <span className="font-mono text-[#67F5DC]">{ev.date}</span>
                </div>
                <h2 className="cc-heading mt-3 text-lg font-bold">{ev.title}</h2>
                <p className="cc-muted mt-2 text-xs leading-relaxed">{ev.description}</p>
                <div className="mt-4 space-y-1.5 text-xs cc-muted">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#0086DC]" /> {ev.time}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#67F5DC]" /> {ev.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-amber-400" /> {ev.attendees.toLocaleString()} registered • Speaker: {ev.speaker}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleRsvp(ev.id)}
                className={`mt-5 w-full rounded-[6px] py-2.5 text-xs font-bold transition ${
                  reserved
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'bg-[#0086DC] text-white hover:bg-[#0073BF]'
                }`}
              >
                {reserved ? '✓ Seat Reserved (Click to Cancel)' : 'Register Free Seat'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const InterviewQuestionsPage: React.FC = () => {
  const [techFilter, setTechFilter] = useState('All');
  const [openId, setOpenId] = useState<string | null>(INTERVIEW_QUESTIONS[0].id);

  const techs = ['All', ...Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.technology)))];
  const visible =
    techFilter === 'All'
      ? INTERVIEW_QUESTIONS
      : INTERVIEW_QUESTIONS.filter((q) => q.technology === techFilter);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          AI Engineering Interview Prep
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          AI, LLM, RAG & Agent Interview Questions
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Curated questions asked in Applied AI, Multi-Agent Systems, Hybrid RAG, PyTorch, and MLOps rounds.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {techs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTechFilter(t)}
            className={`rounded-[6px] px-3 py-1.5 text-xs font-bold ${
              techFilter === t ? 'bg-[#0086DC] text-white' : 'cc-card cc-muted'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((q) => {
          const isOpen = openId === q.id;
          return (
            <div key={q.id} className="cc-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : q.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div>
                  <div className="mb-1 flex items-center gap-2 text-[11px]">
                    <span className="rounded bg-[#0086DC]/15 px-2 py-0.5 font-bold text-[#0086DC]">
                      {q.technology}
                    </span>
                    <span className="rounded bg-[#67F5DC]/15 px-2 py-0.5 font-bold text-[#0B8B79] dark:text-[#67F5DC]">
                      {q.level}
                    </span>
                    <span className="cc-muted">{q.askedBy}</span>
                  </div>
                  <h2 className="cc-heading text-base font-bold">{q.question}</h2>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 cc-muted" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 cc-muted" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-slate-200 bg-slate-50/70 p-5 text-sm leading-relaxed dark:border-[#1E3159] dark:bg-[#091227]">
                  <p>{q.answer}</p>
                  {q.codeExample && <CodeSnippet code={q.codeExample} language="csharp" />}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const JobsPage: React.FC = () => {
  const { showToast } = usePortal();
  const [workMode, setWorkMode] = useState<'All' | 'Remote' | 'Hybrid'>('All');
  const [search, setSearch] = useState('');
  const [applyingJob, setApplyingJob] = useState<JobItem | null>(null);

  const visible = JOBS.filter((j) => {
    const modeOk = workMode === 'All' || j.workMode === workMode;
    const q = search.trim().toLowerCase();
    const searchOk =
      !q ||
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.stack.some((s) => s.toLowerCase().includes(q));
    return modeOk && searchOk;
  });

  return (
    <div className="mx-auto max-w-[1150px] px-4 py-8">
      <div className="cc-card mb-6 p-6">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          OpenCrow AI Careers
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          AI Engineer, Agentic Systems & MLOps Jobs
        </h1>
        <div className="mt-4 flex flex-wrap gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by AI role, MCP, RAG, PyTorch, vLLM..."
            className="flex-1 rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
          />
          {(['All', 'Remote', 'Hybrid'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setWorkMode(m)}
              className={`rounded-[6px] px-4 py-2 text-xs font-bold ${
                workMode === m ? 'bg-[#0086DC] text-white' : 'border border-slate-200 dark:border-[#1E3159]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {visible.map((job) => (
          <div key={job.id} className="cc-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#67F5DC]">{job.company}</span>
                  <span className="cc-muted">• {job.location}</span>
                  <span className="rounded bg-[#0086DC]/15 px-2 py-0.5 text-[10px] font-bold text-[#0086DC]">
                    {job.workMode}
                  </span>
                </div>
                <h2 className="cc-heading mt-1 text-lg font-bold">{job.title}</h2>
                <p className="cc-muted mt-2 text-sm">{job.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.stack.map((s) => (
                    <span
                      key={s}
                      className="rounded-[6px] border border-slate-200 px-2.5 py-0.5 text-xs dark:border-[#1E3159]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-extrabold text-[#67F5DC]">{job.salary}</div>
                <div className="text-xs cc-muted">{job.experience}</div>
                <button
                  type="button"
                  onClick={() => setApplyingJob(job)}
                  className="mt-3 rounded-[6px] bg-[#0086DC] px-4 py-2 text-xs font-bold text-white hover:bg-[#0073BF]"
                >
                  <Briefcase className="mr-1 inline h-3.5 w-3.5" /> Apply Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {applyingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="cc-card w-full max-w-md p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="cc-heading text-base font-bold">Apply: {applyingJob.title}</h3>
              <button type="button" onClick={() => setApplyingJob(null)}>
                <X className="h-4 w-4 cc-muted" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast(`Application sent to ${applyingJob.company}!`);
                setApplyingJob(null);
              }}
              className="space-y-3"
            >
              <input
                required
                placeholder="Your Full Name"
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <input
                placeholder="GitHub / LinkedIn URL"
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <button
                type="submit"
                className="w-full rounded-[6px] bg-[#0086DC] py-2.5 text-xs font-bold text-white"
              >
                Submit Application
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
