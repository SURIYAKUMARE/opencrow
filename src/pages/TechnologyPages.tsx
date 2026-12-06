import { ArrowLeft, ArrowUpRight, BookOpen, Box, GitCompareArrows, Search, X } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeading } from '../components/PageHeading';
import { PostCard } from '../components/PostCard';
import { learningPathHref, SaveTechnologyHub } from '../components/LearningPath';
import { TechnologyLesson } from '../components/TechnologyLesson';
import { usePortal } from '../context/PortalContext';
import { TECHNOLOGIES } from '../data/content';
import { TECHNOLOGY_GUIDES } from '../data/technology-guides';
import type { TechnologyItem } from '../types/portal';

const directoryPath = '/technologies';
const maxCompared = 3;
const categories = [...new Set(TECHNOLOGIES.map(({ category }) => category))];

export function TechnologiesPage() {
  const { slug } = useParams();
  const { search } = useLocation();
  const selected = TECHNOLOGIES.find((topic) => topic.slug === slug);

  if (selected) return <TechnologyHub topic={selected} search={search} />;
  if (slug) return <div className="oc-workspace-page">
    <PageHeading title="Technology hub unavailable" />
    <EmptyState icon={Box} title="This hub could not be found">
      <Link className="oc-secondary-button" to={directoryPath + search}>Browse all technologies</Link>
    </EmptyState>
  </div>;
  return <TechnologyDirectory />;
}

function TechnologyDirectory() {
  const { posts, threads, user, technologyPath } = usePortal();
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const query = params.get('q') ?? '';
  const category = categories.find((name) => name === params.get('category')) ?? '';
  const sort = params.get('sort') ?? '';
  const selectedSlugs = [...new Set(params.getAll('compare'))]
    .filter((slug) => TECHNOLOGIES.some((topic) => topic.slug === slug))
    .slice(0, maxCompared);
  const selectedTopics = selectedSlugs.flatMap((slug) => TECHNOLOGIES.filter((topic) => topic.slug === slug));
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = TECHNOLOGIES.map((topic) => ({
    topic,
    resources: posts.filter((post) => post.techSlug === topic.slug).length,
    discussions: threads.filter((thread) => thread.techSlug === topic.slug).length,
  })).filter(({ topic }) => {
    const guide = TECHNOLOGY_GUIDES[topic.slug];
    const text = [topic.name, topic.category, topic.description, ...topic.featuredTopics, guide.useCase,
      ...(guide.keywords ?? [])].join(' ').toLowerCase();
    return (!category || topic.category === category) && words.every((word) => text.includes(word));
  });
  if (sort === 'name') visible.sort((a, b) => a.topic.name.localeCompare(b.topic.name));
  if (sort === 'resources') visible.sort((a, b) => b.resources - a.resources || a.topic.name.localeCompare(b.topic.name));

  function updateFilters(values: Record<string, string>, replace = false) {
    const next = new URLSearchParams(params);
    for (const [field, value] of Object.entries(values)) {
      if (value) next.set(field, value);
      else next.delete(field);
    }
    navigate({ search: next.toString(), hash }, { replace, preventScrollReset: true });
  }

  function updateComparison(slugs: string[]) {
    const next = new URLSearchParams(params);
    next.delete('compare');
    for (const slug of slugs) next.append('compare', slug);
    navigate({ search: next.toString(), hash: slugs.length >= 2 ? hash : '' }, { replace: true, preventScrollReset: true });
  }

  function toggleComparison(slug: string) {
    if (selectedSlugs.includes(slug)) updateComparison(selectedSlugs.filter((item) => item !== slug));
    else if (selectedSlugs.length < maxCompared) updateComparison([...selectedSlugs, slug]);
  }

  const clearFilters = () => updateFilters({ q: '', category: '', sort: '' });
  const comparisonOpen = hash === '#technology-comparison' && selectedTopics.length >= 2;

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Technology directory" description="Explore AI and software engineering hubs, compare approaches, and save hubs to your learning path.">
        <Link className="oc-secondary-button" to="/technologies/roadmaps">Guided roadmaps</Link>
        <Link className="oc-secondary-button" to={learningPathHref(user?.role)}>My learning path ({technologyPath.length})</Link>
      </PageHeading>

      <section className="oc-panel mb-5" aria-labelledby="technology-selection">
        <header className="oc-panel-header flex-wrap">
          <div>
            <h2 id="technology-selection">Compare technologies</h2>
            <p role="status">{selectedTopics.length} of {maxCompared} selected. Choose at least two to compare.</p>
          </div>
          {selectedTopics.length >= 2 && <Link className="oc-secondary-button" to={directoryPath + search + '#technology-comparison'}>
            <GitCompareArrows size={17} aria-hidden="true" /> View comparison
          </Link>}
        </header>
        {selectedTopics.length > 0 && <div className="flex flex-wrap items-center gap-2 px-4 py-3">
          {selectedTopics.map((topic) => <button type="button" key={topic.slug} className="oc-secondary-button max-w-full"
            onClick={() => toggleComparison(topic.slug)} aria-label={'Remove ' + topic.name + ' from comparison'}>
            {topic.name}<X size={15} className="shrink-0" aria-hidden="true" />
          </button>)}
          <button className="oc-text-link min-h-9" type="button" onClick={() => updateComparison([])}>Clear selection</button>
        </div>}
      </section>

      {comparisonOpen && <section className="oc-panel mb-5" id="technology-comparison" aria-labelledby="technology-comparison-heading">
        <header className="oc-panel-header">
          <h2 id="technology-comparison-heading">Technology comparison</h2>
          <Link className="oc-secondary-button" to={directoryPath + search}>Close comparison</Link>
        </header>
        <div className="oc-tech-comparison-grid">
          {selectedTopics.map((topic) => {
            const guide = TECHNOLOGY_GUIDES[topic.slug];
            return <article className="oc-tech-comparison-card" key={topic.slug}>
              <h3><Link className="oc-text-link" to={directoryPath + '/' + topic.slug + search}>{topic.name} <ArrowUpRight size={15} aria-hidden="true" /></Link></h3>
              <dl className="oc-tech-facts">
                <div><dt>Best for</dt><dd>{guide.useCase}</dd></div>
                <div><dt>Prerequisites</dt><dd>{guide.prerequisite}</dd></div>
                <div><dt>Trade-off</dt><dd>{guide.tradeoff}</dd></div>
              </dl>
            </article>;
          })}
        </div>
      </section>}

      <section className="oc-panel" aria-labelledby="directory-heading">
        <header className="oc-panel-header flex-wrap">
          <div>
            <h2 id="directory-heading">Technology hubs</h2>
            <p role="status">{visible.length} of {TECHNOLOGIES.length} hubs</p>
          </div>
          {(query || category || sort) && <button className="oc-secondary-button" type="button" onClick={clearFilters}>Clear filters</button>}
        </header>
        <div className="oc-tech-filters">
          <label>Search technologies
            <input className="oc-practice-field" type="search" placeholder="Try semantic search or Python" value={query}
              onChange={(event) => updateFilters({ q: event.target.value }, true)} />
          </label>
          <label>Category
            <select className="oc-practice-field" value={category} onChange={(event) => updateFilters({ category: event.target.value })}>
              <option value="">All categories</option>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>Sort by
            <select className="oc-practice-field" value={sort === 'name' || sort === 'resources' ? sort : ''} onChange={(event) => updateFilters({ sort: event.target.value })}>
              <option value="">Default order</option><option value="name">Name A–Z</option><option value="resources">Most community resources</option>
            </select>
          </label>
        </div>

        {visible.length ? <ul className="oc-tech-card-grid">
          {visible.map(({ topic, resources, discussions }) => {
            const active = selectedSlugs.includes(topic.slug);
            return <li className="oc-tech-card" key={topic.slug}>
              <div className="oc-tech-card-top"><Box className="oc-list-icon" size={21} aria-hidden="true" /><span className="oc-category-tag">{topic.category}</span></div>
              <h3><Link className="oc-text-link" to={directoryPath + '/' + topic.slug + search}>{topic.name} <ArrowUpRight size={15} aria-hidden="true" /></Link></h3>
              <p>{TECHNOLOGY_GUIDES[topic.slug].useCase}</p>
              <div className="oc-tech-card-actions">
                <span>{resources} {resources === 1 ? 'resource' : 'resources'} · {discussions} {discussions === 1 ? 'discussion' : 'discussions'}</span>
                <div className="flex flex-wrap gap-2">
                  <SaveTechnologyHub slug={topic.slug} name={topic.name} />
                  <button className="oc-secondary-button" type="button" aria-pressed={active} aria-label={'Compare ' + topic.name}
                    disabled={!active && selectedSlugs.length === maxCompared} onClick={() => toggleComparison(topic.slug)}>
                    <GitCompareArrows size={16} aria-hidden="true" /> {active ? 'Selected' : 'Compare'}
                  </button>
                </div>
              </div>
            </li>;
          })}
        </ul> : <EmptyState icon={Search} title="No technologies match your filters" description="Try a different term or clear the filters above." />}
      </section>
    </div>
  );
}

function TechnologyHub({ topic, search }: { topic: TechnologyItem; search: string }) {
  const { posts, threads, user } = usePortal();
  const guide = TECHNOLOGY_GUIDES[topic.slug];
  const techPosts = posts.filter((post) => post.techSlug === topic.slug);
  const techThreads = threads.filter((thread) => thread.techSlug === topic.slug);
  const related = guide.related.flatMap((slug) => TECHNOLOGIES.filter((item) => item.slug === slug));

  return (
    <div className="oc-workspace-page">
      <PageHeading title={topic.name} description={topic.description}>
        <Link to={directoryPath + search} className="oc-secondary-button"><ArrowLeft size={16} aria-hidden="true" /> All technologies</Link>
        <SaveTechnologyHub key={topic.slug} slug={topic.slug} name={topic.name} />
        <Link className="oc-secondary-button" to={learningPathHref(user?.role)}>My learning path</Link>
        <Link className="oc-secondary-button" to={{ search, hash: '#technology-lesson' }}>Learning materials</Link>
      </PageHeading>

      <section className="oc-panel mb-5" aria-labelledby="technology-start">
        <header className="oc-panel-header">
          <div><h2 id="technology-start">Get started</h2><p>{topic.category}</p></div>
          <BookOpen size={20} aria-hidden="true" />
        </header>
        <div className="grid gap-5 p-4 sm:p-6">
          <dl className="oc-tech-facts oc-tech-hub-facts">
            <div><dt>Best for</dt><dd>{guide.useCase}</dd></div>
            <div><dt>Prerequisites</dt><dd>{guide.prerequisite}</dd></div>
            <div><dt>Trade-off</dt><dd>{guide.tradeoff}</dd></div>
          </dl>
          <div className="oc-tech-exercise">
            <h3 className="cc-heading font-semibold">Documentation and practice links</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {guide.docs.map(({ href, label }) => <a key={href} className="oc-secondary-button" href={href} target="_blank" rel="noopener noreferrer">
                {label}<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
              </a>)}
              {guide.practice && <Link className="oc-secondary-button" to={guide.practice.to}>{guide.practice.label}</Link>}
            </div>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Topics">
            {topic.featuredTopics.map((name) => <li className="oc-category-tag" key={name}>{name}</li>)}
          </ul>
        </div>
      </section>

      <TechnologyLesson key={topic.slug} slug={topic.slug} exercise={guide.exercise} pathHref={learningPathHref(user?.role)} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="min-w-0 space-y-4" aria-labelledby="technology-resources">
          <h2 className="cc-heading text-lg font-bold" id="technology-resources">Community guides &amp; news</h2>
          {techPosts.length ? techPosts.map((post) => <PostCard key={post.id} post={post} />)
            : <EmptyState icon={BookOpen} title="No community resources for this hub yet">
              <Link to="/articles" className="oc-secondary-button">Browse AI projects</Link>
            </EmptyState>}
        </section>
        <div className="grid content-start gap-4">
          <section className="oc-panel p-4" aria-labelledby="technology-discussions">
            <h2 className="cc-heading mb-3 font-semibold" id="technology-discussions">Discussions</h2>
            {techThreads.length ? <ul className="space-y-2">{techThreads.map((thread) => <li key={thread.id}>
              <Link className="oc-text-link break-words" to={'/forums/' + thread.id}>{thread.title}</Link>
              <p className="mt-1 text-sm cc-muted">{thread.status} · {thread.replies.length} {thread.replies.length === 1 ? 'answer' : 'answers'}</p>
            </li>)}</ul> : <Link to="/forums" className="oc-text-link">Browse all discussions <ArrowUpRight size={15} aria-hidden="true" /></Link>}
          </section>
          <section className="oc-panel p-4" aria-labelledby="technology-related">
            <h2 className="cc-heading mb-3 font-semibold" id="technology-related">Related hubs</h2>
            <ul className="space-y-2">{related.map((item) => <li key={item.slug}>
              <Link className="oc-text-link" to={directoryPath + '/' + item.slug + search}>{item.name} <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </li>)}</ul>
          </section>
        </div>
      </div>
    </div>
  );
}
