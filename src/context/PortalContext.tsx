import React, { createContext, useContext, useEffect, useState } from 'react';
import { POSTS } from '../data/content';
import { COMMUNITY_POLL, FORUM_THREADS, INITIAL_IDEAS } from '../data/community';
import { ContentKind, ForumThread, IdeaItem, PostItem } from '../types/portal';

interface UserSession {
  name: string;
  handle: string;
  role: string;
  initials: string;
}

interface PortalContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setThemeMode: (mode: 'dark' | 'light') => void;
  user: UserSession | null;
  signIn: (name: string, role?: string) => void;
  signOut: () => void;
  posts: PostItem[];
  addPost: (input: {
    kind: ContentKind;
    title: string;
    summary: string;
    technology: string;
    techSlug: string;
    body: string;
    code?: string;
  }) => PostItem;
  addComment: (postId: string, body: string) => void;
  likedIds: string[];
  toggleLike: (id: string) => void;
  bookmarkedIds: string[];
  toggleBookmark: (id: string) => void;
  threads: ForumThread[];
  addThread: (input: { title: string; body: string; technology: string; techSlug: string; code?: string }) => ForumThread;
  addThreadReply: (threadId: string, body: string) => void;
  ideas: IdeaItem[];
  voteIdea: (id: string) => void;
  addIdea: (title: string, description: string, category: IdeaItem['category']) => void;
  pollVotes: Record<string, number>;
  selectedPollOption: string | null;
  votePoll: (optionId: string) => void;
  rsvpEventIds: string[];
  toggleRsvp: (eventId: string) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  contributeModalOpen: boolean;
  setContributeModalOpen: (open: boolean) => void;
  contributeDefaultType: ContentKind | 'forum';
  openContribute: (type?: ContentKind | 'forum') => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('opencrow_theme') : null;
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });
  const [user, setUser] = useState<UserSession | null>({
    name: 'Alex Rivera',
    handle: '@arivera',
    role: 'Applied AI & Agentic Systems Engineer',
    initials: 'AR',
  });
  const [posts, setPosts] = useState<PostItem[]>(POSTS);
  const [likedIds, setLikedIds] = useState<string[]>(['post-1']);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['post-2']);
  const [threads, setThreads] = useState<ForumThread[]>(FORUM_THREADS);
  const [ideas, setIdeas] = useState<IdeaItem[]>(INITIAL_IDEAS);
  const [votedIdeaIds, setVotedIdeaIds] = useState<string[]>([]);
  const [pollVotes, setPollVotes] = useState<Record<string, number>>(() =>
    Object.fromEntries(COMMUNITY_POLL.options.map((o) => [o.id, o.votes]))
  );
  const [selectedPollOption, setSelectedPollOption] = useState<string | null>(null);
  const [rsvpEventIds, setRsvpEventIds] = useState<string[]>(['ev-1']);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [contributeModalOpen, setContributeModalOpen] = useState(false);
  const [contributeDefaultType, setContributeDefaultType] = useState<ContentKind | 'forum'>('article');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('opencrow_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setThemeMode = (mode: 'dark' | 'light') => setTheme(mode);

  const signIn = (name: string, role = 'Software Developer') => {
    const clean = name.trim() || 'Developer';
    const parts = clean.split(/\s+/);
    const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'OC';
    setUser({
      name: clean,
      handle: '@' + clean.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14),
      role,
      initials,
    });
    setAuthModalOpen(false);
    showToast(`Signed in as ${clean}`);
  };

  const signOut = () => {
    setUser(null);
    showToast('Signed out of OpenCrow');
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from bookmarks' : 'Saved to your bookmarks');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const addPost: PortalContextValue['addPost'] = (input) => {
    const slug =
      input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString().slice(-4);
    const created: PostItem = {
      id: `post-${Date.now()}`,
      slug,
      kind: input.kind,
      title: input.title,
      summary: input.summary,
      technology: input.technology,
      techSlug: input.techSlug,
      tags: [input.technology, 'Community', '2026'],
      authorId: 'mahesh-chand',
      publishedAt: 'Just now',
      readTime: input.kind === 'video' ? '18 min watch' : '5 min read',
      views: 1,
      likes: 1,
      commentsCount: 0,
      featured: false,
      trending: true,
      difficulty: 'Intermediate',
      coverGradient: 'from-[#0086DC]/40 via-[#0F1A34] to-[#D10B4B]/40',
      sections: [
        {
          heading: 'Overview',
          paragraphs: input.body.split('\n\n').filter(Boolean),
          codeBlock: input.code?.trim()
            ? {
                language: 'csharp',
                filename: 'Program.cs',
                code: input.code.trim(),
              }
            : undefined,
        },
      ],
      comments: [],
    };
    setPosts((prev) => [created, ...prev]);
    showToast(`Published new ${input.kind}!`);
    return created;
  };

  const addComment = (postId: string, body: string) => {
    if (!body.trim()) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: p.commentsCount + 1,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  authorName: user?.name || 'Guest Developer',
                  authorInitials: user?.initials || 'GD',
                  createdAt: 'Just now',
                  body: body.trim(),
                  likes: 0,
                },
              ],
            }
          : p
      )
    );
    showToast('Comment posted');
  };

  const addThread: PortalContextValue['addThread'] = (input) => {
    const created: ForumThread = {
      id: `f-${Date.now()}`,
      title: input.title,
      body: input.body,
      code: input.code,
      technology: input.technology,
      techSlug: input.techSlug,
      tags: [input.technology, 'Q&A'],
      authorId: 'lucas-meyer',
      createdAt: 'Just now',
      views: 1,
      votes: 1,
      status: 'Open',
      replies: [],
    };
    setThreads((prev) => [created, ...prev]);
    showToast('Forum question posted!');
    return created;
  };

  const addThreadReply = (threadId: string, body: string) => {
    if (!body.trim()) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              replies: [
                ...t.replies,
                {
                  id: `fr-${Date.now()}`,
                  authorId: 'priya-sharma',
                  createdAt: 'Just now',
                  body: body.trim(),
                  votes: 1,
                },
              ],
            }
          : t
      )
    );
    showToast('Answer submitted');
  };

  const voteIdea = (id: string) => {
    if (votedIdeaIds.includes(id)) return;
    setVotedIdeaIds((prev) => [...prev, id]);
    setIdeas((prev) => prev.map((i) => (i.id === id ? { ...i, votes: i.votes + 1 } : i)));
    showToast('Upvoted idea');
  };

  const addIdea = (title: string, description: string, category: IdeaItem['category']) => {
    setIdeas((prev) => [
      {
        id: `idea-${Date.now()}`,
        title,
        description,
        category,
        status: 'Under Review',
        votes: 1,
        authorName: user?.name || 'Community Member',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    showToast('Idea submitted for community voting');
  };

  const votePoll = (optionId: string) => {
    if (selectedPollOption) return;
    setSelectedPollOption(optionId);
    setPollVotes((prev) => ({ ...prev, [optionId]: (prev[optionId] || 0) + 1 }));
    showToast('Vote recorded!');
  };

  const toggleRsvp = (eventId: string) => {
    setRsvpEventIds((prev) => {
      const exists = prev.includes(eventId);
      showToast(exists ? 'RSVP cancelled' : 'Seat reserved! Calendar invite ready.');
      return exists ? prev.filter((x) => x !== eventId) : [...prev, eventId];
    });
  };

  const openContribute = (type: ContentKind | 'forum' = 'article') => {
    setContributeDefaultType(type);
    setContributeModalOpen(true);
  };

  return (
    <PortalContext.Provider
      value={{
        theme,
        toggleTheme,
        setThemeMode,
        user,
        signIn,
        signOut,
        posts,
        addPost,
        addComment,
        likedIds,
        toggleLike,
        bookmarkedIds,
        toggleBookmark,
        threads,
        addThread,
        addThreadReply,
        ideas,
        voteIdea,
        addIdea,
        pollVotes,
        selectedPollOption,
        votePoll,
        rsvpEventIds,
        toggleRsvp,
        authModalOpen,
        setAuthModalOpen,
        contributeModalOpen,
        setContributeModalOpen,
        contributeDefaultType,
        openContribute,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export const usePortal = () => {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
};
