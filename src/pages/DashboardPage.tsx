import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Bookmark, BookOpen, BriefcaseBusiness, CalendarDays, ClipboardList, Code2, Database, FileText, GraduationCap, MessageSquare, Play, Trophy,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { CHALLENGES, LEARNING_PATHS } from '../data/community';
import { catalogResources } from '../data/library';
import { TECHNOLOGIES } from '../data/content';
import { sessionDate } from '../data/community-events';
import { practicePath, usePracticeActivity } from '../data/practice-activity';
import { readPracticeDrafts } from '../data/practice-drafts';
import { LearningPath } from '../components/LearningPath';

const CONTENT_KINDS = [
  { kind: 'article', section: 'projects', label: 'Projects & guides', to: '/articles', color: 'var(--chart-blue)' },
  { kind: 'blog', section: 'blogs', label: 'Engineering blogs', to: '/blogs', color: 'var(--chart-teal)' },
  { kind: 'news', section: 'news', label: 'AI news', to: '/news', color: 'var(--chart-amber)' },
  { kind: 'video', section: 'videos', label: 'Videos', to: '/videos', color: 'var(--chart-violet)' },
] as const;

const CATEGORY_COLORS = ['var(--chart-blue)', 'var(--chart-teal)', 'var(--chart-violet)', 'var(--chart-amber)', 'var(--chart-rose)'];
const PRACTICE_LINKS = [
  { title: 'MCQ practice', detail: 'Quizzes by topic', to: '/challenges', icon: ClipboardList },
  { title: 'Coding practice', detail: 'Write and test solutions', to: '/practice/coding', icon: Code2 },
  { title: 'Company preparation', detail: 'Track-based interview prep', to: '/interview-questions', icon: BriefcaseBusiness },
  { title: 'SQL practice', detail: 'Query a practice database', to: '/practice/sql', icon: Database },
  { title: 'Study notes', detail: 'Quick revision & PDFs', to: '/notes', icon: FileText },
];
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
  const { user, authors, posts, threads, bookmarkedIds, openContribute, catalog, hiddenCatalogIds, communityEvents } = usePortal();
  const { best } = usePracticeActivity(user?.id);
  const completed = best.filter((attempt) => attempt.score === attempt.total).length;
  const draft = readPracticeDrafts(user?.id)[0];
  const draftPath = draft && practicePath(draft.mode, draft.exercise);
  const resumePath = draft?.mode === 'code' && draftPath
    ? draftPath + (draftPath.includes('?') ? '&' : '?') + 'language=' + encodeURIComponent(draft.language)
    : draftPath;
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
    { label: 'AI projects', value: projectLinks.length, detail: 'Community builds and official tutorials', to: '/articles', icon: Code2, tone: 'crimson' },
    { label: 'Learning tracks', value: LEARNING_PATHS.length, detail: 'Guided learning paths', to: '/learn', icon: GraduationCap, tone: 'teal' },
    { label: 'Workshops & events', value: upcoming.length, detail: 'Upcoming and open schedules', to: '/events', icon: CalendarDays, tone: 'amber' },
    { label: 'Practice solved', value: completed, detail: 'Exercises with a perfect score in your saved activity', to: '/practice/activity', icon: Trophy, tone: 'violet' },
  ];
  const leaders = Object.values(authors).filter((author) => author.points > 0)
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name)).slice(0, 3);
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { dateStyle: 'long' });
  const challenge = CHALLENGES[Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % CHALLENGES.length];

  const library = [
    ...CONTENT_KINDS.map((item) => ({
      ...item,
      count: posts.filter((post) => post.kind === item.kind).length + catalogResources(item.section, catalog, hiddenCatalogIds).length,
    })),
    { label: 'Ebooks', to: '/ebooks', color: 'var(--chart-rose)', count: books.length },
  ];
  const barMax = Math.max(1, ...library.map((item) => item.count));

  return (
    <div className="oc-workspace-page oc-member-dashboard">
      <div className="oc-member-main">
        <section className="oc-member-welcome" aria-labelledby="member-welcome">
          <div className="oc-member-welcome-copy">
            <p className="oc-member-date"><CalendarDays size={18} aria-hidden="true" />{date}</p>
            <h1 id="member-welcome">Welcome back,<br />{user?.name}</h1>
            <p>{draft ? 'Pick up your saved practice or explore the library.' : 'Practice a skill, build a project, or explore the resource library.'}</p>
            <div className="oc-member-hero-actions">
              {resumePath ? <Link className="oc-dashboard-primary" to={resumePath}><Play size={17} aria-hidden="true" /> Resume practice <ArrowRight size={17} aria-hidden="true" /></Link>
                : <a className="oc-dashboard-primary" href="#practice-shortcuts"><Play size={17} aria-hidden="true" /> Browse practice <ArrowRight size={17} aria-hidden="true" /></a>}
              <a className="oc-dashboard-secondary" href="#library-heading"><BookOpen size={18} aria-hidden="true" /> Explore resources</a>
            </div>
          </div>
          <div className="oc-member-hero-art" aria-hidden="true">
            <img src="/opencrow-dashboard-robot.webp" width={1600} height={533} alt="" />
          </div>
        </section>
        <section className="oc-member-stats" aria-label="Workspace at a glance">
          {stats.map(({ label, value, detail, to, icon: Icon, tone }) => (
            <Link className="oc-member-stat" key={label} to={to} title={detail}>
              <Icon className={'oc-metric-icon oc-tone-' + tone} size={36} aria-hidden="true" />
              <span><span>{label}</span><strong>{value.toLocaleString()}</strong></span>
              <ArrowUpRight className="oc-member-stat-arrow" size={14} aria-hidden="true" />
            </Link>
          ))}
        </section>

        <section className="oc-next-practice" aria-labelledby="practice-shortcuts">
          <div className="oc-member-section-heading">
            <h2 id="practice-shortcuts">Practice</h2>
            <Link className="oc-text-link" to="/practice/activity">View activity <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          {draft && resumePath && <Link className="oc-secondary-button mb-3 min-w-0" to={resumePath}>
            <Play size={17} className="shrink-0" aria-hidden="true" /><span className="break-words">Resume {draft.title}</span>
          </Link>}
          <div className="oc-practice-shortcuts">
            {PRACTICE_LINKS.map(({ title, detail, to, icon: Icon }) => (
              <Link key={to} to={to}>
                <Icon className="oc-list-icon" size={20} aria-hidden="true" />
                <span><strong>{title}</strong><small>{detail}</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <LearningPath />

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
              <div><h2 id="topics-heading">Technology coverage</h2><p>{TOPIC_GROUPS.length} categories across {TECHNOLOGIES.length} hubs</p></div>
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

      <aside className="oc-member-side" aria-label="Community highlights">
        <section aria-labelledby="member-leaderboard">
          <h2 id="member-leaderboard">Leaderboard</h2>
          <div className="oc-member-leaders">
            {leaders.length ? (
              <ol className="oc-member-podium">
                {leaders.map((author, rank) => (
                  <li key={author.id} className={'oc-member-rank oc-member-rank-' + (rank + 1)}>
                    <span className="oc-member-rank-number" aria-label={'Rank ' + (rank + 1)}>{rank + 1}</span>
                    <span className="oc-member-avatar" aria-hidden="true">{author.avatarInitials}</span>
                    <strong>{author.name}</strong>
                    <small>{author.points.toLocaleString()} pts</small>
                  </li>
                ))}
              </ol>
            ) : <p className="oc-member-no-ranks">Member rankings will appear when contributors earn points.</p>}
            <Link className="oc-secondary-button" to="/members">View leaderboard <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
        {challenge && (
          <section aria-labelledby="member-challenge">
            <h2 id="member-challenge">Challenge of the day</h2>
            <Link className="oc-member-challenge" to={'/challenges#' + challenge.id}>
              <Code2 size={28} aria-hidden="true" />
              <strong>{challenge.title}</strong>
              <span>{challenge.questions.length} practice questions <ArrowUpRight size={16} aria-hidden="true" /></span>
            </Link>
          </section>
        )}
        <section aria-labelledby="member-community">
          <h2 id="member-community">Community</h2>
          <div className="oc-member-shortcuts">
            <button type="button" className="oc-secondary-button" onClick={() => openContribute('forum')}><MessageSquare size={17} aria-hidden="true" /> Ask a question</button>
            <Link className="oc-secondary-button" to="/forums"><MessageSquare size={17} aria-hidden="true" /> Forum · {openThreads} open</Link>
            <Link className="oc-secondary-button" to="/hackathons"><Trophy size={17} aria-hidden="true" /> Hackathons</Link>
            <Link className="oc-secondary-button" to="/saved"><Bookmark size={17} aria-hidden="true" /> Saved resources ({bookmarkedIds.length})</Link>
          </div>
        </section>
      </aside>
    </div>
  );
};
