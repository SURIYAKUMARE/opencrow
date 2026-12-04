import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { TECHNOLOGIES } from '../data/content';
import { ContentKind } from '../types/portal';

export const Modals: React.FC = () => {
  const {
    user,
    authModalOpen,
    setAuthModalOpen,
    signIn,
    contributeModalOpen,
    setContributeModalOpen,
    contributeDefaultType,
    addPost,
    addThread,
    toastMessage,
  } = usePortal();

  const navigate = useNavigate();

  // Auth state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [contributionError, setContributionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Contribute state
  const [postType, setPostType] = useState<ContentKind | 'forum'>(contributeDefaultType);
  const [title, setTitle] = useState('');
  const [techSlug, setTechSlug] = useState('ai-agents-mcp');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [code, setCode] = useState('');

  useEffect(() => {
    setPostType(contributeDefaultType);
  }, [contributeDefaultType, contributeModalOpen]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setAuthError('');
    setBusy(true);
    try {
      await signIn(username, password);
      setUsername('');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in failed.');
    } finally {
      setPassword('');
      setBusy(false);
    }
  };

  const handleContributeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !title.trim() || !body.trim()) return;
    const tech = TECHNOLOGIES.find((item) => item.slug === techSlug);
    if (!tech) return;
    setContributionError('');
    setBusy(true);
    const input = {
      title: title.trim(), body: body.trim(), technology: tech.name, techSlug: tech.slug,
      code: code.trim() || undefined,
    };
    try {
      const destination = postType === 'forum'
        ? '/forums/' + (await addThread(input)).id
        : '/article/' + (await addPost({ ...input, kind: postType, summary: summary.trim() })).slug;
      setContributeModalOpen(false);
      setTitle('');
      setSummary('');
      setBody('');
      setCode('');
      navigate(destination);
    } catch (error) {
      setContributionError(error instanceof Error ? error.message : 'Unable to submit this contribution.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Sign In Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="cc-card oc-dialog w-full max-w-md p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="cc-heading text-lg font-bold">Sign in to OpenCrow</h3>
              <button
                type="button"
                onClick={() => { setAuthModalOpen(false); setAuthError(''); setPassword(''); }}
                aria-label="Close sign-in"
                className="rounded p-1 cc-muted hover:bg-[var(--oc-hover)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <label className="block text-sm font-medium">
                Username
                <input required autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full oc-field px-3 py-2" />
              </label>
              <label className="block text-sm font-medium">
                Password
                <input required type="password" autoComplete="current-password" value={password}
                  onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full oc-field px-3 py-2" />
              </label>
              {authError && <p role="alert" className="text-sm text-[var(--oc-danger)]">{authError}</p>}
              <button type="submit" disabled={busy} className="oc-contribute w-full">
                {busy ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributeModalOpen && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="cc-card oc-dialog w-full max-w-2xl p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--borderColor)] pb-3">
              <div>
                <h3 className="cc-heading text-lg font-bold">Contribute to OpenCrow</h3>
                <p className="text-xs cc-muted">Share AI project blueprints, workshops, news, or ask the AI community</p>
              </div>
              <button
                type="button"
                onClick={() => setContributeModalOpen(false)}
                className="rounded p-1 cc-muted hover:bg-[var(--oc-hover)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleContributeSubmit} className="space-y-4">
              {contributionError && <p role="alert" className="text-sm text-[var(--oc-danger)]">{contributionError}</p>}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(user.role === 'admin' ? ['article', 'blog', 'news', 'forum'] as const : ['forum'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPostType(t)}
                    className={`rounded-lg border px-3 py-2 text-xs font-bold uppercase transition ${
                      postType === t
                        ? 'border-[#0086DC] bg-[var(--oc-accent-soft)] text-[var(--oc-accent)] '
                        : 'border-[var(--borderColor)] cc-muted '
                    }`}
                  >
                    {t === 'forum' ? 'Forum Q&A' : t}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold cc-heading">Title</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      postType === 'forum'
                        ? 'Ask a clear technical question...'
                        : 'Enter a compelling technical title...'
                    }
                    className="w-full oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold cc-heading">Technology</label>
                  <select
                    value={techSlug}
                    onChange={(e) => setTechSlug(e.target.value)}
                    className="w-full oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
                  >
                    {TECHNOLOGIES.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {postType !== 'forum' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold cc-heading">Summary / Excerpt</label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="1-2 sentence overview for the feed card"
                    className="w-full oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold cc-heading">Content</label>
                <textarea
                  required
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your technical walkthrough or question details..."
                  className="w-full oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold cc-heading">
                  Optional Code Snippet
                </label>
                <textarea
                  rows={3}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="// Paste Python, TypeScript, MCP, or SQL snippet..."
                  className="w-full oc-field px-3 py-2 font-mono text-xs outline-none focus:border-[var(--oc-accent)]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setContributeModalOpen(false)}
                  className="rounded-lg border border-[var(--borderColor)] px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[var(--mainBlue)] px-5 py-2 text-xs font-bold text-white hover:bg-[var(--oc-primary-hover)]"
                >
                  Publish Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-[var(--borderColor)] bg-[var(--surfaceBg)] px-4 py-2.5 text-sm font-semibold text-[var(--headingColor)] shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[var(--brandMint)]" />
          {toastMessage}
        </div>
      )}
    </>
  );
};
