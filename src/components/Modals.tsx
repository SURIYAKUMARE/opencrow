import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { TECHNOLOGIES } from '../data/content';
import { ContentKind } from '../types/portal';

export const Modals: React.FC = () => {
  const {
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
  const [name, setName] = useState('');
  const [role, setRole] = useState('Applied AI & Agentic Systems Engineer');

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

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    signIn(name, role);
    setName('');
  };

  const handleContributeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const tech = TECHNOLOGIES.find((t) => t.slug === techSlug) || TECHNOLOGIES[0];

    if (postType === 'forum') {
      const created = addThread({
        title: title.trim(),
        body: body.trim(),
        technology: tech.name,
        techSlug: tech.slug,
        code: code.trim() || undefined,
      });
      setContributeModalOpen(false);
      setTitle('');
      setSummary('');
      setBody('');
      setCode('');
      navigate(`/forums/${created.id}`);
      return;
    }

    const created = addPost({
      kind: postType,
      title: title.trim(),
      summary: summary.trim() || body.trim().slice(0, 150),
      technology: tech.name,
      techSlug: tech.slug,
      body: body.trim(),
      code: code.trim() || undefined,
    });
    setContributeModalOpen(false);
    setTitle('');
    setSummary('');
    setBody('');
    setCode('');
    navigate(`/article/${created.slug}`);
  };

  return (
    <>
      {/* Sign In Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="cc-card w-full max-w-md p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="cc-heading text-lg font-bold">Sign in to OpenCrow</h3>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded p-1 cc-muted hover:bg-slate-100 dark:hover:bg-[#162547]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold cc-heading">Full Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jordan Lee"
                  className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold cc-heading">Developer Role</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-[6px] bg-[#0086DC] py-2.5 text-sm font-bold text-white transition hover:bg-[#0073BF]"
              >
                Continue to Community
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="cc-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#1E3159]">
              <div>
                <h3 className="cc-heading text-lg font-bold">Contribute to OpenCrow</h3>
                <p className="text-xs cc-muted">Share AI project blueprints, workshops, news, or ask the AI community</p>
              </div>
              <button
                type="button"
                onClick={() => setContributeModalOpen(false)}
                className="rounded p-1 cc-muted hover:bg-slate-100 dark:hover:bg-[#162547]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleContributeSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(['article', 'blog', 'news', 'forum'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPostType(t)}
                    className={`rounded-[6px] border px-3 py-2 text-xs font-bold uppercase transition ${
                      postType === t
                        ? 'border-[#0086DC] bg-[#0086DC]/15 text-[#0086DC] dark:text-[#67F5DC]'
                        : 'border-slate-200 cc-muted dark:border-[#1E3159]'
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
                    className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold cc-heading">Technology</label>
                  <select
                    value={techSlug}
                    onChange={(e) => setTechSlug(e.target.value)}
                    className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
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
                    className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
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
                  className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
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
                  className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs outline-none focus:border-[#0086DC] dark:border-[#1E3159] dark:bg-[#091227]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setContributeModalOpen(false)}
                  className="rounded-[6px] border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-[#1E3159]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[6px] bg-[#0086DC] px-5 py-2 text-xs font-bold text-white hover:bg-[#0073BF]"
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
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-[6px] border border-[#67F5DC]/40 bg-[#0F1A34] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-[#67F5DC]" />
          {toastMessage}
        </div>
      )}
    </>
  );
};
