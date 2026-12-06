import { BookOpen, CalendarDays, GraduationCap, Inbox, MessageSquare, Plus, Settings2, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import { AdminControls } from '../components/AdminControls';
import { UserManagement } from '../components/UserManagement';
import { HackathonAdmin } from '../components/HackathonAdmin';
import { CommunityEventAdmin } from '../components/CommunityEventAdmin';
import { LearningPath } from '../components/LearningPath';

const INQUIRY_LABELS = { contact: 'Contact', consulting: 'Consulting', bug: 'Bug report' };
const ADMIN_SECTIONS = [
  { id: 'admin-users', label: 'Users', icon: Users },
  { id: 'admin-events', label: 'Programs', icon: CalendarDays },
  { id: 'admin-site', label: 'Site settings', icon: Settings2 },
  { id: 'admin-catalog', label: 'Resource catalog', icon: BookOpen },
  { id: 'admin-moderation', label: 'Moderation', icon: ShieldCheck },
  { id: 'admin-inbox', label: 'Inbox', icon: Inbox },
  { id: 'admin-learning', label: 'My learning path', icon: GraduationCap },
] as const;

export function AdminPage() {
  const { inquiries, openContribute, posts, threads, users, adminAction } = usePortal();
  const { hash } = useLocation();
  const activeSection = hash === '#admin-hackathons' ? 'admin-hackathons'
    : ADMIN_SECTIONS.find((section) => '#' + section.id === hash)?.id ?? 'admin-users';
  const programsOpen = activeSection === 'admin-events' || activeSection === 'admin-hackathons';
  const [category, setCategory] = useState('all');
  const [inboxStatus, setInboxStatus] = useState('all');
  const [inboxSearch, setInboxSearch] = useState('');
  const [workingInquiry, setWorkingInquiry] = useState<string | null>(null);
  const query = inboxSearch.trim().toLowerCase();
  const visible = inquiries.filter((item) => (category === 'all' || item.category === category)
    && (inboxStatus === 'all' || Boolean(item.resolved) === (inboxStatus === 'resolved'))
    && [item.subject, item.email, item.message].join(' ').toLowerCase().includes(query));
  const inboxFiltered = category !== 'all' || inboxStatus !== 'all' || Boolean(inboxSearch);
  function resetInboxFilters() {
    setCategory('all');
    setInboxStatus('all');
    setInboxSearch('');
  }
  const stats = [
    { label: 'Active accounts', value: users.filter((account) => !account.disabled).length, icon: Users, section: 'admin-users', tone: 'blue' },
    { label: 'Published posts', value: posts.length, icon: BookOpen, section: 'admin-moderation', tone: 'crimson' },
    { label: 'Open discussions', value: threads.filter((thread) => thread.status === 'Open').length, icon: MessageSquare, section: 'admin-moderation', tone: 'teal' },
    { label: 'Open inbox items', value: inquiries.filter((item) => !item.resolved).length, icon: Inbox, section: 'admin-inbox', tone: 'amber' },
  ];

  return (
    <div className="oc-workspace-page">
      <div className="oc-dashboard-intro">
        <PageHeading title="Admin dashboard" description="Manage accounts, the landing page, library, community content, and inbox.">
          <button type="button" className="oc-dashboard-primary" onClick={() => openContribute('article')}>
            <Plus size={18} aria-hidden="true" /> Publish a resource
          </button>
          <Link className="oc-dashboard-secondary" to="/admin#admin-events"><CalendarDays size={17} aria-hidden="true" /> Manage programs</Link>
        </PageHeading>
      </div>
      <section className="oc-metrics oc-admin-metrics mb-4" aria-label="Administrative overview">
        {stats.map(({ label, value, icon: Icon, section, tone }) => (
          <Link className="oc-metric" key={label} to={'/admin#' + section}>
            <div className="oc-metric-header"><span>{label}</span><Icon className={'oc-metric-icon oc-tone-' + tone} size={33} aria-hidden="true" /></div>
            <strong>{value.toLocaleString()}</strong>
          </Link>
        ))}
      </section>
      <nav className="oc-section-nav" aria-label="Admin sections">
        {ADMIN_SECTIONS.map(({ id, label, icon: Icon }) => (
          <Link key={id} to={'/admin#' + id} aria-current={activeSection === id || (id === 'admin-events' && programsOpen) ? 'location' : undefined}>
            <Icon size={17} aria-hidden="true" /> {label}
          </Link>
        ))}
      </nav>
      <div className="oc-admin-content">
        {activeSection === 'admin-learning' && <LearningPath id="admin-learning" />}
        <div hidden={activeSection !== 'admin-users'}><UserManagement /></div>
        {programsOpen && <nav className="oc-program-nav" aria-label="Program type">
          <Link to="/admin#admin-events" aria-current={activeSection === 'admin-events' ? 'location' : undefined}>Workshops & events</Link>
          <Link to="/admin#admin-hackathons" aria-current={activeSection === 'admin-hackathons' ? 'location' : undefined}>Hackathons</Link>
        </nav>}
        <div hidden={activeSection !== 'admin-events'}><CommunityEventAdmin /></div>
        <div hidden={activeSection !== 'admin-hackathons'}><HackathonAdmin /></div>
        <AdminControls activeSection={activeSection} />
        <section id="admin-inbox" className="oc-panel" aria-labelledby="admin-inbox-heading" hidden={activeSection !== 'admin-inbox'}>
          <header className="oc-panel-header">
            <div><h2 id="admin-inbox-heading">Inbox</h2><p role="status">{visible.length} {visible.length === 1 ? 'submission' : 'submissions'}</p></div>
          </header>
          {!!inquiries.length && <div className="grid gap-3 border-b border-[var(--borderColor)] p-4 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
            <label className="grid gap-1 text-sm font-semibold">Search inbox
              <input type="search" className="oc-practice-field" value={inboxSearch}
                onChange={(event) => setInboxSearch(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">Submission type
              <select className="oc-practice-field" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">All types</option>
                {Object.entries(INQUIRY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">Status
              <select className="oc-practice-field" value={inboxStatus} onChange={(event) => setInboxStatus(event.target.value)}>
                <option value="all">All statuses</option>
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
            {inboxFiltered && <button className="oc-secondary-button justify-self-start" type="button" onClick={resetInboxFilters}>Clear filters</button>}
          </div>}
          {!visible.length ? (
            <EmptyState icon={Inbox} title={inboxFiltered ? 'No submissions match your filters' : 'Inbox is empty'}
              description={inboxFiltered ? undefined : 'Contact messages, consulting inquiries, and bug reports will appear here.'} />
          ) : (
            <ul className="divide-y divide-[var(--borderColor)]">
              {visible.map((item) => (
                <li key={item.id} className="p-4">
                  <p className="mb-1 text-sm cc-muted">{INQUIRY_LABELS[item.category]} · {item.createdAt} · {item.resolved ? 'Resolved' : 'Open'}</p>
                  <h3 className="font-semibold cc-heading">{item.subject}</h3>
                  {item.email && <p className="break-words text-sm cc-muted">{item.email}</p>}
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">{item.message}</p>
                  <button type="button" className="oc-secondary-button mt-3" disabled={workingInquiry === item.id} onClick={async () => {
                    setWorkingInquiry(item.id);
                    try { await adminAction('inquiry-status', { id: item.id, resolved: !item.resolved }); }
                    finally { setWorkingInquiry(null); }
                  }}>{item.resolved ? 'Reopen' : 'Mark resolved'}</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
