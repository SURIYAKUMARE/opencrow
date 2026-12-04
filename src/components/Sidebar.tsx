import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Bot,
  Calendar,
  Code2,
  Cpu,
  FileText,
  FolderGit2,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutGrid,
  MessageSquare,
  Moon,
  Sparkles,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import {
  AicRaiseLogo,
  RathinamGroupLogo,
  RathinamIncubatorLogo,
  StartupTnLogo,
} from './PartnerLogos';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SIDEBAR_LINKS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Learn AI', to: '/learn', icon: GraduationCap },
  { label: 'Build AI', to: '/articles', icon: Code2 },
  { label: 'Community', to: '/forums', icon: MessageSquare },
  { label: 'Research Hub', to: '/ebooks', icon: BookOpen },
  { label: 'Events', to: '/events', icon: Calendar },
  { label: 'AI Tools', to: '/technologies', icon: LayoutGrid },
  { label: 'AI Agents', to: '/technologies/ai-agents-mcp', icon: Bot },
  { label: 'Projects', to: '/technologies/rag-vector-search', icon: FolderGit2 },
  { label: 'Challenges', to: '/challenges', icon: Trophy },
  { label: 'AI Blogs', to: '/blogs', icon: FileText },
  { label: 'Resources', to: '/interview-questions', icon: Cpu },
  { label: 'Leaderboard', to: '/members', icon: Users },
  { label: 'Reward Center', to: '/certification', icon: Award },
  { label: 'AI Prompt Arena', to: '/ideas', icon: Sparkles },
  { label: 'Support', to: '/contact', icon: HelpCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { theme, setThemeMode, user, setAuthModalOpen } = usePortal();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-slate-200 bg-white dark:border-[#1B274B] dark:bg-[#0B1124]">
      <div>
        {/* Brand Header (OpenCrow Kept Intact) */}
        <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-4 dark:border-[#1B274B]">
          <Link to="/" onClick={onCloseMobile} className="block">
            <img
              src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'}
              alt="OpenCrow - See More. Solve Smarter"
              className="h-10 w-auto object-contain"
            />
            <span className="mt-1 block text-[11px] font-semibold tracking-wide text-[#6366F1] dark:text-[#818CF8]">
              AI Community Platform
            </span>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded p-1 lg:hidden cc-muted"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-0.5 px-2.5 py-3">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[8px] px-3 py-2 text-[13px] font-medium transition-all ${
                    isActive
                      ? 'border-l-2 border-[#60A5FA] bg-gradient-to-r from-[#2563EB]/25 via-[#6366F1]/20 to-transparent font-bold text-[#2563EB] dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#9AA8CC] dark:hover:bg-[#131C3A] dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0 text-[#6366F1] dark:text-[#818CF8]" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Ecosystem Partners (Rathinam & AIC RAISE) + Theme + Member Card */}
      <div className="space-y-3 p-3">
        <div className="rounded-[10px] border border-slate-200 bg-slate-50 p-2.5 dark:border-[#1D2951] dark:bg-[#0D142B]">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider cc-muted">
            <span>Theme</span>
            <span className="text-[#6366F1] dark:text-[#67F5DC]">{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-[8px] bg-slate-200/70 p-1 dark:bg-[#070B19]">
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              className={`flex items-center justify-center gap-1 rounded-[6px] py-1 text-[11px] font-bold transition ${
                theme === 'light'
                  ? 'bg-white text-amber-600 shadow'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              <Sun className="h-3 w-3" /> Light
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              className={`flex items-center justify-center gap-1 rounded-[6px] py-1 text-[11px] font-bold transition ${
                theme === 'dark'
                  ? 'bg-[#6366F1] text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon className="h-3 w-3" /> Dark
            </button>
          </div>
        </div>

        <div className="rounded-[10px] border border-slate-200 bg-slate-50/80 p-3 dark:border-[#1D2951] dark:bg-[#0D142B]">
          <div className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
            Ecosystem Partners
          </div>
          <div className="space-y-2.5">
            <RathinamGroupLogo compact />
            <AicRaiseLogo compact />
            <RathinamIncubatorLogo compact />
            <StartupTnLogo compact />
          </div>
        </div>

        {user ? (
          <Link
            to="/members"
            onClick={onCloseMobile}
            className="block rounded-[10px] border border-slate-200 bg-slate-50 p-3 transition hover:border-[#6366F1]/60 dark:border-[#1D2951] dark:bg-[#101833]"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3B82F6] to-[#9333EA] text-xs font-bold text-white">
                {user.initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold cc-heading">{user.name}</div>
                <div className="text-[10px] cc-muted">Community Member</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px]">
              <span className="font-bold text-amber-400">★ 2,450 Points</span>
              <span className="cc-muted">Level 5</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1B274B]">
              <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#6366F1] to-[#EC4899]" />
            </div>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="oc-btn-gradient w-full rounded-[8px] py-2 text-xs font-bold shadow"
          >
            Sign In to Earn XP
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-[235px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full w-64 overflow-y-auto">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
