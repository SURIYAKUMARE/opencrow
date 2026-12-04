import { PageHeading } from '../components/PageHeading';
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
import { EBOOKS, INTERVIEW_QUESTIONS, JOBS } from '../data/community';
import { usePortal } from '../context/PortalContext';
import { CodeSnippet } from '../components/CodeSnippet';
import { EbookItem, JobItem } from '../types/portal';

export const ForumsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { threads, addThreadReply, openContribute, authors, loadingWorkspace } = usePortal();
  const [filter, setFilter] = useState<'all' | 'Solved' | 'Open'>('all');
  const [replyText, setReplyText] = useState('');

  if (id) {
    const thread = threads.find((t) => t.id === id);
    if (loadingWorkspace) return <p className="oc-workspace-page cc-muted">Loading discussion…</p>;
    if (!thread || !authors[thread.authorId]) return <p className="oc-workspace-page cc-muted">Discussion not found.</p>;
    const author = authors[thread.authorId];

    const submitReply = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!replyText.trim()) return;
      if (await addThreadReply(thread.id, replyText)) setReplyText('');
    };

    return (
      <div className="oc-workspace-page">
        <Link
          to="/forums"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--oc-accent)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Forums
        </Link>

        <div className="cc-card p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded px-2 py-0.5 font-bold ${
                thread.status === 'Solved'
                  ? 'bg-emerald-500/15 text-[var(--brandMint)]'
                  : 'bg-amber-500/15 text-[var(--oc-warning)]'
              }`}
            >
              {thread.status}
            </span>
            <span className="rounded bg-[var(--oc-accent-soft)] px-2 py-0.5 font-semibold text-[var(--oc-accent)]">
              {thread.technology}
            </span>
            <span className="cc-muted">Asked {thread.createdAt} by {author.name}</span>
          </div>

          <h1 className="oc-page-title">{thread.title}</h1>
          <p className="mt-3 text-sm leading-relaxed">{thread.body}</p>
          {thread.code && <CodeSnippet code={thread.code} language="csharp" />}

          <div className="mt-6 border-t border-[var(--borderColor)] pt-5">
            <h2 className="cc-heading mb-4 text-base font-bold">
              Community Answers ({thread.replies.length})
            </h2>
            <div className="space-y-4">
              {thread.replies.map((r) => {
                const rAuthor = authors[r.authorId];
                return (
                  <div
                    key={r.id}
                    className={`rounded-lg border p-4 ${
                      r.isAccepted
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-[var(--borderColor)]'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-bold cc-heading">
                        {rAuthor.name}
                        {r.isAccepted && (
                          <span className="ml-2 inline-flex items-center gap-1 text-[var(--brandMint)]">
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
                className="w-full rounded-lg border border-[var(--borderColor)] bg-[var(--elevatedBg)] p-3 text-sm outline-none focus:border-[var(--oc-accent)]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[var(--mainBlue)] px-5 py-2 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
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
    <div className="oc-workspace-page">
      <PageHeading title="Discussions" description="Get help with AI projects and share solutions with other builders.">
        <button
          type="button"
          onClick={() => openContribute('forum')}
          className="rounded-lg bg-[var(--mainBlue)] px-4 py-2.5 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
        >
          + Ask a Question
        </button>
      </PageHeading>

      <div className="oc-toolbar" aria-label="Question status">
        {(['all', 'Solved', 'Open'] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
              filter === f ? 'bg-[var(--mainBlue)] text-white' : 'cc-card cc-muted'
            }`}
          >
            {f === 'all' ? 'All Questions' : f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {!loadingWorkspace && !visibleThreads.length && <p className="cc-card p-5 cc-muted">No discussions match this filter.</p>}
        {visibleThreads.map((t) => {
          const author = authors[t.authorId];
          return (
            <Link
              key={t.id}
              to={`/forums/${t.id}`}
              className="cc-card block p-5 transition hover:border-[var(--oc-accent)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center gap-2 text-xs">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        t.status === 'Solved'
                          ? 'bg-emerald-500/15 text-[var(--brandMint)]'
                          : 'bg-amber-500/15 text-[var(--oc-warning)]'
                      }`}
                    >
                      {t.status}
                    </span>
                    <span className="font-semibold text-[var(--oc-accent)]">{t.technology}</span>
                    <span className="cc-muted">• {author.name} • {t.createdAt}</span>
                  </div>
                  <h2 className="cc-heading text-base font-bold">{t.title}</h2>
                  <p className="cc-muted mt-1 line-clamp-2 text-xs">{t.body}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-xs cc-muted">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" /> {t.votes}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-[var(--brandMint)]">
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
    <div className="oc-workspace-page">
      <PageHeading title="AI ebooks" description="Download peer-reviewed AI project blueprints, RAG field guides, and MLOps playbooks written by AI MVPs." />
      {!EBOOKS.length && <p className="cc-card mb-4 p-5 cc-muted">No ebooks have been published.</p>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EBOOKS.map((book) => (
          <div key={book.id} className="cc-card flex flex-col overflow-hidden">
            <div className="oc-panel-header block">
              <span className="oc-category-tag">
                {book.technology} • {book.publishedYear}
              </span>
              <h2 className="mt-2 leading-snug">{book.title}</h2>
              <p>{book.subtitle}</p>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="text-xs font-semibold cc-heading">By {book.authorName}</div>
                <p className="cc-muted mt-2 text-xs leading-relaxed">{book.description}</p>
                <div className="mt-3 flex items-center gap-4 text-[11px] cc-muted">
                  <span>{book.pages} pages</span>
                  <span>• {book.downloads} downloads</span>
                  <span className="flex items-center gap-0.5 text-[var(--oc-warning)]">
                    <Star className="h-3 w-3 fill-current" /> {book.rating}
                  </span>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewBook(book)}
                  className="flex-1 rounded-lg border border-[var(--borderColor)] py-2 text-xs font-bold hover:border-[var(--oc-accent)]"
                >
                  <BookOpen className="mr-1 inline h-3.5 w-3.5" /> Preview TOC
                </button>
                <button
                  type="button"
                  onClick={() => showToast(`Downloading"${book.title}.pdf"...`)}
                  className="flex-1 rounded-lg bg-[var(--mainBlue)] py-2 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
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
            <ul className="space-y-2 rounded-lg bg-[var(--elevatedBg)] p-4 text-xs">
              {previewBook.chapters.map((c) => (
                <li key={c} className="font-medium">
                  {c}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                showToast(`Downloading"${previewBook.title}.pdf"...`);
                setPreviewBook(null);
              }}
              className="mt-4 w-full rounded-lg bg-[var(--mainBlue)] py-2.5 text-xs font-bold text-white"
            >
              Download Complete Edition
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const EventsPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="Workshops & events" />
    <p className="cc-card p-5 cc-muted">No workshops or events have been scheduled.</p>
  </div>
);

export const InterviewQuestionsPage: React.FC = () => {
  const [techFilter, setTechFilter] = useState('All');
  const [openId, setOpenId] = useState<string | null>(INTERVIEW_QUESTIONS[0].id);

  const techs = ['All', ...Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.technology)))];
  const visible =
    techFilter === 'All'
      ? INTERVIEW_QUESTIONS
      : INTERVIEW_QUESTIONS.filter((q) => q.technology === techFilter);

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Interview questions" description="Curated questions asked in Applied AI, Multi-Agent Systems, Hybrid RAG, PyTorch, and MLOps rounds." />
      {!INTERVIEW_QUESTIONS.length && <p className="cc-card mb-4 p-5 cc-muted">No interview questions have been published.</p>}

      <div className="mb-5 flex flex-wrap gap-2">
        {techs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTechFilter(t)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
              techFilter === t ? 'bg-[var(--mainBlue)] text-white' : 'cc-card cc-muted'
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
                    <span className="rounded bg-[var(--oc-accent-soft)] px-2 py-0.5 font-bold text-[var(--oc-accent)]">
                      {q.technology}
                    </span>
                    <span className="rounded bg-[#67F5DC]/15 px-2 py-0.5 font-bold text-[#0B8B79]">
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
                <div className="border-t border-[var(--borderColor)] bg-[var(--elevatedBg)]/70 p-5 text-sm leading-relaxed">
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
    <div className="oc-workspace-page">
      <PageHeading title="AI jobs" description="Browse open roles in AI engineering, agentic systems, and MLOps." />
      {!JOBS.length && <p className="cc-card mb-4 p-5 cc-muted">No jobs have been listed.</p>}
      <div className="oc-toolbar">
        <div className="flex w-full flex-wrap gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by AI role, MCP, RAG, PyTorch, vLLM..."
            className="flex-1 oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
          />
          {(['All', 'Remote', 'Hybrid'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setWorkMode(m)}
              className={`rounded-lg px-4 py-2 text-xs font-bold ${
                workMode === m ? 'bg-[var(--mainBlue)] text-white' : 'border border-[var(--borderColor)]'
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
                  <span className="font-bold text-[var(--brandMint)]">{job.company}</span>
                  <span className="cc-muted">• {job.location}</span>
                  <span className="rounded bg-[var(--oc-accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--oc-accent)]">
                    {job.workMode}
                  </span>
                </div>
                <h2 className="cc-heading mt-1 text-lg font-bold">{job.title}</h2>
                <p className="cc-muted mt-2 text-sm">{job.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.stack.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg border border-[var(--borderColor)] px-2.5 py-0.5 text-xs"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-extrabold text-[var(--brandMint)]">{job.salary}</div>
                <div className="text-xs cc-muted">{job.experience}</div>
                <button
                  type="button"
                  onClick={() => setApplyingJob(job)}
                  className="mt-3 rounded-lg bg-[var(--mainBlue)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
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
                className="w-full oc-field px-3 py-2 text-xs"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                className="w-full oc-field px-3 py-2 text-xs"
              />
              <input
                placeholder="GitHub / LinkedIn URL"
                className="w-full oc-field px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--mainBlue)] py-2.5 text-xs font-bold text-white"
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
