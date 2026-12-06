import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, Bookmark, ChevronDown, ChevronRight, LayoutDashboard, LogOut, Menu, Moon,
  PanelLeftClose, PanelLeftOpen, Plus, Search, Sun, User, UserRoundPen,
} from 'lucide-react';
import { accountRoleLabels, dashboardPath, isAdministrator, usePortal } from '../context/PortalContext';
import { WORKSPACE_NAV } from './Sidebar';

interface HeaderProps {
  onToggleNavigation: () => void;
  sidebarCollapsed: boolean;
  onOpenSearch: () => void;
  memberDashboard: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleNavigation, sidebarCollapsed, onOpenSearch, memberDashboard }) => {
  const { theme, setThemeMode, user, signOut, setAuthModalOpen, openContribute, bookmarkedIds } = usePortal();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenu = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);

  const segment = '/' + pathname.split('/')[1];
  const item = WORKSPACE_NAV.flatMap((group) => group.links).find((link) => link.to === pathname || link.to === segment);
  const pageName = item?.label ?? ({
    '/admin': 'Admin dashboard',
    '/dashboard': 'User dashboard',
    '/article': 'Project & article',
    '/profile': 'Edit profile',
    '/saved': 'Saved resources',
    '/search': 'Search',
  } as Record<string, string>)[segment] ?? segment.slice(1).replace(/-/g, ' ');
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  const admin = isAdministrator(user?.role);
  const contributionLabel = admin ? 'Publish' : 'Ask a question';

  useEffect(() => setAccountOpen(false), [pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    function dismiss(event: PointerEvent) {
      if (!accountMenu.current?.contains(event.target as Node)) setAccountOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [accountOpen]);

  return (
    <header className="oc-topbar">
      <div className="oc-topbar-title">
        <button className="oc-icon-button oc-mobile-menu" type="button" onClick={onToggleNavigation} aria-label="Open navigation"><Menu size={20} /></button>
        <button className="oc-icon-button oc-desktop-menu" type="button" onClick={onToggleNavigation}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-controls="workspace-navigation" aria-expanded={!sidebarCollapsed}>
          {memberDashboard ? <Menu size={20} /> : sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <Link className="oc-mobile-brand" to="/" aria-label="OpenCrow home">
          <img src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'} alt="" className="oc-mobile-brand-logo" />
        </Link>
        <nav className="oc-breadcrumb" aria-label="Breadcrumb">
          <Link to={dashboardPath(user?.role)}>{user ? 'Workspace' : 'Home'}</Link><ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{pageName}</span>
        </nav>
      </div>

      <div className="oc-topbar-actions">
        <button className="oc-search-trigger" type="button" onClick={onOpenSearch}
          aria-label="Open search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
          <Search size={18} aria-hidden="true" /><span>Search OpenCrow</span>
          <kbd aria-hidden="true">{navigator.platform.startsWith('Mac') ? '⌘ K' : 'Ctrl K'}</kbd>
        </button>
        <button className="oc-icon-button oc-theme-toggle" type="button" aria-label={themeLabel} title={themeLabel}
          onClick={() => setThemeMode(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        {user && (
          <button className="oc-contribute oc-workspace-publish" type="button" aria-label={contributionLabel} title={contributionLabel}
            onClick={() => openContribute(admin ? 'article' : 'forum')}>
            <Plus size={17} aria-hidden="true" /> <span>{contributionLabel}</span>
          </button>
        )}
        {user ? (
          <div className="oc-topbar-menu" ref={accountMenu} onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false);
          }} onKeyDown={(event) => {
            if (event.key === 'Escape' && accountOpen) {
              setAccountOpen(false);
              accountButton.current?.focus();
            }
          }}>
            <button className="oc-account" type="button" ref={accountButton} aria-label="Account"
              aria-expanded={accountOpen} aria-controls={accountOpen ? 'workspace-account' : undefined}
              onClick={() => setAccountOpen((open) => !open)}>
              {memberDashboard ? (
                <>
                  <span className="oc-member-account-avatar" aria-hidden="true">{user.initials}</span>
                  <span className="oc-member-account-name">{user.name}<small>Community member</small></span>
                  <ChevronDown size={15} aria-hidden="true" />
                </>
              ) : user.initials}
            </button>
            {accountOpen && (
              <div className="oc-popover" id="workspace-account">
                <strong>{user.name}<small>{accountRoleLabels[user.role]}</small></strong>
                <Link to={dashboardPath(user.role)} onClick={() => setAccountOpen(false)}><LayoutDashboard size={16} /> Dashboard</Link>
                <Link to="/profile" onClick={() => setAccountOpen(false)}><UserRoundPen size={16} /> Edit profile</Link>
                <Link to="/saved" onClick={() => setAccountOpen(false)}><Bookmark size={16} /> Saved resources ({bookmarkedIds.length})</Link>
                <Link to="/my-certificates" onClick={() => setAccountOpen(false)}><Award size={16} /> My Certificates</Link>
                <Link to="/members" onClick={() => setAccountOpen(false)}><Award size={16} /> Leaderboard</Link>
                <button type="button" onClick={async () => {
                  setAccountOpen(false);
                  if (await signOut()) navigate('/', { replace: true });
                }}><LogOut size={16} /> Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <button className="oc-secondary-button oc-header-signin" type="button" onClick={() => setAuthModalOpen(true)}>
            <User size={17} aria-hidden="true" /> Sign in
          </button>
        )}
      </div>
    </header>
  );
};
