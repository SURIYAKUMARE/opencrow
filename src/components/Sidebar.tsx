import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Award, Bookmark, BookOpen, Box, CalendarDays, Code2, Compass, GraduationCap, LayoutGrid, Newspaper,
  BriefcaseBusiness, ChevronDown, ClipboardList, Database, FileText, Globe, LifeBuoy, MessageSquare, Radio, Sparkles, Trophy, Users, Video, X,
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
      { label: 'Workshops & events', to: '/events', icon: CalendarDays },
      { label: 'Hackathons', to: '/hackathons', icon: Trophy },
    ],
  },
  {
    label: 'Practice',
    links: [
      { label: 'MCQ practice', to: '/challenges', icon: ClipboardList },
      { label: 'Coding practice', to: '/practice/coding', icon: Code2 },
      { label: 'Projects', to: '/articles', icon: Box },
      { label: 'Company preparation', to: '/interview-questions', icon: BriefcaseBusiness },
      { label: 'SQL practice', to: '/practice/sql', icon: Database },
      { label: 'Practice activity', to: '/practice/activity', icon: Award },
    ],
  },
  {
    label: 'Learn',
    links: [
      { label: 'Learning tracks', to: '/learn', icon: GraduationCap },
      { label: 'Tools & models', to: '/technologies', icon: Box },
      { label: 'Certifications', to: '/certification', icon: Award },
    ],
  },
  {
    label: 'Library',
    links: [
      { label: 'Study notes', to: '/notes', icon: FileText },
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
      { label: 'Leaderboard', to: '/members', icon: Users },
      { label: 'Project ideas', to: '/ideas', icon: Sparkles },
    ],
  },
  {
    label: 'Careers',
    links: [
      { label: 'Resume builder', to: '/resume', icon: FileText },
      { label: 'AI jobs', to: '/jobs', icon: Compass },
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
  const activeGroup = WORKSPACE_NAV.find((group) => group.links.some(({ to }) => pathname === to || pathname.startsWith(to + '/')))?.label;
  const [expanded, setExpanded] = useState<string | undefined>(activeGroup);
  useEffect(() => setExpanded(activeGroup), [activeGroup]);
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
        {groups.map((group) => {
          const primary = group.label === 'Workspace';
          const compact = !mobile && collapsed;
          const linksVisible = primary || compact || expanded === group.label;
          const panelId = (mobile ? 'drawer-' : 'rail-') + group.label.toLowerCase();
          return <div className="oc-rail-group" key={group.label}>
            {primary || compact ? <h2>{group.label}</h2> :
              <button className="oc-rail-section" type="button" aria-expanded={linksVisible} aria-controls={panelId}
                onClick={() => setExpanded(linksVisible ? undefined : group.label)}>
                {group.label}<ChevronDown size={15} aria-hidden="true" />
              </button>}
            <div id={panelId} hidden={!linksVisible}>
            {primary && (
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
          </div>;
        })}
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
