import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { AuthorProfile, ContentKind, ForumThread, IdeaItem, PostItem } from '../types/portal';
import type { Hackathon } from '../types/hackathon';
import type { CommunityEvent } from '../types/community-event';
import { catalogResources } from '../data/library';
import type { CatalogEntry, CatalogSection } from '../data/library';
import type { PracticeRunIntent } from '../data/practice';
import type { ActivityResult, LearningPathChange, LearningPathStep, TechnologyActivityChange, TechnologyActivityMap } from '../types/learning-path';
import type { LearningCertificateChange, LearningCertificateState } from '../types/certificate';

export type AccountRole = 'user' | 'admin' | 'superadmin';
type AuthEntryMode = 'password' | 'register';
type SignInOtpPurpose = 'sign-in' | 'register';
type AuthOtpRequest = { purpose: SignInOtpPurpose | 'reset-password'; email: string; name?: string; password?: string };

export function isAdministrator(role?: AccountRole) {
  return role === 'admin' || role === 'superadmin';
}

export const accountRoleLabels: Record<AccountRole, string> = {
  user: 'Community member',
  admin: 'Administrator',
  superadmin: 'Super Admin',
};

interface UserSession {
  id: string;
  name: string;
  handle: string;
  role: AccountRole;
  initials: string;
}

export function dashboardPath(role?: UserSession['role']) {
  if (isAdministrator(role)) return '/admin';
  return role === 'user' ? '/dashboard' : '/';
}

interface Inquiry {
  id: string;
  category: 'contact' | 'bug' | 'consulting';
  subject: string;
  message: string;
  email: string;
  createdAt: string;
  resolved?: boolean;
}

export type SiteSettings = { headline?: string; description?: string; announcement?: string };
export type ProfileDetails = Pick<AuthorProfile, 'name' | 'title' | 'location' | 'bio'>;
export type CompilerResult = { error?: string; retryAfter?: number; checks?: { label: string; passed: boolean; detail?: string }[] };
export type ManagedUser = {
  id: string;
  name: string;
  username: string;
  role: AccountRole;
  disabled: boolean;
};
export type NewAccountCredentials = { username: string; password?: string };
type NewAccountInput = Pick<ManagedUser, 'name' | 'username' | 'role'> & { password?: string };
type Moderated<T> = T & { hidden?: boolean };
type Moderation = {
  posts: Moderated<PostItem>[];
  threads: Moderated<Pick<ForumThread, 'id' | 'title' | 'status'>>[];
  ideas: Moderated<Pick<IdeaItem, 'id' | 'title' | 'status'>>[];
};

interface Workspace {
  user: UserSession | null;
  authors: Record<string, AuthorProfile>;
  posts: PostItem[];
  threads: ForumThread[];
  ideas: IdeaItem[];
  likedIds: string[];
  bookmarkedIds: string[];
  technologyPath: LearningPathStep[];
  technologyActivity: TechnologyActivityMap;
  learningCertificates: LearningCertificateState;
  inquiries: Inquiry[];
  catalog: CatalogEntry[];
  hiddenCatalogIds: string[];
  settings: SiteSettings;
  moderation: Moderation | null;
  users: ManagedUser[];
  hackathons: Hackathon[];
  communityEvents: CommunityEvent[];
  emailAuthEnabled?: boolean;
  practiceCompilerEnabled?: boolean;
}

type PostInput = {
  kind: ContentKind;
  title: string;
  summary: string;
  technology: string;
  techSlug: string;
  body: string;
  code?: string;
  videoUrl?: string;
};
type ThreadInput = Pick<PostInput, 'title' | 'technology' | 'techSlug' | 'body' | 'code'>;
type Contribution = ContentKind | 'forum';

interface PortalContextValue extends Workspace {
  theme: 'dark' | 'light';
  setThemeMode: (mode: 'dark' | 'light') => void;
  loadingWorkspace: boolean;
  signIn: (username: string, password: string) => Promise<UserSession>;
  sendAuthOtp: (input: AuthOtpRequest) => Promise<{ message: string; cooldownSeconds: number }>;
  verifyAuthOtp: (input: { purpose: SignInOtpPurpose; email: string; code: string }) => Promise<UserSession>;
  resetPassword: (input: { email: string; code: string; password: string }) => Promise<{ ok: boolean }>;
  signOut: () => Promise<boolean>;
  updateProfile: (profile: ProfileDetails) => Promise<ProfileDetails>;
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<{ ok: boolean }>;
  deleteAccount: (input: { currentPassword: string; confirmation: string }) => Promise<{ ok: boolean }>;
  runPracticeCompiler: (input: { id: string; language: string; source: string; intent: PracticeRunIntent }, signal: AbortSignal) => Promise<CompilerResult>;
  addPost: (input: PostInput) => Promise<PostItem>;
  addThread: (input: ThreadInput) => Promise<ForumThread>;
  addComment: (id: string, body: string) => Promise<boolean>;
  addThreadReply: (id: string, body: string) => Promise<boolean>;
  addIdea: (title: string, description: string, category: IdeaItem['category']) => Promise<boolean>;
  voteIdea: (id: string) => void;
  toggleLike: (id: string) => void;
  toggleBookmark: (id: string) => void;
  updateLearningPath: (change: LearningPathChange) => Promise<boolean>;
  completeTechnologyActivity: (change: TechnologyActivityChange) => Promise<ActivityResult>;
  updateLearningCertificate: (change: LearningCertificateChange) => Promise<boolean>;
  submitInquiry: (input: Pick<Inquiry, 'category' | 'subject' | 'message' | 'email'>) => Promise<boolean>;
  authModalMode: AuthEntryMode | null;
  setAuthModalOpen: (open: boolean, mode?: AuthEntryMode) => void;
  contributeModalOpen: boolean;
  setContributeModalOpen: (open: boolean) => void;
  contributeDefaultType: Contribution;
  openContribute: (type?: Contribution) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  adminAction: (operation: string, fields: object) => Promise<boolean>;
  hackathonAction: (operation: string, fields: object, message: string) => Promise<boolean>;
  eventAction: (operation: string, fields: object, message: string) => Promise<boolean>;
  createUser: (account: NewAccountInput) => Promise<NewAccountCredentials | null>;
  updateUserAccess: (id: string, change: { role: AccountRole } | { disabled: boolean }) => Promise<boolean>;
}

const PortalContext = createContext<PortalContextValue | null>(null);
const EMPTY_WORKSPACE: Workspace = {
  user: null, authors: {}, posts: [], threads: [], ideas: [], likedIds: [], bookmarkedIds: [], inquiries: [],
  catalog: [], hiddenCatalogIds: [], settings: {}, moderation: null, users: [], hackathons: [], communityEvents: [],
  technologyPath: [], technologyActivity: {},
  learningCertificates: { eligible: false, currentCode: null, issued: [] },
  emailAuthEnabled: false,
};

async function request<T>(action: string, input?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/' + action, input === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-OpenCrow-Request': '1' },
    body: JSON.stringify(input),
    signal,
  });
  const value = await response.json().catch(() => null);
  if (!response.ok || !value) {
    const retryAfter = response.status === 429 ? Number(response.headers.get('Retry-After')) : 0;
    throw Object.assign(new Error(value?.error || 'OpenCrow could not reach the workspace server.'), {
      status: response.status, ...(Number.isFinite(retryAfter) && retryAfter > 0 ? { retryAfter } : {}),
    });
  }
  return value as T;
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'OpenCrow could not complete the request.';
}

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeMode] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('opencrow_workspace_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [workspace, setWorkspace] = useState(EMPTY_WORKSPACE);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [authModalMode, setAuthModalMode] = useState<AuthEntryMode | null>(null);
  const [contributeModalOpen, setContributeModalOpen] = useState(false);
  const [contributeDefaultType, setContributeDefaultType] = useState<Contribution>('article');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((current) => current === msg ? null : current), 3200);
  }

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('opencrow_workspace_theme', theme); } catch { /* Storage may be disabled. */ }
  }, [theme]);

  useEffect(() => {
    let current = true;
    request<Workspace>('workspace')
      .then((value) => { if (current) setWorkspace(value); })
      .catch((error) => { if (current) showToast(message(error)); })
      .finally(() => { if (current) setLoadingWorkspace(false); });
    return () => { current = false; };
  }, []);

  function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const next = queue.current.then(operation);
    queue.current = next.catch(() => undefined);
    return next;
  }

  function signIn(username: string, password: string) {
    return enqueue(async () => {
      const updated = await request<Workspace>('sign-in', { username, password });
      if (!updated.user) throw new Error('Sign-in failed.');
      setWorkspace(updated);
      setAuthModalOpen(false);
      return updated.user;
    });
  }

  function setAuthModalOpen(open: boolean, mode: AuthEntryMode = 'password') {
    setAuthModalMode(open ? mode : null);
  }

  function sendAuthOtp(input: AuthOtpRequest) {
    return enqueue(() => request<{ ok: boolean; message: string; cooldownSeconds: number }>('auth-otp-send', input));
  }

  function verifyAuthOtp(input: { purpose: SignInOtpPurpose; email: string; code: string }) {
    return enqueue(async () => {
      const updated = await request<Workspace>('auth-otp-verify', input);
      if (!updated.user) throw new Error('Verification failed.');
      setWorkspace(updated);
      setAuthModalOpen(false);
      return updated.user;
    });
  }

  function resetPassword(input: { email: string; code: string; password: string }) {
    return enqueue(() => request<{ ok: boolean }>('auth-otp-verify', { ...input, purpose: 'reset-password' }));
  }

  async function signOut() {
    try {
      await enqueue(async () => setWorkspace(await request<Workspace>('sign-out', {})));
      setContributeModalOpen(false);
      return true;
    } catch (error) {
      showToast(message(error));
      return false;
    }
  }

  function mutate<T>(action: string, input: object) {
    return enqueue(async () => {
      try {
        const { workspace: updated, result } = await request<{ workspace: Workspace; result: T }>(action, input);
        setWorkspace(updated);
        return result;
      } catch (error) {
        if (error instanceof Error && 'status' in error && error.status === 401) {
          setWorkspace((current) => ({ ...EMPTY_WORKSPACE, emailAuthEnabled: current.emailAuthEnabled }));
          setContributeModalOpen(false);
          setAuthModalOpen(true);
        }
        throw error;
      }
    });
  }

  async function perform(action: string, input: object, confirmation?: string) {
    if (!workspace.user) {
      setAuthModalOpen(true);
      return false;
    }
    try {
      await mutate(action, input);
      if (confirmation) showToast(confirmation);
      return true;
    } catch (error) {
      showToast(message(error));
      return false;
    }
  }

  async function createUser(account: NewAccountInput) {
    try {
      return await mutate<NewAccountCredentials>('admin', { ...account, operation: 'user-create' });
    } catch (error) {
      showToast(message(error));
      return null;
    }
  }

  function openContribute(type: Contribution = 'article') {
    if (!workspace.user) {
      setAuthModalOpen(true);
      return;
    }
    setContributeDefaultType(isAdministrator(workspace.user.role) ? type : 'forum');
    setContributeModalOpen(true);
  }

  return (
    <PortalContext.Provider value={{
      ...workspace, technologyPath: workspace.technologyPath ?? [], technologyActivity: workspace.technologyActivity ?? {},
      learningCertificates: workspace.learningCertificates ?? EMPTY_WORKSPACE.learningCertificates,
      theme, setThemeMode, loadingWorkspace, signIn, sendAuthOtp, verifyAuthOtp, resetPassword, signOut,
      updateProfile: (profile) => mutate<ProfileDetails>('profile', profile),
      changePassword: (input) => mutate<{ ok: boolean }>('password-change', input),
      deleteAccount: (input) => mutate<{ ok: boolean }>('account-delete', input),
      runPracticeCompiler: (input, signal) => request<CompilerResult>('practice-run', input, signal),
      addPost: (input) => mutate<PostItem>('post', input),
      addThread: (input) => mutate<ForumThread>('thread', input),
      addComment: (id, body) => perform('comment', { id, body }, 'Comment posted'),
      addThreadReply: (id, body) => perform('reply', { id, body }, 'Answer posted'),
      addIdea: (title, description, category) => perform('idea', { title, description, category }, 'Idea submitted'),
      voteIdea: (id) => { void perform('idea-vote', { id }); },
      toggleLike: (id) => { void perform('like', { id }); },
      toggleBookmark: (id) => { void perform('bookmark', { id }); },
      updateLearningPath: (change) => perform('learning-path', change),
      completeTechnologyActivity: (change) => mutate<ActivityResult>('technology-activity', change),
      updateLearningCertificate: (change) => perform('learning-certificate', change),
      submitInquiry: (input) => perform('inquiry', input),
      adminAction: (operation, fields) => perform('admin', { ...fields, operation }, 'Changes saved'),
      hackathonAction: (operation, fields, confirmation) => perform('hackathon', { ...fields, operation }, confirmation),
      eventAction: (operation, fields, confirmation) => perform('community-event', { ...fields, operation }, confirmation),
      createUser,
      updateUserAccess: (id, change) => perform('admin', { id, ...change, operation: 'user-access' }, 'Account access updated'),
      authModalMode, setAuthModalOpen, contributeModalOpen, setContributeModalOpen,
      contributeDefaultType, openContribute, toastMessage, showToast,
    }}>
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal() {
  const context = useContext(PortalContext);
  if (!context) throw new Error('usePortal must be used inside PortalProvider');
  return context;
}

export function useCatalog(section: CatalogSection) {
  const { catalog, hiddenCatalogIds } = usePortal();
  return catalogResources(section, catalog, hiddenCatalogIds);
}
