import { BookOpen, Inbox, MessageSquare } from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';

export function AdminPage() {
  const { inquiries, openContribute, posts, threads } = usePortal();
  const stats = [
    { label: 'Published resources', value: posts.length, icon: BookOpen },
    { label: 'Community discussions', value: threads.length, icon: MessageSquare },
    { label: 'Inbox submissions', value: inquiries.length, icon: Inbox },
  ];

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Admin dashboard" description="Publish resources and review submissions.">
        <button className="oc-contribute" type="button" onClick={() => openContribute('article')}>Publish a resource</button>
      </PageHeading>
      <section className="oc-metrics mb-4" aria-label="Administrative overview">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="oc-metric" key={label}>
            <div className="oc-metric-header"><span>{label}</span><Icon className="oc-metric-icon" size={30} aria-hidden="true" /></div>
            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </section>
      <section className="oc-panel" aria-labelledby="admin-inbox">
        <header className="oc-panel-header"><h2 id="admin-inbox">Inbox</h2></header>
        {inquiries.length === 0 ? <p className="p-4 cc-muted">No submissions yet.</p> : (
          <ul className="divide-y divide-[var(--borderColor)]">
            {inquiries.map((item) => (
              <li key={item.id} className="p-4">
                <p className="mb-1 text-sm cc-muted">{item.category} · {item.createdAt}</p>
                <h3 className="font-semibold cc-heading">{item.subject}</h3>
                {item.email && <p className="text-sm cc-muted">{item.email}</p>}
                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{item.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
