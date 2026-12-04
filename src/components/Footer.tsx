import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Globe, Linkedin, Youtube, Mail, ShieldCheck } from 'lucide-react';
import { FOOTER_COLUMNS } from '../data/navigation';
import { usePortal } from '../context/PortalContext';
import {
  AicRaiseLogo,
  RathinamCollegeLogo,
  RathinamGroupLogo,
  RathinamIncubatorLogo,
  RathinamTechCampusLogo,
  RathinamTechzoneLogo,
  StartupTnLogo,
} from './PartnerLogos';

export const Footer: React.FC = () => {
  const { theme } = usePortal();

  return (
    <footer className="mt-12 border-t border-slate-200 bg-white dark:border-[#1B274B] dark:bg-[#060A17]">
      <div className="mx-auto max-w-[1400px] px-4 py-12">
        {/* Top Brand + 5 Directory Columns */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block">
              <img
                src={theme === 'dark' ? '/opencrow-logo-dark.png' : '/opencrow-logo-light.png'}
                alt="OpenCrow - See More. Solve Smarter"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="cc-muted mt-3 text-xs leading-relaxed">
              Global online community for software architects, AI engineers, and full-stack developers.
              See More. Solve Smarter.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="rounded-[6px] border border-slate-200 p-1.5 cc-muted hover:border-[#0086DC] hover:text-[#0086DC] dark:border-[#1E3159]"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="rounded-[6px] border border-slate-200 p-1.5 cc-muted hover:border-[#D10B4B] hover:text-[#D10B4B] dark:border-[#1E3159]"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="rounded-[6px] border border-slate-200 p-1.5 cc-muted hover:border-[#0086DC] hover:text-[#0086DC] dark:border-[#1E3159]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <Link
                to="/contact"
                aria-label="Contact OpenCrow"
                className="rounded-[6px] border border-slate-200 p-1.5 cc-muted hover:border-[#67F5DC] hover:text-[#67F5DC] dark:border-[#1E3159]"
              >
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="cc-heading mb-3 text-xs font-bold uppercase tracking-wider">
                {col.title}
              </h4>
              <ul className="space-y-2 text-xs">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="cc-muted transition hover:text-[#0086DC] dark:hover:text-[#67F5DC]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Rathinam & AIC RAISE Ecosystem Strip */}
        <div className="mt-8 rounded-[10px] border border-slate-200 bg-slate-50/70 p-4 dark:border-[#1B274B] dark:bg-[#0B1124]">
          <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Supported by Rathinam Group & AIC RAISE Ecosystem
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <RathinamGroupLogo compact />
            <AicRaiseLogo compact />
            <RathinamIncubatorLogo compact />
            <RathinamTechzoneLogo compact />
            <RathinamTechCampusLogo compact />
            <RathinamCollegeLogo compact />
            <StartupTnLogo compact />
          </div>
        </div>

        {/* Sub-hub Quick Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-[#1E3159] dark:bg-[#0F1A34]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold text-[#D10B4B] dark:text-[#67F5DC]">AI Featured Hubs:</span>
            <Link to="/live" className="font-medium hover:text-[#0086DC]">
              OpenCrow TV AI Live
            </Link>
            <span>•</span>
            <Link to="/technologies/ai-agents-mcp" className="font-medium hover:text-[#0086DC]">
              AI Agent Projects
            </Link>
            <span>•</span>
            <Link to="/events" className="font-medium hover:text-[#0086DC]">
              AI Workshops & Events
            </Link>
            <span>•</span>
            <Link to="/technologies/rag-vector-search" className="font-medium hover:text-[#0086DC]">
              RAG & Vector Zone
            </Link>
            <span>•</span>
            <Link to="/certification" className="font-medium hover:text-[#0086DC]">
              Free AI Certifications
            </Link>
          </div>
          <div className="flex items-center gap-2 cc-muted">
            <ShieldCheck className="h-4 w-4 text-[#67F5DC]" />
            <span>Built by working developers for working developers</span>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs cc-muted sm:flex-row dark:border-[#1E3159]">
          <p>© {new Date().getFullYear()} OpenCrow. All contents are copyright of their authors.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-[#0086DC]">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-[#0086DC]">
              Terms
            </Link>
            <Link to="/sitemap" className="hover:text-[#0086DC]">
              Sitemap
            </Link>
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5" /> Global Edition
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
