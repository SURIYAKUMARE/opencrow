import { useSearchParams } from 'react-router-dom';
import { SourceCards } from './SourceCards';
import { useCatalog } from '../context/PortalContext';
import type { CatalogSection, SourceResource } from '../data/library';

export function CatalogSearch({ section, label, action }: { section: CatalogSection; label: string; action: string }) {
  const resources = useCatalog(section);
  return <SearchableCards resources={resources} label={label} action={action} />;
}

function SearchableCards({ resources, label, action }: { resources: SourceResource[]; label: string; action: string }) {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  function updateQuery(value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set('q', value); else next.delete('q');
    setParams(next, { replace: true });
  }
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = resources.filter(({ title, source, description }) => {
    const text = [title, source, description].join(' ').toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  return (
    <>
      <div className="mb-2 flex max-w-lg flex-wrap items-end gap-2">
        <label className="block min-w-0 flex-1 text-sm font-semibold cc-heading">
          {label}
          <input className="oc-field mt-1 w-full px-3 py-2" type="search" value={query}
            onChange={(event) => updateQuery(event.target.value)} />
        </label>
        {query && <button className="oc-secondary-button" type="button" onClick={() => updateQuery('')}>Clear search</button>}
      </div>
      <p role="status" className="mb-4 text-sm cc-muted">Showing {visible.length} of {resources.length}</p>
      {visible.length > 0
        ? <SourceCards resources={visible} action={action} />
        : <p className="cc-muted">No resources match your search.</p>}
    </>
  );
}
