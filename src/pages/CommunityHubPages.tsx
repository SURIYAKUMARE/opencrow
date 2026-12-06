import { EmptyState } from '../components/EmptyState';
import { PageHeading } from '../components/PageHeading';
import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MessageSquare,
  Search,
  ThumbsUp,
} from 'lucide-react';
import { INTERVIEW_QUESTIONS } from '../data/community';
import { CatalogSearch } from '../components/CatalogSearch';
import { usePortal } from '../context/PortalContext';
import { CodeSnippet } from '../components/CodeSnippet';

export const ForumsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { threads, addThreadReply, openContribute, authors, loadingWorkspace } = usePortal();
  const [filter, setFilter] = useState<'all' | 'Solved' | 'Open'>('all');
  const [replyText, setReplyText] = useState('');
  const [discussionQuery, setDiscussionQuery] = useState('');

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
                className="rounded-lg oc-btn-gradient px-5 py-2 text-xs font-bold text-white"
              >
                Submit Answer
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const term = discussionQuery.trim().toLowerCase();
  const visibleThreads = threads.filter((thread) =>
    (filter === 'all' || thread.status === filter) &&
    (!term || [thread.title, thread.body, thread.technology].some((part) => part.toLowerCase().includes(term)))
  );

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Discussions" description="Get help with AI projects and share solutions with other builders.">
        <button
          type="button"
          onClick={() => openContribute('forum')}
          className="rounded-lg oc-btn-gradient px-4 py-2.5 text-xs font-bold text-white"
        >
          + Ask a Question
        </button>
      </PageHeading>

      <div className="oc-toolbar">
        <label className="oc-directory-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" aria-label="Search discussions" placeholder="Search discussions"
            value={discussionQuery} onChange={(event) => setDiscussionQuery(event.target.value)} />
        </label>
        <div className="oc-search-filters" aria-label="Question status">
          {(['all', 'Open', 'Solved'] as const).map((status) => (
            <button key={status} type="button" className="oc-chip-button" aria-pressed={filter === status}
              onClick={() => setFilter(status)}>{status === 'all' ? 'All questions' : status}</button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {loadingWorkspace ? <p className="oc-result-note" role="status">Loading discussions…</p> : !visibleThreads.length && (
          <EmptyState icon={MessageSquare} title={filter !== 'all' || term ? 'No matching discussions' : 'Start the first discussion'}
            description={filter !== 'all' || term ? 'Broaden your search or reset the filters.' : 'Ask a question about a project or share a problem you’re working on.'}>
            {filter !== 'all' || term ? (
              <button className="oc-secondary-button" type="button" onClick={() => { setFilter('all'); setDiscussionQuery(''); }}>Clear filters</button>
            ) : <button className="oc-secondary-button" type="button" onClick={() => openContribute('forum')}>Ask a question</button>}
          </EmptyState>
        )}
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
                  <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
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

export const EbooksPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="AI ebooks" description="Browse books on AI, data science, Python, and Git from authors and publishers." />
    <CatalogSearch section="books" label="Search books" action="Open book" />
  </div>
);

export function RepositoriesPage() {
  return (
    <div className="oc-workspace-page">
      <PageHeading title="GitHub repositories" description="Find source code, runnable examples, and project-based AI courses." />
      <CatalogSearch section="repositories" label="Search repositories" action="Open on GitHub" />
    </div>
  );
}

export const InterviewQuestionsPage: React.FC = () => {
  const [techFilter, setTechFilter] = useState('All');
  const [openId, setOpenId] = useState<string | null>(INTERVIEW_QUESTIONS[0]?.id ?? null);

  const techs = ['All', ...Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.technology)))];
  const visible =
    techFilter === 'All'
      ? INTERVIEW_QUESTIONS
      : INTERVIEW_QUESTIONS.filter((q) => q.technology === techFilter);

  return (
    <div className="oc-workspace-page">
      <PageHeading title="AI interview Q&A" description="Review common technical questions about AI systems." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3" aria-label="Interview preparation plan">
        <Link className="oc-metric" to="/practice/coding"><strong>Coding screen</strong><small>Practice writing functions and checking edge cases.</small></Link>
        <Link className="oc-metric" to="/practice/sql"><strong>Data interview</strong><small>Practice joins, filtering, and grouped results.</small></Link>
        <Link className="oc-metric" to="/resume"><strong>Project discussion</strong><small>Summarize your role, technical choices, and outcomes.</small></Link>
      </div>
      {!INTERVIEW_QUESTIONS.length && <EmptyState icon={HelpCircle} title="No interview questions yet"><Link className="oc-secondary-button" to="/forums">Browse discussions</Link></EmptyState>}

      <div className="mb-5 flex flex-wrap gap-2">
        {techs.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={techFilter === t}
            onClick={() => setTechFilter(t)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
              techFilter === t ? 'oc-btn-gradient text-white' : 'cc-card cc-muted'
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
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div>
                  <div className="mb-1 flex items-center gap-2 text-[11px]">
                    <span className="rounded bg-[var(--oc-accent-soft)] px-2 py-0.5 font-bold text-[var(--oc-accent)]">
                      {q.technology}
                    </span>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-bold text-[var(--brandMint)]">
                      {q.level}
                    </span>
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
                  <a className="oc-text-link mt-3" href={q.referenceUrl} target="_blank" rel="noreferrer">Read the reference</a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const JobsPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="AI jobs" description="Find current openings on official AI and research career sites.">
      <Link className="oc-secondary-button" to="/resume">Build resume <ArrowUpRight size={16} aria-hidden="true" /></Link>
      <Link className="oc-secondary-button" to="/interview-questions">Company prep <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </PageHeading>
    <CatalogSearch section="careers" label="Search career portals & openings" action="Browse openings" />
  </div>
);
