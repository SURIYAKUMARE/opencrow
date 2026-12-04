import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  Bookmark,
  ChevronDown,
  FileText,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Plus,
  Radio,
  Search,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { MORE_MENU_ITEMS } from '../data/navigation';
import { usePortal } from '../context/PortalContext';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileSidebar }) => {
  const {
    theme,
    setThemeMode,
    user,
    signOut,
    setAuthModalOpen,
    openContribute,
    posts,
    threads,
    bookmarkedIds,
  } = usePortal();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [openMenu, setOpenMenu] = useState<'sessions' | 'notif' | 'user' | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { posts: [], threads: [] };
    return {
      posts: posts
        .filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.technology.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, 4),
      threads: threads.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 2),
    };
  }, [searchQuery, posts, threads]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-[#1B274B] dark:bg-[#080E20]/95"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Mobile Menu + Compact Logo + Search */}
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="rounded-[8px] border border-slate-200 p-2 lg:hidden dark:border-[#1D2951]"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link to="/" className="shrink-0 lg:hidden">
            <img
              src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'}
              alt="OpenCrow"
              className="h-8 w-auto object-contain"
            />
          </Link>

          {/* Search Bar matching screenshots */}
          <div className="relative hidden max-w-md flex-1 sm:block">
            <form onSubmit={handleSearchSubmit}>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AI tools, tutorials, projects, workshops..."
                className="w-full rounded-[8px] border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] dark:border-[#1D2951] dark:bg-[#0E162E] dark:text-slate-100"
              />
            </form>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="cc-card absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto p-2 shadow-2xl">
                {quickResults.posts.length === 0 && quickResults.threads.length === 0 ? (
                  <div className="p-3 text-xs cc-muted">
                    No instant matches. Press Enter to search "{searchQuery}".
                  </div>
                ) : (
                  <>
                    {quickResults.posts.map((p) => (
                      <Link
                        key={p.id}
                        to={`/article/${p.slug}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-start gap-2.5 rounded-[8px] px-2.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-[#141E3E]"
                      >
                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                        <div className="min-w-0">
                          <div className="truncate font-semibold cc-heading">{p.title}</div>
                          <div className="cc-muted">
                            {p.kind.toUpperCase()} • {p.technology}
                          </div>
                        </div>
                      </Link>
                    ))}
                    {quickResults.threads.map((t) => (
                      <Link
                        key={t.id}
                        to={`/forums/${t.id}`}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-start gap-2.5 rounded-[8px] px-2.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-[#141E3E]"
                      >
                        <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#67F5DC]" />
                        <div className="min-w-0">
                          <div className="truncate font-semibold cc-heading">{t.title}</div>
                          <div className="cc-muted">FORUM • {t.status}</div>
                        </div>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="mt-1 w-full rounded-[8px] bg-[#6366F1]/15 py-1.5 text-center text-xs font-semibold text-[#818CF8] hover:bg-[#6366F1]/25"
                    >
                      View all search results →
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls matching Screenshot 2 */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            to="/live"
            className="hidden items-center gap-1.5 rounded-[8px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0E162E] dark:text-slate-200 md:inline-flex"
          >
            <Radio className="h-3.5 w-3.5 text-[#F43F5E]" /> Live Demo
          </Link>

          {/* Live Sessions / All Hubs Dropdown */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'sessions' ? null : 'sessions')}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0E162E] dark:text-slate-200"
            >
              <Users className="h-3.5 w-3.5 text-[#818CF8]" />
              Live Sessions
              <ChevronDown className="h-3.5 w-3.5 cc-muted" />
            </button>

            {openMenu === 'sessions' && (
              <div className="cc-card absolute right-0 top-full z-50 mt-2 w-[520px] p-4 shadow-2xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-[#1D2951]">
                  <span className="text-xs font-bold uppercase tracking-wider cc-heading">
                    OpenCrow AI Workshops, Events & Hubs
                  </span>
                  <Link
                    to="/sitemap"
                    onClick={() => setOpenMenu(null)}
                    className="text-xs font-semibold text-[#818CF8] hover:underline"
                  >
                    Full Sitemap →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {MORE_MENU_ITEMS.map((m) => (
                    <Link
                      key={m.to}
                      to={m.to}
                      onClick={() => setOpenMenu(null)}
                      className="rounded-[8px] p-2 transition hover:bg-slate-100 dark:hover:bg-[#141E3E]"
                    >
                      <div className="text-xs font-bold cc-heading">{m.label}</div>
                      {m.description && (
                        <div className="text-[11px] cc-muted">{m.description}</div>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'notif' ? null : 'notif')}
              aria-label="Notifications"
              className="relative rounded-[8px] border border-slate-200 p-2 text-slate-600 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0E162E] dark:text-slate-300"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D10B4B] text-[9px] font-bold text-white">
                3
              </span>
            </button>
            {openMenu === 'notif' && (
              <div className="cc-card absolute right-0 top-full z-50 mt-2 w-72 p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between text-xs font-bold cc-heading">
                  <span>AI Community Updates</span>
                  <span className="text-[#67F5DC]">3 New</span>
                </div>
                <div className="space-y-2 text-xs">
                  <Link
                    to="/live"
                    onClick={() => setOpenMenu(null)}
                    className="block rounded-[8px] bg-slate-100 p-2 hover:bg-[#6366F1]/15 dark:bg-[#141E3E]"
                  >
                    <span className="font-semibold text-[#F43F5E]">LIVE NOW:</span> OpenCrow TV — AI Agents & MCP Live Lab
                  </Link>
                  <Link
                    to="/challenges"
                    onClick={() => setOpenMenu(null)}
                    className="block rounded-[8px] bg-slate-100 p-2 hover:bg-[#6366F1]/15 dark:bg-[#141E3E]"
                  >
                    Weekly AI Challenge: Build an AI Travel Planner Agent
                  </Link>
                  <Link
                    to="/forums/f-101"
                    onClick={() => setOpenMenu(null)}
                    className="block rounded-[8px] bg-slate-100 p-2 hover:bg-[#6366F1]/15 dark:bg-[#141E3E]"
                  >
                    Priya Nair answered your LangGraph MCP thread
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Explicit Light / Dark Theme Switcher */}
          <div
            role="group"
            aria-label="Theme mode"
            className="inline-flex items-center rounded-[8px] border border-slate-200 bg-slate-100 p-0.5 dark:border-[#1D2951] dark:bg-[#0E162E]"
          >
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              title="Enable Light Theme"
              className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-bold transition ${
                theme === 'light'
                  ? 'bg-white text-amber-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Light</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              title="Enable Dark Theme"
              className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-bold transition ${
                theme === 'dark'
                  ? 'bg-[#6366F1] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dark</span>
            </button>
          </div>

          {/* + Contribute Gradient CTA */}
          <button
            type="button"
            onClick={() => openContribute('article')}
            className="oc-btn-gradient inline-flex items-center gap-1 rounded-[8px] px-3.5 py-2 text-xs font-bold shadow-md transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Contribute</span>
          </button>

          {/* User Profile */}
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
                className="flex items-center gap-2 rounded-[8px] border border-slate-200 px-2 py-1 text-xs font-semibold transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0E162E]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#3B82F6] to-[#9333EA] text-[10px] font-bold text-white">
                  {user.initials}
                </span>
                <div className="hidden text-left xl:block">
                  <div className="text-[11px] font-bold leading-tight cc-heading">{user.name}</div>
                  <div className="text-[9px] leading-tight cc-muted">Member</div>
                </div>
                <ChevronDown className="h-3 w-3 cc-muted" />
              </button>
              {openMenu === 'user' && (
                <div className="cc-card absolute right-0 top-full z-50 mt-2 w-56 p-2 shadow-2xl">
                  <div className="border-b border-slate-200 px-2.5 py-2 dark:border-[#1D2951]">
                    <div className="text-xs font-bold cc-heading">{user.name}</div>
                    <div className="text-[11px] cc-muted">{user.handle} • {user.role}</div>
                  </div>
                  <div className="mt-1 space-y-0.5 text-xs">
                    <Link
                      to="/members"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-[#141E3E]"
                    >
                      <Award className="h-3.5 w-3.5 text-amber-400" /> Leaderboard & Rank
                    </Link>
                    <Link
                      to="/articles"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between rounded-[8px] px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-[#141E3E]"
                    >
                      <span className="flex items-center gap-2">
                        <Bookmark className="h-3.5 w-3.5 text-[#3B82F6]" /> Saved Bookmarks
                      </span>
                      <span className="rounded bg-[#6366F1]/20 px-1.5 text-[10px] font-bold text-[#818CF8]">
                        {bookmarkedIds.length}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        signOut();
                      }}
                      className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-rose-400 hover:bg-rose-500/10"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-[8px] border border-[#6366F1] px-3 py-1.5 text-xs font-semibold text-[#818CF8] hover:bg-[#6366F1] hover:text-white"
            >
              <User className="h-3.5 w-3.5" /> Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
