import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { findResults, SEARCH_GROUPS, SEARCH_SHORTCUTS } from '../data/search';

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { posts, threads, catalog, hiddenCatalogIds, communityEvents, hackathons } = usePortal();
  const [query, setQuery] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const term = query.trim();
  const results = term ? findResults(term, posts, threads, catalog, hiddenCatalogIds, communityEvents, hackathons).slice(0, 6) : SEARCH_SHORTCUTS.slice(0, 5);

  useEffect(() => {
    const modal = dialog.current;
    if (modal && !modal.open) {
      modal.showModal();
      field.current?.focus();
    }
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!term) return;
    dialog.current?.close();
    navigate('/search?q=' + encodeURIComponent(term));
  }

  function navigateResults(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = Array.from(dialog.current?.querySelectorAll<HTMLAnchorElement>('.oc-search-dialog-results a') ?? []);
    if (!links.length) return;
    const index = links.findIndex((link) => link === event.target);
    if (index < 0 && event.target !== field.current) return;
    event.preventDefault();
    const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : links.length - 1) : index + (event.key === 'ArrowDown' ? 1 : -1);
    (links[next] ?? field.current)?.focus();
  }

  return (
    <dialog ref={dialog} className="oc-search-dialog" aria-labelledby="quick-search-heading" onClose={onClose} onKeyDown={navigateResults}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="oc-search-dialog-body">
        <div className="oc-search-dialog-heading">
          <h2 id="quick-search-heading">Search OpenCrow</h2>
          <button type="button" className="oc-icon-button" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </div>
        <form className="oc-search-field" role="search" onSubmit={submit}>
          <Search size={20} aria-hidden="true" />
          <input ref={field} type="search" aria-label="Search OpenCrow resources" placeholder="Try RAG or AI agents"
            value={query} onChange={(event) => setQuery(event.target.value)} />
          <button className="oc-contribute" type="submit" disabled={!term} aria-label="See all results"><ArrowRight size={18} /></button>
        </form>
        <p className="oc-search-dialog-label" role="status">{term ? (results.length ? 'Top matches' : 'No matches. Try a different topic.') : 'Quick links'}</p>
        {!!results.length && <ul className="oc-search-dialog-results">
          {results.map((item) => (
            <li key={item.group + item.id}>
              <Link to={item.to} onClick={() => dialog.current?.close()}>
                <span>{item.title}<small>{term ? SEARCH_GROUPS[item.group] : item.detail}</small></span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>}
      </div>
    </dialog>
  );
}
