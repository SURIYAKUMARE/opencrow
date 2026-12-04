import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Award, Bookmark, BookOpen, Box, CalendarDays, Code2, Compass, GraduationCap, LayoutGrid, Newspaper,
  FileText, Globe, LifeBuoy, MessageSquare, Radio, Sparkles, Trophy, Users, Video, X,
} from 'lucide-react';
import { dashboardPath, usePortal } from '../context/PortalContext';

interface SidebarProps {
  mobileOpen: boolean;
  collapsed: boolean;
  onCloseMobile: () => void;
}

export const WORKSPACE_NAV = [
  {
    label: 'Workspace',
    links: [
      { label: 'AI projects', to: '/articles', icon: Code2 },
      { label: 'Learning tracks', to: '/learn', icon: GraduationCap },
      { label: 'Tools & models', to: '/technologies', icon: Box },
    ],
  },
  {
    label: 'Library',
    links: [
      { label: 'Ebooks', to: '/ebooks', icon: BookOpen },
      { label: 'Videos', to: '/videos', icon: Video },
      { label: 'AI knowledge & ethics', to: '/ai-knowledge', icon: Globe },
      { label: 'Engineering blogs', to: '/blogs', icon: FileText },
      { label: 'AI news', to: '/news', icon: Newspaper },
      { label: 'OpenCrow TV', to: '/live', icon: Radio },
    ],
  },
  {
    label: 'Community',
    links: [
      { label: 'Discussions', to: '/forums', icon: MessageSquare },
      { label: 'AI communities', to: '/communities', icon: Globe },
      { label: 'Workshops & events', to: '/events', icon: CalendarDays },
      { label: 'Skill challenges', to: '/challenges', icon: Trophy },
      { label: 'Certifications', to: '/certification', icon: Award },
      { label: 'Leaderboard', to: '/members', icon: Users },
      { label: 'Project ideas', to: '/ideas', icon: Sparkles },
    ],
  },
  {
    label: 'Careers',
    links: [
      { label: 'AI jobs', to: '/jobs', icon: Compass },
      { label: 'Interview practice', to: '/interview-questions', icon: FileText },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, collapsed, onCloseMobile }) => {
  const { theme, user } = usePortal();
  const dialog = useRef<HTMLDialogElement>(null);
  const groups = WORKSPACE_NAV.map((group) => group.label === 'Workspace' && user ? {
    ...group, links: [...group.links, { label: 'Saved resources', to: '/saved', icon: Bookmark }],
  } : group);
  const { pathname } = useLocation();
  const logoSrc = theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png';

  useEffect(() => {
    const drawer = dialog.current;
    if (!drawer) return;
    if (mobileOpen && !drawer.open) drawer.showModal();
    if (!mobileOpen && drawer.open) drawer.close();
  }, [mobileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches && dialog.current?.open) dialog.current.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  const content = (mobile = false) => (
    <div className="oc-rail">
      <div className="oc-rail-brand">
        <Link to="/" className="oc-brand" onClick={onCloseMobile} aria-label="OpenCrow home" title="OpenCrow home">
          <img src={!mobile && collapsed ? '/opencrow-icon.png' : logoSrc} alt="" className="oc-brand-logo" />
        </Link>
        {mobile && <button className="oc-icon-button" type="button" onClick={onCloseMobile} aria-label="Close navigation"><X size={20} /></button>}
      </div>
      <nav className="oc-rail-nav" aria-label="Main navigation">
        {groups.map((group) => (
          <div className="oc-rail-group" key={group.label}>
            <h2>{group.label}</h2>
            {group.label === 'Workspace' && (
              <NavLink className="oc-rail-link" to={dashboardPath(user?.role)} end onClick={onCloseMobile}
                aria-label={user ? 'Dashboard' : 'Home'} title={user ? 'Dashboard' : 'Home'}>
                <LayoutGrid size={17} aria-hidden="true" /> <span className="oc-rail-label">{user ? 'Dashboard' : 'Home'}</span>
              </NavLink>
            )}
            {group.links.map(({ label, to, icon: Icon }) => (
              <NavLink className="oc-rail-link" key={to} to={to} onClick={onCloseMobile} aria-label={label} title={label}>
                <Icon size={17} aria-hidden="true" /> <span className="oc-rail-label">{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="oc-rail-footer">
        <NavLink to="/sitemap" className="oc-rail-link" onClick={onCloseMobile} aria-label="All resources" title="All resources"><Compass size={17} /> <span className="oc-rail-label">All resources</span></NavLink>
        <NavLink to="/contact" className="oc-rail-link" onClick={onCloseMobile} aria-label="Help & support" title="Help & support"><LifeBuoy size={17} /> <span className="oc-rail-label">Help & support</span></NavLink>
      </div>
    </div>
  );

  return (
    <>
      <aside id="workspace-navigation" className={'oc-desktop-rail' + (collapsed ? ' oc-rail-collapsed' : '')}>{content()}</aside>
      <dialog
        ref={dialog}
        className="oc-mobile-rail"
        aria-label="Navigation"
        onClose={onCloseMobile}
        onClick={(event) => { if (event.target === event.currentTarget) onCloseMobile(); }}
      >
        <div key={pathname} className="oc-drawer-content">{content(true)}</div>
      </dialog>
    </>
  );
};
