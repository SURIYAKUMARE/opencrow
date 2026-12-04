import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Clock,
  Eye,
  Heart,
  MessageSquare,
  Play,
  Share2,
} from 'lucide-react';
import { AUTHORS } from '../data/content';
import { usePortal } from '../context/PortalContext';
import { CodeSnippet } from '../components/CodeSnippet';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    posts,
    likedIds,
    toggleLike,
    bookmarkedIds,
    toggleBookmark,
    addComment,
    showToast,
  } = usePortal();

  const [commentText, setCommentText] = useState('');

  const post = posts.find((p) => p.slug === slug) || posts[0];
  const author = AUTHORS[post.authorId] || AUTHORS['mahesh-chand'];
  const isLiked = likedIds.includes(post.id);
  const isBookmarked = bookmarkedIds.includes(post.id);
  const related = posts.filter((p) => p.id !== post.id).slice(0, 3);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText('');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0086DC] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to OpenCrow Feed
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Reader Column */}
        <article className="cc-card p-6 sm:p-8 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
            <Link
              to={`/technologies/${post.techSlug}`}
              className="rounded-[6px] bg-[#0086DC]/15 px-2.5 py-1 font-bold text-[#0086DC] dark:text-[#67F5DC]"
            >
              {post.technology}
            </Link>
            <span className="rounded border border-slate-200 px-2 py-0.5 uppercase text-[10px] font-bold dark:border-[#1E3159]">
              {post.kind}
            </span>
            {post.difficulty && <span className="cc-muted">• {post.difficulty}</span>}
          </div>

          <h1 className="cc-heading text-2xl font-extrabold leading-tight sm:text-3xl">
            {post.title}
          </h1>
          <p className="cc-muted mt-3 text-base leading-relaxed">{post.summary}</p>

          {/* Author & Metrics Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4 dark:border-[#1E3159]">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: author.avatarColor }}
              >
                {author.avatarInitials}
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm font-bold cc-heading">
                  {author.name}
                  {author.isMvp && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-500">
                      <Award className="h-3 w-3" /> MVP
                    </span>
                  )}
                </div>
                <div className="text-xs cc-muted">
                  {author.title} • {post.publishedAt}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs cc-muted">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {post.readTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {post.views.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Video Player Preview if Video */}
          {post.kind === 'video' && (
            <div className="my-6 overflow-hidden rounded-[6px] border border-[#1E3159] bg-gradient-to-br from-[#060C1A] via-[#111E3B] to-[#D10B4B]/30 p-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D10B4B] text-white shadow-xl">
                <Play className="h-7 w-7 fill-current pl-1" />
              </div>
              <div className="mt-4 text-sm font-bold text-white">
                OpenCrow TV Stream • {post.videoDuration || '35:00'}
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Full HD technical broadcast & synchronized code walkthrough
              </p>
            </div>
          )}

          {/* Sections */}
          <div className="mt-6 space-y-7">
            {post.sections.map((sec, idx) => (
              <section key={idx}>
                <h2 className="cc-heading mb-3 text-xl font-bold">{sec.heading}</h2>
                <div className="space-y-3 text-[15px] leading-relaxed">
                  {sec.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>
                {sec.bullets && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
                {sec.codeBlock && (
                  <CodeSnippet
                    code={sec.codeBlock.code}
                    language={sec.codeBlock.language}
                    filename={sec.codeBlock.filename}
                  />
                )}
              </section>
            ))}
          </div>

          {/* Action Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-[#1E3159]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLike(post.id)}
                className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3.5 py-2 text-xs font-bold transition ${
                  isLiked
                    ? 'border-[#D10B4B] bg-[#D10B4B]/15 text-[#F43F5E]'
                    : 'border-slate-200 dark:border-[#1E3159]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                Like ({post.likes + (isLiked ? 1 : 0)})
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark(post.id)}
                className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3.5 py-2 text-xs font-bold transition ${
                  isBookmarked
                    ? 'border-[#0086DC] bg-[#0086DC]/15 text-[#0086DC] dark:text-[#67F5DC]'
                    : 'border-slate-200 dark:border-[#1E3159]'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Saved' : 'Save'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                showToast('Article link copied to clipboard!');
              }}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-slate-200 px-3.5 py-2 text-xs font-semibold hover:border-[#0086DC] dark:border-[#1E3159]"
            >
              <Share2 className="h-4 w-4" /> Share Link
            </button>
          </div>

          {/* Comments Section */}
          <div id="comments" className="mt-8 border-t border-slate-200 pt-6 dark:border-[#1E3159]">
            <h3 className="cc-heading mb-4 flex items-center gap-2 text-lg font-bold">
              <MessageSquare className="h-5 w-5 text-[#0086DC]" />
              Discussion ({post.comments.length})
            </h3>
            <form onSubmit={handleCommentSubmit} className="mb-6 space-y-3">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a technical comment, benchmark, or follow-up question..."
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <button
                type="submit"
                className="rounded-[6px] bg-[#0086DC] px-4 py-2 text-xs font-bold text-white hover:bg-[#0073BF]"
              >
                Post Comment
              </button>
            </form>

            <div className="space-y-3">
              {post.comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-[6px] border border-slate-200/80 bg-slate-50 p-4 dark:border-[#1E3159] dark:bg-[#091227]"
                >
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold cc-heading">{c.authorName}</span>
                    <span className="cc-muted">{c.createdAt}</span>
                  </div>
                  <p className="text-sm">{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Right Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="cc-card p-5">
            <h3 className="cc-heading mb-3 text-xs font-bold uppercase tracking-wider">
              About the Author
            </h3>
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full text-base font-bold text-white"
                style={{ backgroundColor: author.avatarColor }}
              >
                {author.avatarInitials}
              </div>
              <div>
                <div className="font-bold cc-heading">{author.name}</div>
                <div className="text-xs cc-muted">{author.location}</div>
              </div>
            </div>
            <p className="cc-muted mt-3 text-xs leading-relaxed">{author.bio}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-[6px] bg-slate-50 p-3 text-center text-xs dark:bg-[#091227]">
              <div>
                <div className="font-bold cc-heading">{author.articlesCount}</div>
                <div className="text-[10px] cc-muted">Articles</div>
              </div>
              <div>
                <div className="font-bold cc-heading">{author.answersCount}</div>
                <div className="text-[10px] cc-muted">Answers</div>
              </div>
              <div>
                <div className="font-bold text-[#67F5DC]">{(author.points / 1000).toFixed(1)}K</div>
                <div className="text-[10px] cc-muted">Points</div>
              </div>
            </div>
          </div>

          <div className="cc-card p-5">
            <h3 className="cc-heading mb-3 text-xs font-bold uppercase tracking-wider">
              Table of Contents
            </h3>
            <ul className="space-y-2 text-xs">
              {post.sections.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2 cc-muted">
                  <span className="font-mono text-[#67F5DC]">0{idx + 1}.</span>
                  <span>{s.heading}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="cc-card p-5">
            <h3 className="cc-heading mb-3 text-xs font-bold uppercase tracking-wider">
              Related Reading
            </h3>
            <div className="space-y-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/article/${r.slug}`}
                  className="block rounded-[6px] border border-slate-200/70 p-3 transition hover:border-[#0086DC] dark:border-[#1E3159]"
                >
                  <div className="text-[10px] font-bold uppercase text-[#67F5DC]">
                    {r.technology}
                  </div>
                  <div className="mt-1 text-xs font-bold cc-heading">{r.title}</div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
