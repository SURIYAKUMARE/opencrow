import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SourceCards } from './SourceCards';
import { useCatalog } from '../context/PortalContext';
import type { CatalogSection, SourceResource } from '../data/library';

export function CatalogSearch({ section, label, action }: { section: CatalogSection; label: string; action: string }) {
  const resources = useCatalog(section);
  const { key } = useLocation();
  return <SearchableCards key={key} resources={resources} label={label} action={action} />;
}

function SearchableCards({ resources, label, action }: { resources: SourceResource[]; label: string; action: string }) {
  const [query, setQuery] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = resources.filter(({ title, source, description }) => {
    const text = [title, source, description].join(' ').toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  return (
    <>
      <label className="mb-2 block max-w-md text-sm font-semibold cc-heading">
        {label}
        <input className="oc-field mt-1 w-full px-3 py-2" type="search" value={query}
          onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p role="status" className="mb-4 text-sm cc-muted">Showing {visible.length} of {resources.length}</p>
      {visible.length > 0
        ? <SourceCards resources={visible} action={action} />
        : <p className="cc-muted">No resources match your search.</p>}
    </>
  );
}
