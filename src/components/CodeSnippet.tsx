import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeSnippetProps {
  code: string;
  language?: string;
  filename?: string;
}

export const CodeSnippet: React.FC<CodeSnippetProps> = ({ code, language = 'csharp', filename }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-4 overflow-hidden rounded-[6px] border border-slate-700/70 bg-[#060C1A] text-slate-100 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0B142B] px-3.5 py-2 text-xs text-slate-400">
        <div className="flex items-center gap-2 font-mono">
          <Terminal className="h-3.5 w-3.5 text-[#67F5DC]" />
          <span className="font-medium text-slate-200">{filename || language.toUpperCase()}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-[#67F5DC]">
            {language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          type="button"
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#67F5DC]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-sky-100">
        <code>{code}</code>
      </pre>
    </div>
  );
};
