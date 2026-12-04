import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bot,
  BookOpen,
  Calendar,
  ChevronRight,
  Code2,
  Cpu,
  Eye,
  FileCode2,
  Flame,
  Gift,
  GraduationCap,
  Layers,
  LayoutGrid,
  MessageSquare,
  Newspaper,
  Play,
  Radio,
  Sparkles,
  Star,
  Terminal,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { EVENTS } from '../data/community';
import { AUTHORS } from '../data/content';
import { HeroNeuralBrain, ProjectThumbnail } from '../components/AiVisuals';
import {
  AicRaiseLogo,
  RathinamCollegeLogo,
  RathinamGroupLogo,
  RathinamIncubatorLogo,
  RathinamTechCampusLogo,
  RathinamTechzoneLogo,
  StartupTnLogo,
} from '../components/PartnerLogos';

const QUICK_FEATURE_TILES = [
  {
    label: 'Learn AI',
    desc: 'Explore tutorials & courses',
    to: '/learn',
    icon: GraduationCap,
    color: 'text-sky-400 bg-sky-500/15',
  },
  {
    label: 'Build AI',
    desc: 'Work on projects & build AI solutions',
    to: '/articles',
    icon: Code2,
    color: 'text-emerald-400 bg-emerald-500/15',
  },
  {
    label: 'Community',
    desc: 'Ask, discuss & collaborate',
    to: '/forums',
    icon: Users,
    color: 'text-violet-400 bg-violet-500/15',
  },
  {
    label: 'Research Hub',
    desc: 'Papers, ebooks & research talks',
    to: '/ebooks',
    icon: BookOpen,
    color: 'text-amber-400 bg-amber-500/15',
  },
  {
    label: 'AI Tools',
    desc: 'Discover & review AI tools',
    to: '/technologies',
    icon: LayoutGrid,
    color: 'text-cyan-400 bg-cyan-500/15',
  },
  {
    label: 'AI Agents',
    desc: 'Clone, improve & share agents',
    to: '/technologies/ai-agents-mcp',
    icon: Bot,
    color: 'text-pink-400 bg-pink-500/15',
  },
  {
    label: 'Challenges',
    desc: 'Participate & win rewards',
    to: '/challenges',
    icon: Trophy,
    color: 'text-yellow-400 bg-yellow-500/15',
  },
];

const DIGEST_BULLETS = [
  'Top 10 AI News of the Week',
  'New Reasoning Model & MCP Release',
  'Best Open-Source AI GitHub Repo',
  'Best AI Agent Tool & Evals Kit',
  'Best Multimodal Research Paper',
  'Upcoming Hands-On AI Workshops',
];

const EXPLORE_MORE_ITEMS = [
  { label: 'AI Tutorials', sub: 'Learn step by step', to: '/learn', icon: GraduationCap, color: 'text-sky-400' },
  { label: 'Prompt Library', sub: 'Explore & contribute', to: '/ideas', icon: Sparkles, color: 'text-amber-400' },
  { label: 'AI Tools', sub: 'Discover & review', to: '/technologies', icon: Cpu, color: 'text-cyan-400' },
  { label: 'AI Agents', sub: 'Clone, improve, share', to: '/technologies/ai-agents-mcp', icon: Bot, color: 'text-pink-400' },
  { label: 'GitHub Showcase', sub: 'Explore awesome repos', to: '/articles', icon: FileCode2, color: 'text-indigo-400' },
  { label: 'AI Hackathon', sub: 'Build. Compete. Win', to: '/events', icon: Flame, color: 'text-emerald-400' },
  { label: 'AI Templates', sub: 'Use & build faster', to: '/ebooks', icon: Layers, color: 'text-yellow-400' },
];

export const HomePage: React.FC = () => {
  const { posts, openContribute, rsvpEventIds, toggleRsvp } = usePortal();

  const featuredProjects = posts.filter((p) => p.id.startsWith('proj-')).slice(0, 4);
  const latestNews = posts.filter((p) => p.kind === 'news').slice(0, 3);
  const topMembers = Object.values(AUTHORS).sort((a, b) => b.points - a.points);

  const highlights = [
    { label: 'Top Contributor', sub: topMembers[0]?.name || 'Priya Nair', pts: '950 pts', color: 'bg-sky-500', to: '/members' },
    { label: 'Top Project', sub: 'MedVision AI', pts: '842 pts', color: 'bg-emerald-500', to: '/article/medvision-ai-early-disease-detection-computer-vision' },
    { label: 'Top AI Agent', sub: 'Multi-Agent PR Reviewer', pts: '798 pts', color: 'bg-indigo-500', to: '/article/ai-project-multi-agent-code-reviewer-mcp-langgraph' },
    { label: 'Top Blog', sub: 'Hybrid RAG in Production', pts: '765 pts', color: 'bg-violet-500', to: '/article/ai-project-hybrid-rag-knowledge-assistant-reranker' },
    { label: 'Member Spotlight', sub: topMembers[1]?.name || 'Mahesh Verma', pts: '693 pts', color: 'bg-amber-500', to: '/mvp' },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
      {/* ROW 1: Welcome Hero + Upcoming Events + Weekly AI Challenge */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Welcome Hero Card */}
        <div className="cc-card relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 sm:p-7 dark:from-[#0F1B3D] dark:via-[#0E1630] dark:to-[#1A133A] lg:col-span-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative z-10 max-w-md">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6366F1]/40 bg-[#6366F1]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4F46E5] dark:bg-[#6366F1]/15 dark:text-[#A5B4FC]">
                <Sparkles className="h-3 w-3 text-[#0B8B79] dark:text-[#67F5DC]" /> See More. Solve Smarter.
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Welcome to{' '}
                <span className="bg-gradient-to-r from-[#2563EB] via-[#6366F1] to-[#D10B4B] bg-clip-text text-transparent dark:from-[#38BDF8] dark:via-[#818CF8] dark:to-[#F43F5E]">
                  OPEN CROW
                </span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Global AI Community for Learners, Builders, Researchers & Innovators — explore real AI projects, hands-on workshops, and live events.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to="/technologies"
                  className="oc-btn-gradient rounded-[8px] px-4 py-2 text-xs font-bold shadow-lg transition"
                >
                  Explore Platform
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:border-[#6366F1] dark:border-slate-500/50 dark:bg-white/5 dark:text-slate-100 dark:hover:border-[#818CF8] dark:hover:bg-white/10"
                >
                  <Play className="h-3.5 w-3.5 text-[#0B8B79] dark:text-[#67F5DC]" /> How It Works
                </Link>
              </div>
            </div>

            <div className="mx-auto shrink-0 sm:mx-0">
              <HeroNeuralBrain />
            </div>
          </div>
        </div>

        {/* Upcoming Events Card */}
        <div className="cc-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-3">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="cc-heading text-sm font-bold">Upcoming Events</h2>
              <Link to="/events" className="text-xs font-semibold text-[#818CF8] hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {EVENTS.slice(0, 2).map((ev, idx) => {
                const isRsvp = rsvpEventIds.includes(ev.id);
                const month = ev.date.split(' ')[0]?.toUpperCase() || 'DEC';
                const day = ev.date.split(' ')[1]?.replace(',', '') || '18';
                return (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3 rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 dark:border-[#1D2951] dark:bg-[#0B1226]"
                  >
                    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-[8px] border border-[#6366F1]/30 bg-[#141E3E] text-white">
                      <span className="text-[9px] font-bold uppercase text-[#818CF8]">{month}</span>
                      <span className="text-sm font-extrabold leading-none">{day}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/events"
                        className="line-clamp-1 text-xs font-bold cc-heading hover:text-[#818CF8]"
                      >
                        {ev.title}
                      </Link>
                      <div className="mt-0.5 text-[10px] cc-muted">{ev.speaker}</div>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-[10px] cc-muted">{ev.time.split('-')[0]}</span>
                        {idx === 0 ? (
                          <Link
                            to="/live"
                            className="rounded bg-[#6366F1] px-2 py-0.5 text-[10px] font-bold text-white"
                          >
                            Live
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleRsvp(ev.id)}
                            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                              isRsvp
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500'
                            }`}
                          >
                            {isRsvp ? 'Registered' : 'Register Now'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Weekly AI Challenge Card */}
        <div className="cc-card flex flex-col justify-between bg-gradient-to-br from-white to-indigo-50/70 p-4 sm:p-5 dark:from-[#0E162E] dark:to-[#141A3B] lg:col-span-3">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="cc-heading text-sm font-bold">Weekly AI Challenge</h2>
              <Link to="/challenges" className="text-xs font-semibold text-[#4F46E5] dark:text-[#818CF8] hover:underline">
                View all
              </Link>
            </div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold cc-heading">
                  Build an AI Travel Planner
                </h3>
                <p className="cc-muted mt-1 text-xs leading-relaxed">
                  Create an autonomous AI agent that plans trips using budget, weather & MCP tools.
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-500/15 border border-amber-400/30">
                <Trophy className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-400">
                Submissions open
              </span>
              <span className="font-mono cc-muted">2d : 12h : 45m left</span>
            </div>
            <button
              type="button"
              onClick={() => openContribute('article')}
              className="w-full rounded-[8px] bg-[#4F46E5] py-2 text-xs font-bold text-white transition hover:bg-[#4338CA]"
            >
              Submit Now
            </button>
          </div>
        </div>
      </div>

      {/* ROW 2: Live Now Banner + Community Rewards */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Live Now Banner */}
        <div className="cc-card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-indigo-50 via-white to-purple-50 p-4 sm:px-6 dark:from-[#0E162E] dark:via-[#131E42] dark:to-[#1A1538] lg:col-span-8">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#6366F1] bg-gradient-to-br from-[#3B82F6] to-[#9333EA] text-sm font-extrabold text-white">
              PN
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold cc-heading">Live Now</span>
                <span className="inline-flex items-center gap-1 rounded bg-[#D10B4B] px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                  <Radio className="h-2.5 w-2.5 animate-pulse" /> LIVE
                </span>
              </div>
              <h3 className="mt-0.5 text-sm font-extrabold cc-heading sm:text-base">
                The Future of AI Agents: Build, Scale & Deploy with MCP
              </h3>
              <p className="text-xs cc-muted">Priya Nair • Principal Agentic AI Architect</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/live"
              className="oc-btn-gradient rounded-[8px] px-4 py-2 text-xs font-bold shadow"
            >
              Join Live
            </Link>
            <div className="hidden text-right sm:block">
              <div className="text-xs font-extrabold text-[#D10B4B] dark:text-[#F43F5E]">1.4K</div>
              <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Watching Live</div>
            </div>
          </div>
        </div>

        {/* Community Rewards Card */}
        <div className="cc-card flex items-center justify-between gap-3 bg-gradient-to-br from-white to-purple-50/70 p-4 sm:p-5 dark:from-[#0E162E] dark:to-[#1C163B] lg:col-span-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h2 className="cc-heading text-sm font-bold">Community Rewards</h2>
              <Link to="/certification" className="text-xs font-semibold text-[#818CF8] hover:underline">
                View all
              </Link>
            </div>
            <p className="cc-muted mt-1.5 text-xs leading-snug">
              Complete AI workshops & certifications to earn XP and unlock badges!
            </p>
            <Link
              to="/certification"
              className="oc-btn-gradient mt-3 inline-block rounded-[8px] px-3.5 py-1.5 text-xs font-bold"
            >
              Visit Reward Center
            </Link>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] border border-purple-500/30 bg-purple-500/15">
            <Gift className="h-7 w-7 text-purple-400" />
          </div>
        </div>
      </div>

      {/* ROW 3: 7 Quick Category Action Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {QUICK_FEATURE_TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.label}
              to={tile.to}
              className="cc-card group flex items-center gap-3 p-3 transition hover:border-[#6366F1]"
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] ${tile.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold cc-heading group-hover:text-[#818CF8]">
                  {tile.label}
                </div>
                <div className="line-clamp-1 text-[10px] cc-muted">{tile.desc}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ROW 4: Featured Projects + AI Weekly Digest + Community Highlights */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Featured Projects */}
        <div className="cc-card p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="cc-heading text-base font-bold">Featured Projects</h2>
            <Link to="/articles" className="text-xs font-semibold text-[#818CF8] hover:underline">
              View all
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {featuredProjects.map((proj) => (
              <Link
                key={proj.id}
                to={`/article/${proj.slug}`}
                className="group overflow-hidden rounded-[8px] border border-slate-200 bg-slate-50 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0A1023]"
              >
                <ProjectThumbnail slug={proj.slug} category={proj.technology} />
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-xs font-extrabold cc-heading group-hover:text-[#818CF8]">
                      {proj.title.split('—')[0].trim()}
                    </h3>
                    <span className="shrink-0 rounded bg-[#3B82F6]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#60A5FA]">
                      {proj.technology}
                    </span>
                  </div>
                  <p className="cc-muted mt-1.5 line-clamp-2 text-[11px] leading-relaxed">
                    {proj.summary}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] cc-muted dark:border-[#1D2951]">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-amber-400">
                        <Star className="h-3 w-3 fill-current" /> {proj.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" /> {proj.views}
                      </span>
                    </div>
                    <span className="font-mono text-[#67F5DC]">+5 builders</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* AI Weekly Digest */}
        <div className="cc-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-3">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="cc-heading text-base font-bold">AI Weekly Digest</h2>
              <Link to="/news" className="text-xs font-semibold text-[#818CF8] hover:underline">
                View all
              </Link>
            </div>
            <ul className="space-y-2 text-xs">
              {DIGEST_BULLETS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                  <span className="cc-muted">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 rounded-[8px] border border-[#6366F1]/25 bg-gradient-to-br from-indigo-50 to-sky-50 p-4 text-center dark:from-[#131C3A] dark:to-[#0B1226]">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#6366F1]/15 text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-[#818CF8]">
              <Newspaper className="h-5 w-5" />
            </div>
            <div className="mt-2 text-xs font-bold cc-heading">OpenCrow AI Digest</div>
            <Link
              to="/news"
              className="oc-btn-gradient mt-3 block w-full rounded-[8px] py-2 text-xs font-bold"
            >
              Read Digest
            </Link>
          </div>
        </div>

        {/* Community Highlights */}
        <div className="cc-card p-4 sm:p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="cc-heading text-base font-bold">Community Highlights</h2>
            <Link to="/members" className="text-xs font-semibold text-[#818CF8] hover:underline">
              View all
            </Link>
          </div>

          <div className="space-y-2.5">
            {highlights.map((h) => (
              <Link
                key={h.label}
                to={h.to}
                className="flex items-center justify-between gap-2 rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0A1023]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${h.color} text-white`}>
                    <Award className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold cc-heading">{h.label}</div>
                    <div className="truncate text-[11px] cc-muted">{h.sub}</div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-bold text-amber-400">
                  ★ {h.pts}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ROW 5: Latest AI News + Our Mission & Friday AI Session */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Latest AI News */}
        <div className="cc-card p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="cc-heading text-base font-bold">Latest AI News</h2>
            <Link to="/news" className="text-xs font-semibold text-[#818CF8] hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-2.5">
            {latestNews.map((n) => (
              <Link
                key={n.id}
                to={`/article/${n.slug}`}
                className="flex items-start gap-3 rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0A1023]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#6366F1]/15 text-[#818CF8]">
                  <Zap className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-xs font-bold cc-heading">{n.title}</h3>
                  <div className="mt-1 flex items-center justify-between text-[10px] cc-muted">
                    <span>{n.publishedAt}</span>
                    <span className="font-semibold text-[#67F5DC]">{n.technology}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Our Mission Card with Rathinam & AIC RAISE Logos (Matches Image 1) */}
        <div className="cc-card flex flex-col justify-between p-4 sm:p-5 lg:col-span-4">
          <div>
            <h2 className="cc-heading text-base font-bold">Our Mission</h2>
            <p className="cc-muted mt-1.5 text-xs leading-relaxed">
              To build a vibrant OpenCrow AI ecosystem with Rathinam & AIC RAISE that drives hands-on learning, AI workshops, and real-world startup impact.
            </p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 dark:border-[#1D2951] dark:bg-[#0A1023]">
              <RathinamGroupLogo compact />
            </div>
            <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 dark:border-[#1D2951] dark:bg-[#0A1023]">
              <AicRaiseLogo compact />
            </div>
            <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 dark:border-[#1D2951] dark:bg-[#0A1023]">
              <RathinamIncubatorLogo compact />
            </div>
            <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 dark:border-[#1D2951] dark:bg-[#0A1023]">
              <RathinamTechzoneLogo compact />
            </div>
          </div>
        </div>

        {/* Friday AI Session Spotlight */}
        <div className="cc-card flex flex-col justify-between bg-gradient-to-br from-white to-indigo-50/70 p-4 sm:p-5 dark:from-[#0E162E] dark:to-[#1A133B] lg:col-span-3">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="cc-heading text-sm font-bold">Friday AI Session</h2>
              <Link to="/live" className="text-xs font-semibold text-[#4F46E5] dark:text-[#818CF8] hover:underline">
                View all
              </Link>
            </div>
            <div className="rounded-[8px] border border-[#6366F1]/25 bg-slate-50 p-3 dark:bg-[#0A1023]/80">
              <span className="text-[10px] font-bold text-[#0B8B79] dark:text-[#67F5DC]">This Friday, 5:00 PM</span>
              <h3 className="mt-1 text-sm font-extrabold cc-heading">
                The Future of AI Agents: Build, Scale & Deploy
              </h3>
              <p className="mt-1 text-[11px] cc-muted">Mahesh Verma • AI Systems Lead</p>
            </div>
          </div>
          <Link
            to="/live"
            className="oc-btn-gradient mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] py-2 text-xs font-bold"
          >
            <Calendar className="h-3.5 w-3.5" /> Join Live Session
          </Link>
        </div>
      </div>

      {/* ROW 6: Explore More Horizontal Strip */}
      <div className="cc-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="cc-heading text-sm font-bold">Explore More</h2>
          <Link to="/sitemap" className="inline-flex items-center gap-1 text-xs font-semibold text-[#818CF8] hover:underline">
            All Hubs <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {EXPLORE_MORE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-2.5 rounded-[8px] border border-slate-200/70 bg-slate-50 p-2.5 transition hover:border-[#6366F1] dark:border-[#1D2951] dark:bg-[#0A1023]"
              >
                <Icon className={`h-4 w-4 shrink-0 ${item.color}`} />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold cc-heading">{item.label}</div>
                  <div className="truncate text-[10px] cc-muted">{item.sub}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick AI Forums & Blogs Strip */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="cc-card p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="cc-heading flex items-center gap-1.5 text-sm font-bold">
              <MessageSquare className="h-4 w-4 text-[#67F5DC]" /> Active AI Q&A Threads
            </h3>
            <Link to="/forums" className="text-xs font-semibold text-[#818CF8] hover:underline">
              Open Forums →
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            <Link to="/forums/f-101" className="block rounded-[8px] bg-slate-50 p-2.5 hover:text-[#818CF8] dark:bg-[#0A1023]">
              How to prevent infinite MCP tool-calling loops in multi-agent LangGraph projects?
            </Link>
            <Link to="/forums/f-102" className="block rounded-[8px] bg-slate-50 p-2.5 hover:text-[#818CF8] dark:bg-[#0A1023]">
              Best chunking + reranker setup for a 200K-PDF technical RAG project?
            </Link>
          </div>
        </div>

        <div className="cc-card p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="cc-heading flex items-center gap-1.5 text-sm font-bold">
              <Terminal className="h-4 w-4 text-[#38BDF8]" /> Latest AI Blogs & Labs
            </h3>
            <Link to="/blogs" className="text-xs font-semibold text-[#818CF8] hover:underline">
              Read Blogs →
            </Link>
          </div>
          <div className="space-y-2 text-xs">
            <Link to="/article/lessons-from-shipping-50-ai-projects-in-2026" className="block rounded-[8px] bg-slate-50 p-2.5 hover:text-[#818CF8] dark:bg-[#0A1023]">
              5 Brutal Truths We Learned Shipping 50+ Production AI Projects & Workshops in 2026
            </Link>
            <Link to="/article/running-private-edge-ai-projects-on-webgpu-and-ollama" className="block rounded-[8px] bg-slate-50 p-2.5 hover:text-[#818CF8] dark:bg-[#0A1023]">
              Zero-Cloud AI Projects: Running Vision & Reasoning Models Locally with WebGPU & Ollama
            </Link>
          </div>
        </div>
      </div>

      {/* ROW 7: Our Initiatives & Partners — All Rathinam Logos + AIC RAISE (Matches Image 2) */}
      <div className="cc-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="cc-heading text-sm font-bold">Our Initiatives & Ecosystem Partners</h2>
            <p className="cc-muted text-[11px]">
              Rathinam Group of Institutions, AIC RAISE (Atal Incubation Centre) & Innovation Ecosystem
            </p>
          </div>
          <Link to="/about" className="text-xs font-semibold text-[#818CF8] hover:underline">
            About Ecosystem →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <RathinamGroupLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <AicRaiseLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <RathinamIncubatorLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <RathinamTechzoneLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <RathinamTechCampusLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <RathinamCollegeLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200/70 bg-slate-50 p-3 dark:border-[#1D2951] dark:bg-[#0A1023]">
            <StartupTnLogo />
          </div>
        </div>
      </div>
    </div>
  );
};
