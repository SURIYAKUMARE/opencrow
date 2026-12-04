import { PageHeading } from '../components/PageHeading';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  ArrowUpRight,
  Box,
  Filter,
  HelpCircle,
  Search,
} from 'lucide-react';
import { TECHNOLOGIES } from '../data/content';
import { EBOOKS, EVENTS, INTERVIEW_QUESTIONS, JOBS } from '../data/community';
import { ContentKind } from '../types/portal';
import { usePortal } from '../context/PortalContext';
import { PostCard } from '../components/PostCard';

interface ContentFeedPageProps {
  kind: ContentKind;
  title: string;
  subtitle: string;
}

export const ContentFeedPage: React.FC<ContentFeedPageProps> = ({ kind, title, subtitle }) => {
  const { posts, openContribute, user } = usePortal();
  const [selectedTech, setSelectedTech] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'views' | 'likes'>('latest');

  const items = useMemo(() => {
    let list = posts.filter((p) => p.kind === kind);
    if (selectedTech !== 'all') {
      list = list.filter((p) => p.techSlug === selectedTech);
    }
    if (sortBy === 'views') {
      list = [...list].sort((a, b) => b.views - a.views);
    } else if (sortBy === 'likes') {
      list = [...list].sort((a, b) => b.likes - a.likes);
    }
    return list;
  }, [posts, kind, selectedTech, sortBy]);

  return (
    <div className="oc-workspace-page">
      <PageHeading title={title} description={subtitle}>
        {user?.role === 'admin' && <button
          type="button"
          onClick={() => openContribute(kind)}
          className="rounded-lg bg-[var(--mainBlue)] px-4 py-2.5 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
        >
          + Publish {kind === 'news' ? 'News' : kind.charAt(0).toUpperCase() + kind.slice(1)}
        </button>}
      </PageHeading>

      {/* Filters */}
      <div className="oc-toolbar">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 cc-muted" />
          <select
            aria-label="Filter by technology"
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="rounded-lg border border-[var(--borderColor)] bg-white px-3 py-1.5 text-xs font-semibold outline-none focus:border-[var(--oc-accent)]"
          >
            <option value="all">All Technologies</option>
            {TECHNOLOGIES.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['latest', 'views', 'likes'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sortBy === s}
              onClick={() => setSortBy(s)}
              className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${
                sortBy === s
                  ? 'bg-[var(--mainBlue)] text-white'
                  : 'cc-card cc-muted hover:text-[var(--oc-accent)]'
              }`}
            >
              {s === 'latest' ? 'Latest' : s === 'views' ? 'Most Viewed' : 'Top Liked'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="cc-card p-10 text-center text-sm cc-muted">
            No {kind} items found for this technology filter.
          </div>
        ) : (
          items.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};

export const LiveTvPage: React.FC = () => {
  const { posts } = usePortal();
  const recordings = posts.filter((post) => post.kind === 'video');

  return (
    <div className="oc-workspace-page">
      <PageHeading title="OpenCrow TV">
        <Link to="/videos" className="oc-secondary-button">Browse recordings</Link>
      </PageHeading>
      <section className="oc-panel mb-5">
        <header className="oc-panel-header"><h2>Live broadcasts</h2></header>
        <p className="p-4 cc-muted">There is no live broadcast right now.</p>
      </section>
      <h2 className="cc-heading mb-3 font-bold">Recordings</h2>
      {recordings.length ? recordings.map((post) => <PostCard key={post.id} post={post} />) :
        <p className="cc-card p-5 cc-muted">No recordings have been published.</p>}
    </div>
  );
};

export const TechnologiesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { posts, threads } = usePortal();
  const [category, setCategory] = useState<string>('All');
  const [directoryQuery, setDirectoryQuery] = useState('');

  const selectedTech = slug ? TECHNOLOGIES.find((t) => t.slug === slug) : undefined;

  if (selectedTech) {
    const techPosts = posts.filter((p) => p.techSlug === selectedTech.slug);
    const techThreads = threads.filter((t) => t.techSlug === selectedTech.slug);
    return (
      <div className="oc-workspace-page">
        <PageHeading title={selectedTech.name} description={selectedTech.description}>
          <Link to="/technologies" className="oc-secondary-button">All technologies</Link>
        </PageHeading>
        <section className="oc-panel mb-5" aria-labelledby="topic-summary">
          <header className="oc-panel-header">
            <div>
              <h2 id="topic-summary">Hub details</h2>
              <p>{selectedTech.category} · {techPosts.length} resources · {techThreads.length} discussions</p>
            </div>
            <Box size={19} aria-hidden="true" />
          </header>
          <div className="flex flex-wrap gap-2 px-4 py-3">
            {selectedTech.featuredTopics.map((topic) => (
              <span key={topic} className="oc-category-tag">
                {topic}
              </span>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <h2 className="cc-heading text-lg font-bold">
              Latest {selectedTech.name} Guides & News
            </h2>
            {techPosts.length > 0 ? (
              techPosts.map((p) => <PostCard key={p.id} post={p} />)
            ) : (
              <div className="cc-card p-6 text-sm cc-muted">
                Exploring {selectedTech.name} tutorials? Check out our full feed or contribute the newest guide!
              </div>
            )}
          </div>
          <div className="space-y-4 lg:col-span-4">
            <div className="cc-card p-4">
              <h3 className="cc-heading mb-3 text-xs font-bold uppercase tracking-wider">
                {selectedTech.name} Forum Q&A
              </h3>
              {techThreads.length > 0 ? (
                techThreads.map((t) => (
                  <Link
                    key={t.id}
                    to={`/forums/${t.id}`}
                    className="mb-2 block rounded-lg border border-[var(--borderColor)] p-2.5 text-xs hover:border-[var(--oc-accent)]"
                  >
                    <div className="font-bold cc-heading">{t.title}</div>
                    <div className="mt-1 cc-muted">
                      {t.status} • {t.replies.length} answers
                    </div>
                  </Link>
                ))
              ) : (
                <Link to="/forums" className="text-xs font-semibold text-[var(--oc-accent)] hover:underline">
                  Browse all forum threads →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categories = ['All', ...Array.from(new Set(TECHNOLOGIES.map((t) => t.category)))];
  const term = directoryQuery.trim().toLowerCase();
  const visible = TECHNOLOGIES.filter((topic) =>
    (category === 'All' || topic.category === category) &&
    (!term || [topic.name, topic.description, ...topic.featuredTopics].some((value) => value.toLowerCase().includes(term)))
  );

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Technology directory" description="Find AI models, frameworks, and engineering topics with dedicated guides and discussions." />

      <section className="oc-panel oc-directory" aria-labelledby="directory-heading">
        <header className="oc-panel-header">
          <div>
            <h2 id="directory-heading">Technology hubs</h2>
            <p role="status">{visible.length} of {TECHNOLOGIES.length} hubs</p>
          </div>
          <div className="oc-directory-controls">
            <label className="oc-directory-search">
              <Search size={17} aria-hidden="true" />
              <input type="search" placeholder="Search technologies" aria-label="Search technologies"
                value={directoryQuery} onChange={(event) => setDirectoryQuery(event.target.value)} />
            </label>
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Technology category">
              {categories.map((name) => <option key={name} value={name}>{name === 'All' ? 'All categories' : name}</option>)}
            </select>
          </div>
        </header>
        {visible.length ? (
          <>
            <div className="oc-directory-columns" aria-hidden="true"><span>Technology</span><span>Category</span><span>Resources</span><span>Discussions</span></div>
            <ul className="oc-directory-list">
              {visible.map((topic) => (
                <li key={topic.slug}>
                  <Link to={'/technologies/' + topic.slug} className="oc-directory-row">
                    <span className="oc-directory-name">
                      <Box className="oc-list-icon" size={19} aria-hidden="true" />
                      <span><strong>{topic.name}</strong><small>{topic.description}</small></span>
                    </span>
                    <span className="oc-category-tag">{topic.category}</span>
                    <span className="oc-directory-count">{posts.filter((post) => post.techSlug === topic.slug).length} <small>resources</small></span>
                    <span className="oc-directory-count">{threads.filter((thread) => thread.techSlug === topic.slug).length} <small>discussions</small></span>
                    <ArrowUpRight size={16} className="oc-directory-arrow" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="oc-directory-empty">
            <p>No technologies match your filters.</p>
            <button type="button" className="oc-secondary-button" onClick={() => { setDirectoryQuery(''); setCategory('All'); }}>Clear filters</button>
          </div>
        )}
      </section>
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const currentQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(currentQuery);
  const { posts, threads } = usePortal();
  useEffect(() => setQuery(currentQuery), [currentQuery]);

  const q = currentQuery.trim().toLowerCase();

  const matchedPosts = posts.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.technology.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  );
  const matchedThreads = threads.filter(
    (t) =>
      !q || t.title.toLowerCase().includes(q) || t.body.toLowerCase().includes(q)
  );
  const matchedEbooks = EBOOKS.filter(
    (b) => !q || b.title.toLowerCase().includes(q) || b.technology.toLowerCase().includes(q)
  );
  const matchedJobs = JOBS.filter(
    (j) =>
      !q ||
      j.title.toLowerCase().includes(q) ||
      j.stack.some((s) => s.toLowerCase().includes(q))
  );
  const matchedIq = INTERVIEW_QUESTIONS.filter(
    (iq) =>
      !q ||
      iq.question.toLowerCase().includes(q) ||
      iq.technology.toLowerCase().includes(q)
  );
  const matchedTopics = q ? TECHNOLOGIES.filter((topic) =>
    [topic.name, topic.description, ...topic.featuredTopics].some((value) => value.toLowerCase().includes(q))
  ) : [];
  const matchedEvents = q ? EVENTS.filter((event) =>
    [event.title, event.technology, event.description].some((value) => value.toLowerCase().includes(q))
  ) : [];
  const total = matchedPosts.length + matchedThreads.length + matchedEbooks.length +
    matchedJobs.length + matchedIq.length + matchedTopics.length + matchedEvents.length;

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  };

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Search OpenCrow" description="Find projects, technologies, workshops, and discussions." />
      <div className="cc-card mb-5 p-4">
        <form onSubmit={onSearch} className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search OpenCrow resources"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, technologies, and workshops"
              className="w-full oc-field py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[var(--oc-accent)]"
            />
          </div>
          <button
            type="submit"
            className="oc-contribute"
          >
            Search
          </button>
        </form>
        {q && (
          <p className="cc-muted mt-3 text-sm" role="status">
            {total ? `${total} ${total === 1 ? 'result' : 'results'} for “${currentQuery}”` : `No results for “${currentQuery}”. Try a topic like RAG or AI agents.`}
          </p>
        )}
      </div>

      {!!total && <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h2 className="cc-heading text-lg font-bold">Articles, Blogs, News & Videos</h2>
          {matchedPosts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
          {q && !matchedPosts.length && <p className="cc-muted text-sm">No matching posts.</p>}
        </div>
        <div className="space-y-4 lg:col-span-4">
          {!!matchedTopics.length && (
            <div className="cc-card p-4">
              <h2 className="cc-heading mb-2 text-sm font-bold">Technologies</h2>
              {matchedTopics.map((topic) => (
                <Link key={topic.slug} to={'/technologies/' + topic.slug} className="mb-2 block text-sm hover:underline">{topic.name}</Link>
              ))}
            </div>
          )}
          {!!matchedEvents.length && (
            <div className="cc-card p-4">
              <h2 className="cc-heading mb-2 text-sm font-bold">Workshops & events</h2>
              {matchedEvents.map((event) => (
                <Link key={event.id} to="/events" className="mb-2 block text-sm hover:underline">{event.title}</Link>
              ))}
            </div>
          )}
          <div className="cc-card p-4">
            <h3 className="cc-heading mb-2 flex items-center gap-1.5 text-xs font-bold uppercase">
              <HelpCircle className="h-3.5 w-3.5 text-[var(--brandMint)]" /> Forums ({matchedThreads.length})
            </h3>
            {matchedThreads.slice(0, 4).map((t) => (
              <Link
                key={t.id}
                to={`/forums/${t.id}`}
                className="mb-2 block text-xs font-semibold hover:text-[var(--oc-accent)]"
              >
                • {t.title}
              </Link>
            ))}
          </div>
          <div className="cc-card p-4">
            <h3 className="cc-heading mb-2 flex items-center gap-1.5 text-xs font-bold uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[var(--oc-accent)]" /> Ebooks ({matchedEbooks.length})
            </h3>
            {matchedEbooks.map((b) => (
              <Link key={b.id} to="/ebooks" className="mb-2 block text-xs font-semibold hover:text-[var(--oc-accent)]">
                • {b.title}
              </Link>
            ))}
          </div>
          <div className="cc-card p-4">
            <h3 className="cc-heading mb-2 flex items-center gap-1.5 text-xs font-bold uppercase">
              <Briefcase className="h-3.5 w-3.5 text-[var(--oc-warning)]" /> Jobs ({matchedJobs.length})
            </h3>
            {matchedJobs.map((j) => (
              <Link key={j.id} to="/jobs" className="mb-2 block text-xs font-semibold hover:text-[var(--oc-accent)]">
                • {j.title} ({j.company})
              </Link>
            ))}
          </div>
          {!!matchedIq.length && (
            <div className="cc-card p-4">
              <h2 className="cc-heading mb-2 text-sm font-bold">Interview questions</h2>
              {matchedIq.map((question) => (
                <Link key={question.id} to="/interview-questions" className="mb-2 block text-sm hover:underline">{question.question}</Link>
              ))}
            </div>
          )}
        </div>
      </div>}
    </div>
  );
};

export function SavedResourcesPage() {
  const { user, posts, bookmarkedIds, setAuthModalOpen } = usePortal();
  const saved = posts.filter((post) => bookmarkedIds.includes(post.id));

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Saved resources" />
      {!user ? (
        <div className="cc-card p-5">
          <p className="cc-muted">Sign in to view your bookmarks.</p>
          <button type="button" className="oc-secondary-button mt-3" onClick={() => setAuthModalOpen(true)}>Sign in</button>
        </div>
      ) : saved.length ? (
        <div className="space-y-4">{saved.map((post) => <PostCard key={post.id} post={post} />)}</div>
      ) : <p className="cc-card p-5 cc-muted">No resources saved yet.</p>}
    </div>
  );
}
