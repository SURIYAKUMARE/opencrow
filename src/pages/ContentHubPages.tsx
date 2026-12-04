import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  Code2,
  Filter,
  HelpCircle,
  Play,
  Radio,
  Search,
  Send,
  Tv,
  Users,
} from 'lucide-react';
import { TECHNOLOGIES } from '../data/content';
import { EBOOKS, INTERVIEW_QUESTIONS, JOBS } from '../data/community';
import { ContentKind } from '../types/portal';
import { usePortal } from '../context/PortalContext';
import { PostCard } from '../components/PostCard';

interface ContentFeedPageProps {
  kind: ContentKind;
  title: string;
  subtitle: string;
}

export const ContentFeedPage: React.FC<ContentFeedPageProps> = ({ kind, title, subtitle }) => {
  const { posts, openContribute } = usePortal();
  const [selectedTech, setSelectedTech] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'views' | 'likes'>('latest');

  const items = useMemo(() => {
    let list = posts.filter((p) => p.kind === kind);
    if (selectedTech !== 'all') {
      list = list.filter((p) => p.techSlug === selectedTech);
    }
    if (sortBy === 'views') {
      list = [...list].sort((a, b) => b.views - a.views);
    } else if (sortBy === 'likes') {
      list = [...list].sort((a, b) => b.likes - a.likes);
    }
    return list;
  }, [posts, kind, selectedTech, sortBy]);

  return (
    <div className="mx-auto max-w-[1250px] px-4 py-8">
      <div className="cc-card mb-6 flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#67F5DC]">
            OpenCrow {kind.toUpperCase()} Hub
          </span>
          <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">{title}</h1>
          <p className="cc-muted mt-1 text-sm">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => openContribute(kind)}
          className="rounded-[6px] bg-[#0086DC] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0073BF]"
        >
          + Publish {kind === 'news' ? 'News' : kind.charAt(0).toUpperCase() + kind.slice(1)}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 cc-muted" />
          <select
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="rounded-[6px] border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#0F1A34]"
          >
            <option value="all">All Technologies</option>
            {TECHNOLOGIES.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['latest', 'views', 'likes'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSortBy(s)}
              className={`rounded-[6px] px-3 py-1.5 font-semibold capitalize ${
                sortBy === s
                  ? 'bg-[#0086DC] text-white'
                  : 'cc-card cc-muted hover:text-[#0086DC]'
              }`}
            >
              {s === 'latest' ? 'Latest' : s === 'views' ? 'Most Viewed' : 'Top Liked'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="cc-card p-10 text-center text-sm cc-muted">
            No {kind} items found for this technology filter.
          </div>
        ) : (
          items.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};

export const LiveTvPage: React.FC = () => {
  const { posts, user } = usePortal();
  const videos = posts.filter((p) => p.kind === 'video');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, author: 'Priya Nair (AI Host)', text: 'Welcome to our live AI workshop! Drop your MCP, RAG, and LangGraph questions here.' },
    { id: 2, author: 'Lucas Meyer', text: 'Excited to see the multi-agent tool-calling demo!' },
    { id: 3, author: 'Amara Okafor', text: 'Will the AI project starter repo be shared right after the workshop?' },
  ]);

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { id: Date.now(), author: user?.name || 'Guest Dev', text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  return (
    <div className="mx-auto max-w-[1350px] px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded bg-[#D10B4B] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
            <Radio className="h-3.5 w-3.5 animate-pulse" /> OpenCrow TV Live
          </span>
          <h1 className="cc-heading mt-2 text-2xl font-extrabold sm:text-3xl">
            Live AI Workshops, Project Demos & Keynotes
          </h1>
        </div>
        <Link
          to="/videos"
          className="rounded-[6px] border border-[#0086DC] px-4 py-2 text-xs font-bold text-[#0086DC] hover:bg-[#0086DC] hover:text-white"
        >
          Browse Recorded Library
        </Link>
      </div>

      {/* Live Player + Interactive Chat */}
      <div className="mb-8 grid gap-5 lg:grid-cols-12">
        <div className="cc-card overflow-hidden lg:col-span-8">
          <div className="relative flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-[#060C1A] via-[#0F1A34] to-[#D10B4B]/30 p-8 text-center">
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded bg-[#D10B4B] px-2.5 py-1 text-[11px] font-bold text-white">
              <Radio className="h-3 w-3 animate-pulse" /> LIVE • 1,428 Viewers
            </span>
            <div className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-[#D10B4B] text-white shadow-2xl transition hover:scale-105">
              <Play className="h-9 w-9 fill-current pl-1" />
            </div>
            <h2 className="mt-5 max-w-xl text-xl font-extrabold text-white">
              AI Workshop Live: Build & Deploy a Multi-Agent Research Copilot with MCP
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              Streaming on OpenCrow TV • Featuring Priya Nair & Mahesh Verma
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div className="flex items-center gap-3">
              <Tv className="h-4 w-4 text-[#67F5DC]" />
              <span className="font-semibold cc-heading">Next AI Workshop:</span>
              <span className="cc-muted">Production Hybrid RAG + Automated AI Evals — Dec 14, 2:00 PM EST</span>
            </div>
            <Link to="/events" className="font-bold text-[#0086DC] hover:underline">
              Full Schedule →
            </Link>
          </div>
        </div>

        {/* Live Chat */}
        <div className="cc-card flex h-[420px] flex-col p-4 lg:col-span-4 lg:h-auto">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-[#1E3159]">
            <span className="text-xs font-bold uppercase tracking-wider cc-heading">
              Live Stream Chat
            </span>
            <span className="flex items-center gap-1 text-[11px] text-[#67F5DC]">
              <Users className="h-3.5 w-3.5" /> 1.4K
            </span>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs">
            {chatMessages.map((m) => (
              <div key={m.id} className="rounded-[6px] bg-slate-50 p-2.5 dark:bg-[#091227]">
                <span className="font-bold text-[#67F5DC]">{m.author}: </span>
                <span>{m.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={sendChat} className="mt-3 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask the speaker..."
              className="flex-1 rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
            />
            <button
              type="submit"
              className="rounded-[6px] bg-[#0086DC] px-3 py-2 text-white hover:bg-[#0073BF]"
              aria-label="Send chat"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Recorded Shows */}
      <h2 className="cc-heading mb-4 text-xl font-bold">On-Demand Shows & Workshops</h2>
      <div className="space-y-4">
        {videos.map((v) => (
          <PostCard key={v.id} post={v} />
        ))}
      </div>
    </div>
  );
};

export const TechnologiesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { posts, threads } = usePortal();
  const [category, setCategory] = useState<string>('All');

  const selectedTech = slug ? TECHNOLOGIES.find((t) => t.slug === slug) : undefined;

  if (selectedTech) {
    const techPosts = posts.filter((p) => p.techSlug === selectedTech.slug);
    const techThreads = threads.filter((t) => t.techSlug === selectedTech.slug);
    return (
      <div className="mx-auto max-w-[1250px] px-4 py-8">
        <div className="cc-card mb-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link to="/technologies" className="text-xs font-semibold text-[#0086DC] hover:underline">
                ← All Technologies
              </Link>
              <div className="mt-2 flex items-center gap-3">
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: selectedTech.badgeColor }}
                />
                <h1 className="cc-heading text-2xl font-extrabold sm:text-3xl">
                  {selectedTech.name} Hub
                </h1>
              </div>
              <p className="cc-muted mt-2 max-w-2xl text-sm">{selectedTech.description}</p>
            </div>
            <div className="rounded-[6px] bg-slate-50 px-4 py-3 text-right dark:bg-[#091227]">
              <div className="text-lg font-extrabold text-[#67F5DC]">
                {selectedTech.articleCount.toLocaleString()}
              </div>
              <div className="text-[11px] cc-muted">
                Tutorials • {selectedTech.followers} followers
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedTech.featuredTopics.map((topic) => (
              <span
                key={topic}
                className="rounded-[6px] border border-slate-200 px-2.5 py-1 text-xs font-medium dark:border-[#1E3159]"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <h2 className="cc-heading text-lg font-bold">
              Latest {selectedTech.name} Guides & News
            </h2>
            {techPosts.length > 0 ? (
              techPosts.map((p) => <PostCard key={p.id} post={p} />)
            ) : (
              <div className="cc-card p-6 text-sm cc-muted">
                Exploring {selectedTech.name} tutorials? Check out our full feed or contribute the newest guide!
              </div>
            )}
          </div>
          <div className="space-y-4 lg:col-span-4">
            <div className="cc-card p-4">
              <h3 className="cc-heading mb-3 text-xs font-bold uppercase tracking-wider">
                {selectedTech.name} Forum Q&A
              </h3>
              {techThreads.length > 0 ? (
                techThreads.map((t) => (
                  <Link
                    key={t.id}
                    to={`/forums/${t.id}`}
                    className="mb-2 block rounded-[6px] border border-slate-200 p-2.5 text-xs hover:border-[#0086DC] dark:border-[#1E3159]"
                  >
                    <div className="font-bold cc-heading">{t.title}</div>
                    <div className="mt-1 cc-muted">
                      {t.status} • {t.replies.length} answers
                    </div>
                  </Link>
                ))
              ) : (
                <Link to="/forums" className="text-xs font-semibold text-[#0086DC] hover:underline">
                  Browse all forum threads →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categories = ['All', ...Array.from(new Set(TECHNOLOGIES.map((t) => t.category)))];
  const visible =
    category === 'All' ? TECHNOLOGIES : TECHNOLOGIES.filter((t) => t.category === category);

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8">
      <div className="mb-6">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#67F5DC]">
          AI Technology Directory
        </span>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
          Explore AI Agents, RAG, LLMs, MLOps & Multimodal Hubs
        </h1>
        <p className="cc-muted mt-1 text-sm">
          Jump into dedicated AI hubs covering MCP servers, LangGraph, PyTorch fine-tuning, Vector Search, Voice AI, and AI Security.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-[6px] px-3 py-1.5 text-xs font-bold transition ${
              category === cat
                ? 'bg-[#0086DC] text-white'
                : 'cc-card cc-muted hover:text-[#0086DC]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((t) => (
          <Link
            key={t.slug}
            to={`/technologies/${t.slug}`}
            className="cc-card group p-5 transition hover:border-[#0086DC]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: t.badgeColor }} />
                <h2 className="cc-heading text-base font-bold group-hover:text-[#0086DC]">
                  {t.name}
                </h2>
              </div>
              <Code2 className="h-4 w-4 cc-muted" />
            </div>
            <p className="cc-muted mt-2 text-xs leading-relaxed">{t.description}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-[11px] dark:border-[#1E3159]">
              <span className="font-semibold text-[#67F5DC]">
                {t.articleCount.toLocaleString()} resources
              </span>
              <span className="cc-muted">{t.followers} followers</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialQ = params.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const { posts, threads } = usePortal();

  const q = (params.get('q') || '').trim().toLowerCase();

  const matchedPosts = posts.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.technology.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  );
  const matchedThreads = threads.filter(
    (t) =>
      !q || t.title.toLowerCase().includes(q) || t.body.toLowerCase().includes(q)
  );
  const matchedEbooks = EBOOKS.filter(
    (b) => !q || b.title.toLowerCase().includes(q) || b.technology.toLowerCase().includes(q)
  );
  const matchedJobs = JOBS.filter(
    (j) =>
      !q ||
      j.title.toLowerCase().includes(q) ||
      j.stack.some((s) => s.toLowerCase().includes(q))
  );
  const matchedIq = INTERVIEW_QUESTIONS.filter(
    (iq) =>
      !q ||
      iq.question.toLowerCase().includes(q) ||
      iq.technology.toLowerCase().includes(q)
  );

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="cc-card mb-6 p-6">
        <h1 className="cc-heading text-2xl font-extrabold">Global OpenCrow Search</h1>
        <form onSubmit={onSearch} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AI projects, workshops, RAG, MCP, vLLM, AI jobs..."
              className="w-full rounded-[6px] border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
            />
          </div>
          <button
            type="submit"
            className="rounded-[6px] bg-[#0086DC] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0073BF]"
          >
            Search
          </button>
        </form>
        {q && (
          <p className="cc-muted mt-3 text-xs">
            Results for <strong className="text-[#67F5DC]">"{q}"</strong>: {matchedPosts.length} posts,{' '}
            {matchedThreads.length} forum threads, {matchedEbooks.length} ebooks, {matchedJobs.length}{' '}
            jobs, {matchedIq.length} interview questions.
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h2 className="cc-heading text-lg font-bold">Articles, Blogs, News & Videos</h2>
          {matchedPosts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
        <div className="space-y-4 lg:col-span-4">
          <div className="cc-card p-4">
            <h3 className="cc-heading mb-2 flex items-center gap-1.5 text-xs font-bold uppercase">
              <HelpCircle className="h-3.5 w-3.5 text-[#67F5DC]" /> Forums ({matchedThreads.length})
            </h3>
            {matchedThreads.slice(0, 4).map((t) => (
              <Link
                key={t.id}
                to={`/forums/${t.id}`}
                className="mb-2 block text-xs font-semibold hover:text-[#0086DC]"
              >
                • {t.title}
              </Link>
            ))}
          </div>
          <div className="cc-card p-4">
            <h3 className="cc-heading mb-2 flex items-center gap-1.5 text-xs font-bold uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[#0086DC]" /> Ebooks ({matchedEbooks.length})
            </h3>
            {matchedEbooks.map((b) => (
              <Link key={b.id} to="/ebooks" className="mb-2 block text-xs font-semibold hover:text-[#0086DC]">
                • {b.title}
              </Link>
            ))}
          </div>
          <div className="cc-card p-4">
            <h3 className="cc-heading mb-2 flex items-center gap-1.5 text-xs font-bold uppercase">
              <Briefcase className="h-3.5 w-3.5 text-amber-400" /> Jobs ({matchedJobs.length})
            </h3>
            {matchedJobs.map((j) => (
              <Link key={j.id} to="/jobs" className="mb-2 block text-xs font-semibold hover:text-[#0086DC]">
                • {j.title} ({j.company})
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
