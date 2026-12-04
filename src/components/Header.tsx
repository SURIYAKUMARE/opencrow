import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, Bookmark, ChevronRight, FileText, HelpCircle, LogOut, Menu, Moon,
  PanelLeftClose, PanelLeftOpen, Plus, Search, Sun, User,
} from 'lucide-react';
import { dashboardPath, usePortal } from '../context/PortalContext';
import { WORKSPACE_NAV } from './Sidebar';

interface HeaderProps {
  onToggleNavigation: () => void;
  sidebarCollapsed: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleNavigation, sidebarCollapsed }) => {
  const { theme, setThemeMode, user, signOut, setAuthModalOpen, openContribute, posts, threads, bookmarkedIds } = usePortal();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [query, setQuery] = useState('');
  const [panel, setPanel] = useState<'search' | 'account' | null>(null);
  const header = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const segment = '/' + pathname.split('/')[1];
  const item = WORKSPACE_NAV.flatMap((group) => group.links).find((link) => link.to === segment);
  const pageName = item?.label ?? ({
    '/admin': 'Admin dashboard',
    '/dashboard': 'User dashboard',
    '/article': 'Project & article',
  } as Record<string, string>)[segment] ?? segment.slice(1).replace(/-/g, ' ');
  const term = query.trim().toLowerCase();
  const quickPosts = term ? posts.filter((post) =>
    [post.title, post.technology, ...post.tags].some((value) => value.toLowerCase().includes(term))
  ).slice(0, 4) : [];
  const quickThreads = term ? threads.filter((thread) => thread.title.toLowerCase().includes(term)).slice(0, 2) : [];
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  useEffect(() => {
    setPanel(null);
    setQuery(new URLSearchParams(search).get('q') ?? '');
  }, [pathname, search]);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setPanel(null);
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (searchInput.current?.offsetWidth) searchInput.current.focus();
      else navigate('/search');
    }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [navigate]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!term) return;
    setPanel(null);
    navigate('/search?q=' + encodeURIComponent(query.trim()));
  }

  return (
    <header className="oc-topbar" ref={header} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setPanel(null);
    }}>
      <div className="oc-topbar-title">
        <button className="oc-icon-button oc-mobile-menu" type="button" onClick={onToggleNavigation} aria-label="Open navigation"><Menu size={20} /></button>
        <button className="oc-icon-button oc-desktop-menu" type="button" onClick={onToggleNavigation}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-controls="workspace-navigation" aria-expanded={!sidebarCollapsed}>
          {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <Link className="oc-mobile-brand" to="/" aria-label="OpenCrow — See More. Solve Smarter">
          <img
            src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'}
            alt="OpenCrow — See More. Solve Smarter"
            className="oc-mobile-brand-logo"
          />
        </Link>
        <div className="oc-breadcrumb"><Link to={dashboardPath(user?.role)}>{user ? 'Workspace' : 'Home'}</Link><ChevronRight size={14} /><span>{pageName}</span></div>
      </div>

      <div className="oc-topbar-actions">
        <div className="oc-header-search">
          <form role="search" onSubmit={submit}>
            <Search size={16} aria-hidden="true" />
            <input ref={searchInput} type="search" placeholder="Search OpenCrow" aria-label="Search OpenCrow"
              aria-keyshortcuts="Control+K Meta+K" value={query} onFocus={() => setPanel('search')}
              onChange={(event) => { setQuery(event.target.value); setPanel('search'); }} />
            {!query && <kbd aria-hidden="true">{navigator.platform.startsWith('Mac') ? '⌘ K' : 'Ctrl K'}</kbd>}
          </form>
          {panel === 'search' && term && (
            <div className="oc-popover oc-search-results">
              {quickPosts.map((post) => <Link key={post.id} to={'/article/' + post.slug} onClick={() => setPanel(null)}><FileText size={16} /> {post.title}</Link>)}
              {quickThreads.map((thread) => <Link key={thread.id} to={'/forums/' + thread.id} onClick={() => setPanel(null)}><HelpCircle size={16} /> {thread.title}</Link>)}
              <Link to={'/search?q=' + encodeURIComponent(query.trim())} onClick={() => setPanel(null)}><Search size={16} /> Search for “{query.trim()}”</Link>
            </div>
          )}
        </div>
        <Link className="oc-icon-button oc-mobile-search" to="/search" aria-label="Search OpenCrow"><Search size={19} /></Link>
        <button className="oc-icon-button" type="button" aria-label={themeLabel} title={themeLabel}
          onClick={() => { setPanel(null); setThemeMode(theme === 'dark' ? 'light' : 'dark'); }}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button className="oc-contribute" type="button" aria-label="Contribute" onClick={() => { setPanel(null); openContribute(user?.role === 'admin' ? 'article' : 'forum'); }}>
          <Plus size={17} /> <span>Contribute</span>
        </button>
        {user ? (
          <div className="oc-topbar-menu">
            <button className="oc-account" type="button" aria-label="Account" aria-expanded={panel === 'account'}
              onClick={() => setPanel(panel === 'account' ? null : 'account')}>{user.initials}</button>
            {panel === 'account' && (
              <div className="oc-popover">
                <strong>{user.name}<small>{user.role === 'admin' ? 'Administrator' : 'User'}</small></strong>
                <Link to={dashboardPath(user.role)} onClick={() => setPanel(null)}>Dashboard</Link>
                <Link to="/members" onClick={() => setPanel(null)}><Award size={16} /> Leaderboard & rank</Link>
                <Link to="/saved" onClick={() => setPanel(null)}><Bookmark size={16} /> Saved bookmarks ({bookmarkedIds.length})</Link>
                <button type="button" onClick={async () => {
                  setPanel(null);
                  if (await signOut()) navigate('/', { replace: true });
                }}><LogOut size={16} /> Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <button className="oc-icon-button" type="button" aria-label="Sign in" onClick={() => setAuthModalOpen(true)}><User size={19} /></button>
        )}
      </div>
    </header>
  );
};
