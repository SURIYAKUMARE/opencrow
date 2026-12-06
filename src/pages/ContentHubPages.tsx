import { PageHeading } from '../components/PageHeading';
import { EmptyState } from '../components/EmptyState';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  Radio,
  ArrowUpRight,
  Filter,
  Search,
} from 'lucide-react';
import { TECHNOLOGIES } from '../data/content';
import { findResults, SEARCH_GROUPS, SEARCH_SHORTCUTS } from '../data/search';
import type { SearchGroup } from '../data/search';
import { ContentKind } from '../types/portal';
import { isAdministrator, useCatalog, usePortal } from '../context/PortalContext';
import { PostCard } from '../components/PostCard';
import { SourceCards } from '../components/SourceCards';
import { learningPathHref } from '../components/LearningPath';

const CURATED_FEEDS = {
  article: { section: 'projects', heading: 'Hands-on projects', action: 'Open project' },
  blog: { section: 'blogs', heading: 'Engineering publications', action: 'Read blog' },
  news: { section: 'news', heading: 'Official news sources', action: 'View news' },
  video: { section: 'videos', heading: 'Recorded lessons', action: 'Watch lesson' },
} as const;

interface ContentFeedPageProps {
  kind: ContentKind;
  title: string;
  subtitle: string;
}

export const ContentFeedPage: React.FC<ContentFeedPageProps> = ({ kind, title, subtitle }) => {
  const { posts, openContribute, user, loadingWorkspace } = usePortal();
  const [selectedTech, setSelectedTech] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'views' | 'likes'>('latest');
  const feed = CURATED_FEEDS[kind];
  const curated = useCatalog(feed.section).filter((item) => selectedTech === 'all' || item.techSlug === selectedTech);
  const datasets = useCatalog('datasets');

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
        {isAdministrator(user?.role) && <button
          type="button"
          onClick={() => openContribute(kind)}
          className="rounded-lg oc-btn-gradient px-4 py-2.5 text-xs font-bold text-white"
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
            className="oc-field px-3 py-2 text-sm"
          >
            <option value="all">All Technologies</option>
            {TECHNOLOGIES.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <label className="oc-sort-control">
          <span>Sort by</span>
          <select className="oc-field px-3 py-2 text-sm" value={sortBy} onChange={(event) => {
            const value = event.target.value;
            if (value === 'latest' || value === 'views' || value === 'likes') setSortBy(value);
          }}>
            <option value="latest">Latest</option>
            <option value="views">Most viewed</option>
            <option value="likes">Top liked</option>
          </select>
        </label>
      </div>

      <div className="space-y-4">
        {loadingWorkspace ? <p className="oc-result-note" role="status">Loading resources…</p> : items.length === 0 && curated.length === 0 ? (
          <EmptyState icon={BookOpen}
            title={selectedTech === 'all' ? 'Nothing published yet' : 'No resources match this technology'}
            description={selectedTech === 'all' ? 'Published resources will appear here.' : 'Clear the filter to see resources from every technology.'}>
            {selectedTech !== 'all' ? (
              <button className="oc-secondary-button" type="button" onClick={() => setSelectedTech('all')}>Clear filter</button>
            ) : isAdministrator(user?.role) ? (
              <button className="oc-secondary-button" type="button" onClick={() => openContribute(kind)}>Publish a resource</button>
            ) : <Link className="oc-secondary-button" to="/technologies">Explore technologies</Link>}
          </EmptyState>
        ) : (
          items.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
      {curated.length > 0 && (
        <section className="mt-6" aria-labelledby="curated-resources-heading">
          <h2 id="curated-resources-heading" className="cc-heading mb-3 font-bold">
            {feed.heading}
          </h2>
          <SourceCards resources={curated} action={feed.action} />
        </section>
      )}
      {kind === 'article' && selectedTech === 'all' && datasets.length > 0 && (
        <section className="mt-6" aria-labelledby="datasets-heading">
          <h2 id="datasets-heading" className="cc-heading mb-3 font-bold">Practice datasets</h2>
          <SourceCards resources={datasets} action="View dataset" />
        </section>
      )}
    </div>
  );
};

export const LiveTvPage: React.FC = () => {
  const { posts } = usePortal();
  const videos = useCatalog('videos');
  const recordings = posts.filter((post) => post.kind === 'video');

  return (
    <div className="oc-workspace-page">
      <PageHeading title="OpenCrow TV">
        <Link to="/videos" className="oc-secondary-button">Browse recordings</Link>
      </PageHeading>
      <section className="oc-panel mb-5">
        <header className="oc-panel-header"><h2>Live broadcasts</h2></header>
        <EmptyState icon={Radio} title="No live broadcast" description="Check the event calendar for upcoming sessions."><Link className="oc-secondary-button" to="/events">View events</Link></EmptyState>
      </section>
      <h2 className="cc-heading mb-3 font-bold">Recordings</h2>
      {recordings.map((post) => <PostCard key={post.id} post={post} />)}
      <SourceCards resources={videos} action="Watch lesson" />
    </div>
  );
};

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const currentQuery = params.get('q')?.trim() ?? '';
  const groupParam = params.get('type');
  const group = Object.keys(SEARCH_GROUPS).find((key) => key === groupParam) as SearchGroup | undefined;
  const [query, setQuery] = useState(currentQuery);
  const { posts, threads, loadingWorkspace, catalog, hiddenCatalogIds, communityEvents, hackathons } = usePortal();
  useEffect(() => setQuery(currentQuery), [currentQuery]);

  const results = useMemo(() => findResults(currentQuery, posts, threads, catalog, hiddenCatalogIds, communityEvents, hackathons),
    [currentQuery, posts, threads, catalog, hiddenCatalogIds, communityEvents, hackathons]);
  const visible = group ? results.filter((item) => item.group === group) : results;
  const counts = new Map<SearchGroup, number>();
  for (const item of results) counts.set(item.group, (counts.get(item.group) ?? 0) + 1);

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Search OpenCrow" description="Find resources, technologies, and discussions in one place." />
      <div className="oc-panel oc-search-page">
        <form className="oc-search-field" role="search" onSubmit={(event) => {
          event.preventDefault();
          setParams(query.trim() ? { q: query.trim() } : {});
        }}>
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label="Search OpenCrow resources" value={query} placeholder="Try RAG or AI agents"
            onChange={(event) => setQuery(event.target.value)} />
          <button className="oc-contribute" type="submit">Search</button>
        </form>
        {currentQuery && (
          <div className="oc-search-filters" aria-label="Filter search results">
            <button type="button" className="oc-chip-button" aria-pressed={!group} onClick={() => setParams({ q: currentQuery })}>All results <span>{results.length}</span></button>
            {Object.entries(SEARCH_GROUPS).map(([key, label]) => {
              const type = key as SearchGroup;
              if (!counts.has(type) && group !== type) return null;
              return (
                <button key={key} type="button" className="oc-chip-button" aria-pressed={group === type}
                  onClick={() => setParams({ q: currentQuery, type })}>{label} <span>{counts.get(type) ?? 0}</span></button>
              );
            })}
          </div>
        )}
      </div>

      {loadingWorkspace && currentQuery ? <p className="oc-result-note" role="status">Searching resources…</p> : currentQuery ? (
        visible.length ? (
          <section className="oc-panel" aria-labelledby="search-results-heading">
            <header className="oc-panel-header">
              <h2 id="search-results-heading">{group ? SEARCH_GROUPS[group] : 'Search results'}</h2>
              <p role="status">{visible.length} {visible.length === 1 ? 'match' : 'matches'} for “{currentQuery}”</p>
            </header>
            <ul className="oc-search-result-list">
              {visible.map((item) => (
                <li key={item.group + item.id}>
                  <Link to={item.to}>
                    <div><span className="oc-category-tag">{SEARCH_GROUPS[item.group]}</span><strong>{item.title}</strong><p>{item.detail}</p></div>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <EmptyState icon={Search} title="No matching results" description={'Try a broader search or choose a different category for “' + currentQuery + '”.'}>
            {group && <button type="button" className="oc-secondary-button" onClick={() => setParams({ q: currentQuery })}>Show all results</button>}
            <Link className="oc-secondary-button" to="/technologies">Browse technologies</Link>
          </EmptyState>
        )
      ) : (
        <section className="oc-panel">
          <header className="oc-panel-header"><h2>Browse by destination</h2></header>
          <ul className="oc-search-result-list">
            {SEARCH_SHORTCUTS.map((item) => <li key={item.id}><Link to={item.to}>
              <div><strong>{item.title}</strong><p>{item.detail}</p></div><ArrowUpRight size={17} aria-hidden="true" />
            </Link></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}

export function SavedResourcesPage() {
  const { user, posts, bookmarkedIds, setAuthModalOpen, technologyPath } = usePortal();
  const saved = posts.filter((post) => bookmarkedIds.includes(post.id));

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Saved resources">
        {user && <Link className="oc-secondary-button" to={learningPathHref(user.role)}>Saved technology hubs ({technologyPath.length})</Link>}
      </PageHeading>
      {!user ? (
        <EmptyState icon={Bookmark} title="Sign in to view saved resources">
          <button type="button" className="oc-secondary-button" onClick={() => setAuthModalOpen(true)}>Sign in</button>
        </EmptyState>
      ) : saved.length ? (
        <div className="space-y-4">{saved.map((post) => <PostCard key={post.id} post={post} />)}</div>
      ) : <EmptyState icon={Bookmark} title="No saved resources yet" description="Bookmark a resource to find it here later."><Link to="/articles" className="oc-secondary-button">Browse AI projects</Link></EmptyState>}
    </div>
  );
}
