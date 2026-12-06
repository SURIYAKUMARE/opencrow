import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { isAdministrator, usePortal } from '../context/PortalContext';
import { SignInDialog } from './SignInDialog';
import { TECHNOLOGIES } from '../data/content';
import { ContentKind } from '../types/portal';

export const Modals: React.FC = () => {
  const {
    user,
    authModalMode,
    contributeModalOpen,
    setContributeModalOpen,
    contributeDefaultType,
    addPost,
    addThread,
    toastMessage,
  } = usePortal();

  const navigate = useNavigate();
  const contributionDialog = useRef<HTMLDialogElement>(null);
  const contributionTitle = useRef<HTMLInputElement>(null);

  const [contributionError, setContributionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Contribute state
  const [postType, setPostType] = useState<ContentKind | 'forum'>(contributeDefaultType);
  const [title, setTitle] = useState('');
  const [techSlug, setTechSlug] = useState('ai-agents-mcp');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [code, setCode] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    if (!contributeModalOpen) return;
    setPostType(contributeDefaultType);
    setContributionError('');
    const modal = contributionDialog.current;
    if (modal && !modal.open) {
      modal.showModal();
      contributionTitle.current?.focus();
    }
  }, [contributeDefaultType, contributeModalOpen]);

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
        : '/article/' + (await addPost({ ...input, kind: postType, summary: summary.trim(), videoUrl })).slug;
      setContributeModalOpen(false);
      setTitle('');
      setSummary('');
      setBody('');
      setCode('');
      setVideoUrl('');
      navigate(destination);
    } catch (error) {
      setContributionError(error instanceof Error ? error.message : 'Unable to submit this contribution.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {authModalMode && <SignInDialog initialMode={authModalMode} />}

      {/* Contribute Modal */}
      {contributeModalOpen && user && (
        <dialog ref={contributionDialog} className="oc-contribution-dialog" aria-labelledby="contribution-title"
          onClose={() => setContributeModalOpen(false)} onCancel={(event) => { if (busy) event.preventDefault(); }}
          onClick={(event) => {
            if (!busy && event.target === event.currentTarget) event.currentTarget.close();
          }}>
          <div className="oc-contribution-body">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--borderColor)] pb-3">
              <div>
                <h2 id="contribution-title" className="cc-heading text-xl font-bold">{postType === 'forum' ? 'Ask a question' : 'Publish a resource'}</h2>
                <p className="mt-1 text-sm cc-muted">{postType === 'forum' ? 'Tell the community what you’re working on and where you need help.' : 'Add a resource to the OpenCrow library.'}</p>
              </div>
              <button
                type="button"
                onClick={() => contributionDialog.current?.close()}
                className="oc-icon-button"
                aria-label="Close contribution form"
                disabled={busy}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleContributeSubmit} className="space-y-4">
              {contributionError && <p role="alert" className="text-sm text-[var(--oc-danger)]">{contributionError}</p>}
              {isAdministrator(user.role) && <div className="oc-search-filters" aria-label="Contribution type">
                {(['article', 'blog', 'news', 'video', 'forum'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPostType(t)}
                    aria-pressed={postType === t}
                    className="oc-chip-button capitalize"
                  >
                    {t === 'forum' ? 'Forum Q&A' : t}
                  </button>
                ))}
              </div>}

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="contribution-name" className="mb-1 block text-sm font-semibold cc-heading">Title</label>
                  <input
                    required
                    type="text"
                    id="contribution-name" ref={contributionTitle} value={title}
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
                  <label htmlFor="contribution-technology" className="mb-1 block text-sm font-semibold cc-heading">Technology</label>
                  <select
                    id="contribution-technology" value={techSlug}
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
                  <label htmlFor="contribution-summary" className="mb-1 block text-sm font-semibold cc-heading">Summary / Excerpt</label>
                  <input
                    type="text"
                    id="contribution-summary" value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="1-2 sentence overview for the feed card"
                    className="w-full oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
                  />
                </div>
              )}

              {postType === 'video' && (
                <label className="block text-sm font-medium">
                  Recording URL
                  <input type="url" required value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)}
                    className="mt-1 w-full oc-field px-3 py-2" />
                </label>
              )}

              <div>
                <label htmlFor="contribution-content" className="mb-1 block text-sm font-semibold cc-heading">Content</label>
                <textarea
                  required
                  rows={4}
                  id="contribution-content" value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your technical walkthrough or question details..."
                  className="w-full oc-field px-3 py-2 text-sm outline-none focus:border-[var(--oc-accent)]"
                />
              </div>

              <div>
                <label htmlFor="contribution-code" className="mb-1 block text-sm font-semibold cc-heading">
                  Optional code snippet
                </label>
                <textarea
                  rows={3}
                  id="contribution-code" value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="// Paste Python, TypeScript, MCP, or SQL snippet..."
                  className="w-full oc-field px-3 py-2 font-mono text-xs outline-none focus:border-[var(--oc-accent)]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => contributionDialog.current?.close()}
                  className="oc-secondary-button"
                  disabled={busy}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="oc-contribute"
                >
                  {busy ? 'Submitting…' : postType === 'forum' ? 'Post question' : 'Publish resource'}
                </button>
              </div>
            </form>
          </div>
        </dialog>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div role="status" className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-[var(--borderColor)] bg-[var(--surfaceBg)] px-4 py-2.5 text-sm font-semibold text-[var(--headingColor)] shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[var(--brandMint)]" />
          {toastMessage}
        </div>
      )}
    </>
  );
};
