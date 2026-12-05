import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Bookmark, BookOpen, Box, CalendarDays, Code2, GraduationCap, MessageSquare, Trophy,
} from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import { LEARNING_PATHS } from '../data/community';
import { catalogResources } from '../data/library';
import { TECHNOLOGIES } from '../data/content';
import { sessionDate } from '../data/community-events';

const CONTENT_KINDS = [
  { kind: 'article', section: 'projects', label: 'Projects & guides', to: '/articles', color: 'var(--chart-blue)' },
  { kind: 'blog', section: 'blogs', label: 'Engineering blogs', to: '/blogs', color: 'var(--chart-indigo)' },
  { kind: 'news', section: 'news', label: 'AI news', to: '/news', color: 'var(--chart-teal)' },
  { kind: 'video', section: 'videos', label: 'Videos', to: '/videos', color: 'var(--chart-amber)' },
] as const;

const CATEGORY_COLORS = ['var(--chart-blue)', 'var(--chart-teal)', 'var(--chart-indigo)', 'var(--chart-amber)', 'var(--chart-slate)'];
const TOPIC_GROUPS = Array.from(new Set(TECHNOLOGIES.map((topic) => topic.category))).map((label, index) => ({
  label,
  count: TECHNOLOGIES.filter((topic) => topic.category === label).length,
  color: CATEGORY_COLORS[index],
}));
const TOPIC_RING = TOPIC_GROUPS.map(({ color, count }, index) => {
  const start = TOPIC_GROUPS.slice(0, index).reduce((total, group) => total + group.count, 0);
  return color + ' ' + (start / TECHNOLOGIES.length * 100) + '% ' + ((start + count) / TECHNOLOGIES.length * 100) + '%';
}).join(', ');

export const DashboardPage: React.FC = () => {
  const { posts, threads, bookmarkedIds, openContribute, catalog, hiddenCatalogIds, communityEvents } = usePortal();
  const books = catalogResources('books', catalog, hiddenCatalogIds);
  const events = catalogResources('events', catalog, hiddenCatalogIds);
  const upcoming = communityEvents.filter((event) => event.published && (!event.startsAt || Date.parse(event.endsAt || event.startsAt) > Date.now()))
    .sort((a, b) => (Date.parse(a.startsAt) || Infinity) - (Date.parse(b.startsAt) || Infinity));
  const projects = posts.filter((post) => post.kind === 'article');
  const projectLinks = [
    ...projects.map((post) => ({ id: post.id, title: post.title, source: post.technology, to: '/article/' + post.slug })),
    ...catalogResources('projects', catalog, hiddenCatalogIds).map((item) => ({ ...item, to: '/articles#' + item.id })),
  ];
  const openThreads = threads.filter((thread) => thread.status === 'Open').length;
  const stats = [
    { label: 'AI projects', value: projectLinks.length, detail: 'Community builds and official tutorials', to: '/articles', icon: Code2, tone: 'blue' },
    { label: 'Technology hubs', value: TECHNOLOGIES.length, detail: TOPIC_GROUPS.length + ' topic categories', to: '/technologies', icon: Box, tone: 'indigo' },
    { label: 'Learning tracks', value: LEARNING_PATHS.length, detail: 'Guided learning paths', to: '/learn', icon: GraduationCap, tone: 'teal' },
    { label: 'Forum discussions', value: threads.length, detail: openThreads + ' open threads', to: '/forums', icon: MessageSquare, tone: 'blue' },
    { label: 'Workshops & events', value: upcoming.length, detail: 'Upcoming and open schedules', to: '/events', icon: CalendarDays, tone: 'amber' },
    { label: 'Ebooks', value: books.length, detail: 'Read online', to: '/ebooks', icon: BookOpen, tone: 'indigo' },
  ];

  const library = [
    ...CONTENT_KINDS.map((item) => ({
      ...item,
      count: posts.filter((post) => post.kind === item.kind).length + catalogResources(item.section, catalog, hiddenCatalogIds).length,
    })),
    { label: 'Ebooks', to: '/ebooks', color: 'var(--chart-indigo)', count: books.length },
  ];
  const barMax = Math.max(1, ...library.map((item) => item.count));

  return (
    <div className="oc-workspace-page">
      <div className="oc-dashboard-intro">
        <PageHeading title="User dashboard" description="Explore AI resources and take part in the OpenCrow community.">
          <button type="button" className="oc-dashboard-primary" onClick={() => openContribute('forum')}>
            <MessageSquare size={17} aria-hidden="true" /> Ask a question
          </button>
          <Link to="/saved" className="oc-dashboard-secondary"><Bookmark size={17} aria-hidden="true" /> Saved resources ({bookmarkedIds.length})</Link>
          <Link to="/hackathons" className="oc-dashboard-secondary"><Trophy size={17} aria-hidden="true" /> Hackathons</Link>
        </PageHeading>
      </div>

      <section className="oc-metrics" aria-label="Workspace at a glance">
        {stats.map(({ label, value, detail, to, icon: Icon, tone }) => (
          <Link className="oc-metric" key={label} to={to}>
            <div className="oc-metric-header"><span>{label}</span><Icon className={'oc-metric-icon oc-tone-' + tone} size={30} aria-hidden="true" /></div>
            <strong>{value.toLocaleString()}</strong>
            <small>{detail}</small>
          </Link>
        ))}
      </section>

      <div className="oc-dashboard-grid">
        <section className="oc-panel" aria-labelledby="library-heading">
          <header className="oc-panel-header">
            <div><h2 id="library-heading">Resource library</h2><p>Resources by format</p></div>
            <BookOpen size={19} aria-hidden="true" />
          </header>
          <ul className="oc-bars">
            {library.map(({ label, count, color, to }) => (
              <li key={to}>
                <Link to={to} className="oc-bar">
                  <span>{label}</span>
                  <span className="oc-bar-track" aria-hidden="true"><i style={{ width: (count / barMax * 100) + '%', background: color }} /></span>
                  <strong>{count}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="oc-panel" aria-labelledby="topics-heading">
          <header className="oc-panel-header">
            <div><h2 id="topics-heading">Technology coverage</h2><p>Hubs grouped by category</p></div>
            <Link className="oc-text-link" to="/technologies">View directory <ArrowUpRight size={15} /></Link>
          </header>
          <div className="oc-topic-chart">
            <div className="oc-ring" aria-hidden="true" style={{ background: 'conic-gradient(' + TOPIC_RING + ')' }}>
              <div><strong>{TECHNOLOGIES.length}</strong><small>hubs</small></div>
            </div>
            <ul className="oc-legend">
              {TOPIC_GROUPS.map(({ label, count, color }) => (
                <li key={label}><i style={{ background: color }} aria-hidden="true" /><span>{label}</span><strong>{count}</strong></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="oc-panel" aria-labelledby="projects-heading">
          <header className="oc-panel-header">
            <div><h2 id="projects-heading">Projects to try</h2><p>Build something with a tutorial or a community guide.</p></div>
            <Link className="oc-text-link" to="/articles">View all <ArrowUpRight size={15} /></Link>
          </header>
          <div className="oc-dashboard-list">
            {projectLinks.slice(0, 4).map((project) => (
              <Link key={project.id} to={project.to}>
                <Code2 size={18} className="oc-list-icon" />
                <span><strong>{project.title}</strong><small>{project.source}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <section className="oc-panel" aria-labelledby="workshops-heading">
          <header className="oc-panel-header">
            <div><h2 id="workshops-heading">Workshops & events</h2><p>Find your next session.</p></div>
            <Link className="oc-text-link" to="/events">View calendar <ArrowUpRight size={15} /></Link>
          </header>
          <div className="oc-dashboard-list">
            {(upcoming.length ? upcoming.map((event) => ({ ...event, subtitle: sessionDate(event) })) : events.map((event) => ({ ...event, subtitle: event.source }))).slice(0, 4).map((event) => (
              <Link key={event.id} to={'/events#' + event.id}>
                <CalendarDays size={18} className="oc-list-icon" aria-hidden="true" />
                <span><strong>{event.title}</strong><small>{event.subtitle}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
