import { useState } from 'react';
import type { FormEvent } from 'react';
import { usePortal } from '../context/PortalContext';
import { CATALOG_SECTIONS, catalogResources } from '../data/library';
import type { CatalogEntry, CatalogSection } from '../data/library';
import { TECHNOLOGIES } from '../data/content';
import type { PostItem } from '../types/portal';

const inputClass = 'oc-field w-full px-3 py-2 text-sm';
const fieldClass = 'grid gap-1 text-sm font-semibold';
const sections = Object.keys(CATALOG_SECTIONS) as CatalogSection[];
const ideaStatuses = ['Under Review', 'Planned', 'In Progress', 'Shipped'] as const;

function TextField({ label, name, value, limit, multiline = false, optional = false }: {
  label: string; name: string; value?: string; limit: number; multiline?: boolean; optional?: boolean;
}) {
  const props = { name, defaultValue: value, maxLength: limit, required: !optional, className: inputClass };
  return <label className={fieldClass}>{label}
    {multiline ? <textarea {...props} rows={3} /> : <input {...props} type={name === 'url' || name === 'videoUrl' ? 'url' : 'text'} />}
  </label>;
}

export function AdminControls({ activeSection }: { activeSection: string }) {
  const { adminAction, catalog, hiddenCatalogIds, moderation, settings } = usePortal();
  const [section, setSection] = useState<CatalogSection>('books');
  const [entry, setEntry] = useState<CatalogEntry | null>(null);
  const [post, setPost] = useState<PostItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [catalogFormVersion, setCatalogFormVersion] = useState(0);
  const resources = catalogResources(section, catalog, []);

  async function change(operation: string, fields: object, onSuccess?: () => void) {
    setBusy(true);
    try {
      if (await adminAction(operation, fields)) onSuccess?.();
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>, operation: string, fields = {}, onSuccess?: () => void) {
    event.preventDefault();
    void change(operation, { ...Object.fromEntries(new FormData(event.currentTarget)), ...fields }, onSuccess);
  }

  return (
    <div className="grid gap-4">
      <section id="admin-site" className="oc-panel" hidden={activeSection !== 'admin-site'}>
        <header className="oc-panel-header"><div><h2>Site settings</h2><p>Update the public landing page.</p></div></header>
        <form className="grid gap-3 p-4" onSubmit={(event) => submit(event, 'settings')}>
          <TextField label="Landing headline (optional)" name="headline" value={settings.headline} limit={100} optional />
          <TextField label="Landing description (optional)" name="description" value={settings.description} limit={300} optional multiline />
          <TextField label="Site announcement (optional)" name="announcement" value={settings.announcement} limit={250} optional />
          <button className="oc-dashboard-primary justify-self-start" disabled={busy}>Save site settings</button>
        </form>
      </section>
      <section id="admin-catalog" className="oc-panel" hidden={activeSection !== 'admin-catalog'}>
        <header className="oc-panel-header"><div><h2>Resource catalog</h2><p>Add or edit links and control what members can browse.</p></div></header>
        <div className="grid gap-4 p-4 lg:grid-cols-2">
          <div>
            <label className={fieldClass}>Catalog section
              <select className={inputClass} value={section} disabled={busy} onChange={(event) => {
                setSection(event.target.value as CatalogSection);
                setEntry(null);
              }}>
                {sections.map((key) => <option key={key} value={key}>{CATALOG_SECTIONS[key].label}</option>)}
              </select>
            </label>
            <ul className="mt-3 divide-y divide-[var(--borderColor)]">
              {resources.map((item) => {
                const hidden = hiddenCatalogIds.includes(item.id);
                return <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span>{item.title}{hidden && <small className="ml-2 cc-muted">Hidden</small>}</span>
                  <span className="flex gap-1">
                    <button type="button" className="oc-secondary-button" disabled={busy} onClick={() => setEntry({ ...item, section })} aria-label={'Edit ' + item.title}>Edit</button>
                    <button type="button" className="oc-secondary-button" disabled={busy}
                      onClick={() => void change('catalog-visibility', { id: item.id, hidden: !hidden })}
                      aria-label={(hidden ? 'Show ' : 'Hide ') + item.title}>{hidden ? 'Show' : 'Hide'}</button>
                  </span>
                </li>;
              })}
            </ul>
          </div>
          <form key={entry?.id ?? section + catalogFormVersion} className="grid content-start gap-3" onSubmit={(event) =>
            submit(event, 'catalog-save', { section, id: entry?.id ?? '' }, () => {
              setEntry(null);
              setCatalogFormVersion((version) => version + 1);
            })}>
            <h3 className="cc-heading font-semibold">{entry ? 'Edit resource link' : 'Add resource link'}</h3>
            <TextField label="Resource title" name="title" value={entry?.title} limit={240} />
            <TextField label="Author or publisher" name="source" value={entry?.source} limit={140} />
            <TextField label="Resource URL" name="url" value={entry?.url} limit={2000} />
            <TextField label="Resource description" name="description" value={entry?.description} limit={1200} multiline />
            <label className={fieldClass}>Technology
              <select className={inputClass} name="techSlug" defaultValue={entry?.techSlug || ''}>
                <option value="">General</option>
                {TECHNOLOGIES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              <button className="oc-dashboard-primary" disabled={busy}>{entry ? 'Save resource link' : 'Add resource link'}</button>
              {entry && <button type="button" className="oc-secondary-button" disabled={busy} onClick={() => setEntry(null)}>Cancel edit</button>}
            </div>
          </form>
        </div>
      </section>
      {moderation && <section id="admin-moderation" className="oc-panel" hidden={activeSection !== 'admin-moderation'}>
        <header className="oc-panel-header"><div><h2>Publishing & moderation</h2><p>Edit published resources, manage visibility, and update community statuses.</p></div></header>
        <div className="grid gap-5 p-4">
          {(['posts', 'threads', 'ideas'] as const).map((collection) => (
            <div key={collection}>
              <h3 className="cc-heading mb-1 font-semibold">{{ posts: 'Published resources', threads: 'Discussions', ideas: 'Community ideas' }[collection]}</h3>
              {moderation[collection].length === 0 && <p className="text-sm cc-muted">No entries yet.</p>}
              <ul className="divide-y divide-[var(--borderColor)]">
                {moderation[collection].map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    <span>{item.title}{item.hidden && <small className="ml-2 cc-muted">Hidden</small>}</span>
                    <span className="flex flex-wrap gap-2">
                      {'sections' in item && <button type="button" className="oc-secondary-button" disabled={busy} onClick={() => setPost(item)}>Edit post</button>}
                      {'status' in item && <select className="oc-field px-2 py-1" value={item.status}
                        aria-label={'Status of ' + item.title} disabled={busy}
                        onChange={(event) => void change(collection === 'threads' ? 'thread-status' : 'idea-status', { id: item.id, status: event.target.value })}>
                        {(collection === 'threads' ? ['Open', 'Solved'] : ideaStatuses).map((status) => <option key={status}>{status}</option>)}
                      </select>}
                      <button type="button" className="oc-secondary-button" disabled={busy}
                        onClick={() => void change('visibility', { collection, id: item.id, hidden: !item.hidden })}>
                        {item.hidden ? 'Restore' : 'Hide'}
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {post && <form key={post.id} className="grid gap-3 rounded-lg border border-[var(--borderColor)] p-4"
            onSubmit={(event) => submit(event, 'post-edit', { id: post.id }, () => setPost(null))}>
            <h3 className="cc-heading font-semibold">Edit published resource</h3>
            <TextField label="Post title" name="title" value={post.title} limit={240} />
            <TextField label="Post summary" name="summary" value={post.summary} limit={1000} />
            <TextField label="Overview" name="body" value={post.sections[0]?.paragraphs.join('\n\n')} limit={20000} multiline />
            {post.kind === 'video' && <TextField label="Recording URL" name="videoUrl" value={post.videoUrl} limit={2000} />}
            <div className="flex gap-2">
              <button className="oc-dashboard-primary" disabled={busy}>Save post</button>
              <button type="button" className="oc-secondary-button" disabled={busy} onClick={() => setPost(null)}>Cancel edit</button>
            </div>
          </form>}
        </div>
      </section>}
    </div>
  );
}
