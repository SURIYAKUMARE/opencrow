import { BookOpen, Inbox, MessageSquare, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';
import { AdminControls } from '../components/AdminControls';
import { UserManagement } from '../components/UserManagement';

const INQUIRY_LABELS = { contact: 'Contact', consulting: 'Consulting', bug: 'Bug report' };

export function AdminPage() {
  const { inquiries, openContribute, posts, threads, adminAction } = usePortal();
  const [category, setCategory] = useState('all');
  const [workingInquiry, setWorkingInquiry] = useState<string | null>(null);
  const visible = category === 'all' ? inquiries : inquiries.filter((item) => item.category === category);
  const stats = [
    { label: 'Published resources', value: posts.length, icon: BookOpen },
    { label: 'Community discussions', value: threads.length, icon: MessageSquare },
    { label: 'Inbox submissions', value: inquiries.length, icon: Inbox },
  ];

  return (
    <div className="oc-workspace-page">
      <div className="oc-dashboard-intro">
        <PageHeading title="Admin dashboard" description="Manage accounts, the landing page, library, community content, and inbox.">
          <button type="button" className="oc-dashboard-primary" onClick={() => openContribute('article')}>
            <Plus size={18} aria-hidden="true" /> Publish a resource
          </button>
          <Link className="oc-dashboard-secondary" to="/articles">Browse published projects</Link>
        </PageHeading>
      </div>
      <section className="oc-metrics oc-admin-metrics mb-4" aria-label="Administrative overview">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="oc-metric" key={label}>
            <div className="oc-metric-header"><span>{label}</span><Icon className="oc-metric-icon" size={30} aria-hidden="true" /></div>
            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </section>
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Admin sections">
        <Link className="oc-secondary-button" to="/admin#admin-users">Users</Link>
        <Link className="oc-secondary-button" to="/admin#admin-site">Site settings</Link>
        <Link className="oc-secondary-button" to="/admin#admin-catalog">Resource catalog</Link>
        <Link className="oc-secondary-button" to="/admin#admin-moderation">Moderation</Link>
        <Link className="oc-secondary-button" to="/admin#admin-inbox">Inbox</Link>
      </nav>
      <UserManagement />
      <AdminControls />
      <section className="oc-panel mt-4 scroll-mt-24" aria-labelledby="admin-inbox">
        <header className="oc-panel-header">
          <div><h2 id="admin-inbox">Inbox</h2><p role="status">{visible.length} {visible.length === 1 ? 'submission' : 'submissions'}</p></div>
          {!!inquiries.length && (
            <select className="oc-field px-3 py-2 text-sm" value={category}
              aria-label="Filter inbox by type" onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All submission types</option>
              {Object.entries(INQUIRY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          )}
        </header>
        {!visible.length ? (
          <EmptyState icon={Inbox} title={category === 'all' ? 'Inbox is empty' : 'No submissions of this type'}
            description={category === 'all' ? 'Contact messages, consulting inquiries, and bug reports will appear here.' : undefined}>
            {category !== 'all' && <button className="oc-secondary-button" type="button" onClick={() => setCategory('all')}>Show all submissions</button>}
          </EmptyState>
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
  );
}
