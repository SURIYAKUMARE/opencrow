import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  Eye,
  Heart,
  MessageSquare,
  Play,
  Award,
  Sparkles,
} from 'lucide-react';
import { AUTHORS } from '../data/content';
import { PostItem } from '../types/portal';
import { usePortal } from '../context/PortalContext';

interface PostCardProps {
  post: PostItem;
  compact?: boolean;
}

const KIND_BADGE: Record<PostItem['kind'], { label: string; cls: string }> = {
  article: { label: 'ARTICLE', cls: 'bg-[#0086DC]/15 text-[#38BDF8] border-[#0086DC]/30' },
  blog: { label: 'BLOG', cls: 'bg-[#67F5DC]/15 text-[#0B8B79] dark:text-[#67F5DC] border-[#67F5DC]/30' },
  news: { label: 'NEWS', cls: 'bg-[#D10B4B]/15 text-[#F43F5E] border-[#D10B4B]/30' },
  video: { label: 'OPENCROW TV', cls: 'bg-purple-500/15 text-purple-400 border-purple-500/30' },
};

export const PostCard: React.FC<PostCardProps> = ({ post, compact = false }) => {
  const { likedIds, toggleLike, bookmarkedIds, toggleBookmark } = usePortal();
  const author = AUTHORS[post.authorId] || AUTHORS['mahesh-chand'];
  const isLiked = likedIds.includes(post.id);
  const isBookmarked = bookmarkedIds.includes(post.id);
  const badge = KIND_BADGE[post.kind];

  return (
    <article className="cc-card group relative p-4 sm:p-5 transition-all duration-200 hover:border-[#0086DC]/60 hover:shadow-lg hover:shadow-[#0086DC]/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          {/* Author + Meta Row */}
          <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: author.avatarColor }}
            >
              {author.avatarInitials}
            </div>
            <Link
              to="/members"
              className="font-semibold text-slate-800 hover:text-[#0086DC] dark:text-slate-100"
            >
              {author.name}
            </Link>
            {author.isMvp && (
              <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-500 border border-amber-500/30">
                <Award className="h-2.5 w-2.5" /> MVP
              </span>
            )}
            <span className="cc-muted">•</span>
            <span className="cc-muted">{post.publishedAt}</span>
            <span className={`ml-auto inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold tracking-wider ${badge.cls}`}>
              {post.kind === 'video' && <Play className="h-2.5 w-2.5 fill-current" />}
              {badge.label}
            </span>
          </div>

          {/* Title */}
          <Link to={`/article/${post.slug}`} className="block">
            <h3 className="cc-heading text-base font-bold leading-snug transition-colors group-hover:text-[#0086DC] sm:text-lg">
              {post.title}
            </h3>
          </Link>

          {/* Summary */}
          {!compact && (
            <p className="cc-muted mt-2 line-clamp-2 text-sm leading-relaxed">
              {post.summary}
            </p>
          )}

          {/* Tags */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Link
              to={`/technologies/${post.techSlug}`}
              className="rounded-[6px] bg-[#0086DC]/15 px-2.5 py-0.5 text-xs font-semibold text-[#0086DC] dark:text-[#67F5DC] hover:bg-[#0086DC]/25"
            >
              {post.technology}
            </Link>
            {post.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag}
                to={`/search?q=${encodeURIComponent(tag)}`}
                className="rounded-[6px] border border-slate-200 dark:border-[#1E3159] px-2 py-0.5 text-[11px] cc-muted hover:border-[#0086DC] hover:text-[#0086DC]"
              >
                #{tag}
              </Link>
            ))}
            {post.difficulty && (
              <span className="ml-auto hidden text-[11px] font-medium cc-muted sm:inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[#67F5DC]" /> {post.difficulty}
              </span>
            )}
          </div>

          {/* Bottom Stats & Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3 text-xs dark:border-[#1E3159]/80">
            <div className="flex items-center gap-4 cc-muted">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {post.readTime}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {(post.views / 1000).toFixed(1)}K
              </span>
              <Link
                to={`/article/${post.slug}#comments`}
                className="inline-flex items-center gap-1 hover:text-[#0086DC]"
              >
                <MessageSquare className="h-3.5 w-3.5" /> {post.commentsCount}
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLike(post.id)}
                className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-xs font-medium transition ${
                  isLiked
                    ? 'bg-[#D10B4B]/15 text-[#F43F5E]'
                    : 'cc-muted hover:bg-slate-100 dark:hover:bg-[#162547]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
                {post.likes + (isLiked ? 1 : 0)}
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark(post.id)}
                aria-label="Bookmark post"
                className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-xs transition ${
                  isBookmarked
                    ? 'bg-[#0086DC]/15 text-[#0086DC] dark:text-[#67F5DC]'
                    : 'cc-muted hover:bg-slate-100 dark:hover:bg-[#162547]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Video or Featured Mini Cover */}
        {(post.kind === 'video' || (post.featured && !compact)) && (
          <Link
            to={`/article/${post.slug}`}
            className={`relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-gradient-to-br ${post.coverGradient} border border-[#1E3159] sm:h-32 sm:w-44`}
          >
            {post.kind === 'video' ? (
              <>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D10B4B] text-white shadow-lg transition group-hover:scale-110">
                  <Play className="h-5 w-5 fill-current pl-0.5" />
                </div>
                {post.videoDuration && (
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {post.videoDuration}
                  </span>
                )}
              </>
            ) : (
              <div className="p-3 text-center">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-[#67F5DC]">
                  Featured Guide
                </span>
                <span className="mt-1 block text-xs font-bold text-white line-clamp-2">
                  {post.technology}
                </span>
              </div>
            )}
          </Link>
        )}
      </div>
    </article>
  );
};
