import { PageHeading } from '../components/PageHeading';
import { usePortal } from '../context/PortalContext';

export function AdminPage() {
  const { user, loadingWorkspace, inquiries, openContribute, setAuthModalOpen } = usePortal();

  return (
    <div className="oc-workspace-page">
      <PageHeading title="Administration" description="Publish resources and review submissions." />
      {loadingWorkspace ? <p className="cc-muted">Loading workspace…</p> : user?.role !== 'admin' ? (
        <div className="cc-card p-5">
          <p className="cc-muted">Administrator access is required.</p>
          {!user && <button className="oc-secondary-button mt-3" type="button" onClick={() => setAuthModalOpen(true)}>Sign in</button>}
        </div>
      ) : (
        <section className="oc-panel">
          <header className="oc-panel-header">
            <h2>Inbox</h2>
            <button className="oc-contribute" type="button" onClick={() => openContribute('article')}>Publish a resource</button>
          </header>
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
      )}
    </div>
  );
}
