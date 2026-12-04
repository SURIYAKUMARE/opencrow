import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bug,
  CheckCircle2,
  Mail,
  Megaphone,
  Palette,
  Shield,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { FOOTER_COLUMNS, MORE_MENU_ITEMS, PRIMARY_NAV } from '../data/navigation';
import { TECHNOLOGIES } from '../data/content';
import {
  AicRaiseLogo,
  RathinamCollegeLogo,
  RathinamGroupLogo,
  RathinamIncubatorLogo,
  RathinamTechCampusLogo,
  RathinamTechzoneLogo,
  StartupTnLogo,
} from '../components/PartnerLogos';

export const ConsultantsPage: React.FC = () => {
  const { showToast } = usePortal();
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-[1150px] px-4 py-8">
      <div className="cc-card mb-6 bg-gradient-to-r from-[#0F1A34] via-[#162547] to-[#0F1A34] p-7 text-white">
        <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">
          OpenCrow AI Advisory
        </span>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
          Hire Pre-Vetted AI, MCP & GenAI Consultants
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Partner with OpenCrow AI MVPs for enterprise RAG architectures, multi-agent MCP workflows, private LLM deployment, and custom team AI workshops.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="cc-card space-y-4 p-6">
          <h2 className="cc-heading text-lg font-bold">AI Consulting & Workshop Capabilities</h2>
          {[
            'Production Multi-Agent & MCP Server Architecture Audits',
            'Enterprise Hybrid RAG, GraphRAG & Automated Evaluation Suites',
            'Private vLLM / GPU Cluster Serving & QLoRA Fine-Tuning',
            'Custom Hands-On Team AI Workshops & Red-Teaming Exercises',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#67F5DC]" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
            showToast('Consulting inquiry submitted!');
          }}
          className="cc-card space-y-3 p-6"
        >
          <h2 className="cc-heading text-lg font-bold">Request a Consultation</h2>
          {sent ? (
            <div className="rounded-[6px] bg-emerald-500/15 p-4 text-sm font-semibold text-emerald-400">
              Thank you! An OpenCrow Solutions Director will respond within 1 business day.
            </div>
          ) : (
            <>
              <input
                required
                placeholder="Company / Organization"
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <input
                required
                type="email"
                placeholder="Work Email"
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <textarea
                required
                rows={4}
                placeholder="Briefly describe your architecture or engineering goals..."
                className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#1E3159] dark:bg-[#091227]"
              />
              <button
                type="submit"
                className="w-full rounded-[6px] bg-[#0086DC] py-2.5 text-xs font-bold text-white"
              >
                Schedule Discovery Call
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => (
  <div className="mx-auto max-w-[1000px] px-4 py-8">
    <div className="cc-card p-6 sm:p-8">
      <span className="font-mono text-xs font-bold uppercase text-[#67F5DC]">About OpenCrow</span>
      <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
        See More. Solve Smarter.
      </h1>
      <p className="mt-4 text-sm leading-relaxed">
        OpenCrow is a global AI engineering community and knowledge-sharing platform built by working AI builders for AI engineers, researchers, and architects. OpenCrow brings together real-world AI project blueprints, hands-on AI workshops, live AI events on OpenCrow TV, Q&A forums, free AI ebooks, interview prep, AI certifications, and local AI chapters under one fast, developer-first roof.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Developer Members', val: '3.2M+' },
          { label: 'Technical Articles & Blogs', val: '45,000+' },
          { label: 'Global Chapters', val: '120+' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[6px] bg-slate-50 p-4 text-center dark:bg-[#091227]">
            <div className="text-2xl font-extrabold text-[#67F5DC]">{stat.val}</div>
            <div className="mt-1 text-xs cc-muted">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-slate-200 pt-6 dark:border-[#1D2951]">
        <h2 className="cc-heading mb-3 text-base font-bold">
          Rathinam & AIC RAISE Ecosystem Partners
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <RathinamGroupLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <AicRaiseLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <RathinamIncubatorLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <RathinamTechzoneLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <RathinamTechCampusLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <RathinamCollegeLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-slate-200 p-3 dark:border-[#1D2951] dark:bg-[#091227]">
            <StartupTnLogo />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const BrandGuidelinesPage: React.FC = () => (
  <div className="mx-auto max-w-[1100px] px-4 py-8">
    <div className="cc-card p-6 sm:p-8">
      <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#67F5DC]">
        <Palette className="h-4 w-4" /> Official Design System
      </div>
      <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
        OpenCrow Brand Guidelines
      </h1>
      <p className="cc-muted mt-2 text-sm">
        Voice, logo lockups, developer-first dark palette, and typography tokens powering OpenCrow.
      </p>

      {/* Logo Showcase */}
      <h2 className="cc-heading mt-8 mb-3 text-lg font-bold">Logo Lockups</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[6px] border border-[#1E3159] bg-[#091227] p-6 text-center">
          <img
            src="/opencrow-logo-dark.png"
            alt="OpenCrow Dark Theme Logo"
            className="mx-auto h-16 w-auto object-contain"
          />
          <div className="mt-3 text-xs text-slate-400">Primary Dark Header Lockup (#091227)</div>
        </div>
        <div className="rounded-[6px] border border-slate-200 bg-white p-6 text-center">
          <img
            src="/opencrow-logo-light.png"
            alt="OpenCrow Light Theme Logo"
            className="mx-auto h-16 w-auto object-contain"
          />
          <div className="mt-3 text-xs text-slate-600">Light Surface Lockup (#FFFFFF)</div>
        </div>
      </div>

      {/* Color Tokens */}
      <h2 className="cc-heading mt-8 mb-3 text-lg font-bold">Color Palette</h2>
      <div className="grid gap-3 sm:grid-cols-5">
        {[
          { name: 'Ground (--bodyBg)', hex: '#091227' },
          { name: 'Primary Blue', hex: '#0086DC' },
          { name: 'Logo Mint Accent', hex: '#67F5DC' },
          { name: 'OpenCrow Crimson', hex: '#D10B4B' },
          { name: 'Heading Tint', hex: '#BCDBFE' },
        ].map((c) => (
          <div key={c.hex} className="rounded-[6px] border border-slate-200 p-3 dark:border-[#1E3159]">
            <div className="h-12 w-full rounded" style={{ backgroundColor: c.hex }} />
            <div className="mt-2 text-xs font-bold cc-heading">{c.name}</div>
            <div className="font-mono text-[11px] cc-muted">{c.hex}</div>
          </div>
        ))}
      </div>

      {/* Voice & Tone */}
      <h2 className="cc-heading mt-8 mb-2 text-lg font-bold">Voice, Tone & Typography</h2>
      <p className="text-sm leading-relaxed cc-muted">
        <strong>Plus Jakarta Sans</strong> (600 headings, 400 body) paired with{' '}
        <strong>JetBrains Mono</strong> for code blocks and a standard <code>6px</code> border radius.
        Our editorial voice is plain, specific, peer-to-peer, and welcoming—critiquing code, never people.
      </p>
    </div>
  </div>
);

export const AdvertisePage: React.FC = () => (
  <div className="mx-auto max-w-[1000px] px-4 py-8">
    <div className="cc-card p-6 sm:p-8">
      <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#67F5DC]">
        <Megaphone className="h-4 w-4" /> Partner With OpenCrow
      </div>
      <h1 className="cc-heading mt-1 text-2xl font-extrabold sm:text-3xl">
        Reach Millions of Software & AI Engineers
      </h1>
      <p className="cc-muted mt-2 text-sm">
        Sponsored technical deep-dives, OpenCrow TV live webinars, newsletter placements, and developer hiring packages.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Sponsored Workshops', desc: 'Co-hosted 60-minute live coding broadcasts with lead capture.' },
          { title: 'Developer Job Boosts', desc: 'Featured placement in homepage feed and weekly job digest.' },
          { title: 'Technical Content Series', desc: 'Hands-on tutorials authored with our MVP editorial network.' },
        ].map((pkg) => (
          <div key={pkg.title} className="rounded-[6px] border border-slate-200 p-4 dark:border-[#1E3159]">
            <h3 className="cc-heading font-bold">{pkg.title}</h3>
            <p className="cc-muted mt-1 text-xs">{pkg.desc}</p>
          </div>
        ))}
      </div>
      <Link
        to="/contact"
        className="mt-6 inline-block rounded-[6px] bg-[#0086DC] px-5 py-2.5 text-xs font-bold text-white"
      >
        Contact Ad Sales →
      </Link>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const { showToast } = usePortal();
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-[800px] px-4 py-8">
      <div className="cc-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#67F5DC]">
          <Mail className="h-4 w-4" /> Contact OpenCrow
        </div>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold">Get in Touch</h1>
        <p className="cc-muted mt-1 text-xs">
          Editorial support, partnerships, advertising, or account inquiries.
        </p>

        {done ? (
          <div className="mt-6 rounded-[6px] bg-emerald-500/15 p-4 text-sm font-semibold text-emerald-400">
            Message received! Our community team will reply shortly.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
              showToast('Contact message sent!');
            }}
            className="mt-5 space-y-3"
          >
            <input
              required
              placeholder="Your Name"
              className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-[#1E3159] dark:bg-[#091227]"
            />
            <input
              required
              type="email"
              placeholder="Email Address"
              className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-[#1E3159] dark:bg-[#091227]"
            />
            <select className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-[#1E3159] dark:bg-[#091227]">
              <option>General Feedback</option>
              <option>Editorial / Author Support</option>
              <option>Advertising & Sponsorships</option>
              <option>Consulting Services</option>
            </select>
            <textarea
              required
              rows={4}
              placeholder="How can we help?"
              className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-[#1E3159] dark:bg-[#091227]"
            />
            <button
              type="submit"
              className="rounded-[6px] bg-[#0086DC] px-5 py-2.5 text-xs font-bold text-white"
            >
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const ReportBugPage: React.FC = () => {
  const { showToast } = usePortal();
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="mx-auto max-w-[800px] px-4 py-8">
      <div className="cc-card p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#F43F5E]">
          <Bug className="h-4 w-4" /> Issue Tracker
        </div>
        <h1 className="cc-heading mt-1 text-2xl font-extrabold">Report a Bug</h1>
        <p className="cc-muted mt-1 text-xs">
          Found a broken link, formatting glitch, or layout bug? Help us polish OpenCrow.
        </p>

        {submitted ? (
          <div className="mt-5 rounded-[6px] bg-emerald-500/15 p-4 text-sm font-semibold text-emerald-400">
            Bug report logged! Thank you for helping keep OpenCrow fast and reliable.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
              showToast('Bug report submitted!');
            }}
            className="mt-5 space-y-3"
          >
            <input
              required
              placeholder="Affected Page URL (e.g. /forums)"
              className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-[#1E3159] dark:bg-[#091227]"
            />
            <textarea
              required
              rows={4}
              placeholder="Steps to reproduce the issue..."
              className="w-full rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-[#1E3159] dark:bg-[#091227]"
            />
            <button
              type="submit"
              className="rounded-[6px] bg-[#D10B4B] px-5 py-2.5 text-xs font-bold text-white"
            >
              Submit Bug Report
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => (
  <div className="mx-auto max-w-[950px] px-4 py-8">
    <div className="cc-card space-y-4 p-6 sm:p-8 text-sm leading-relaxed">
      <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#67F5DC]">
        <Shield className="h-4 w-4" /> Legal & Compliance
      </div>
      <h1 className="cc-heading text-2xl font-extrabold">Privacy Policy</h1>
      <p className="cc-muted">
        OpenCrow respects developer privacy. We collect only the profile details you explicitly provide when creating articles, forum posts, or event registrations, and never sell personal developer data to third-party brokers.
      </p>
      <p className="cc-muted">
        Essential session state (such as theme preference and saved bookmarks) is stored locally in your browser. You may request account export or deletion anytime via our Contact page.
      </p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="mx-auto max-w-[950px] px-4 py-8">
    <div className="cc-card space-y-4 p-6 sm:p-8 text-sm leading-relaxed">
      <h1 className="cc-heading text-2xl font-extrabold">Terms of Use</h1>
      <p className="cc-muted">
        All technical articles, blogs, code snippets, and forum answers published on OpenCrow remain the intellectual property of their respective authors while granting OpenCrow a non-exclusive license to display and distribute them to the community.
      </p>
      <p className="cc-muted">
        Code samples provided across tutorials are intended for educational and reference use. Community members agree to uphold respectful, constructive peer-to-peer engineering discourse.
      </p>
    </div>
  </div>
);

export const FaqsPage: React.FC = () => (
  <div className="mx-auto max-w-[950px] px-4 py-8">
    <div className="cc-card p-6 sm:p-8">
      <h1 className="cc-heading mb-5 text-2xl font-extrabold">Frequently Asked Questions</h1>
      <div className="space-y-4 text-sm">
        {[
          {
            q: 'How do I publish an AI project or workshop recap on OpenCrow?',
            a: 'Click the "Contribute" button in the top navigation bar and choose Article, Blog, News, or Forum Q&A to publish your AI build immediately.',
          },
          {
            q: 'Are OpenCrow AI Workshops, Certifications, and Ebooks really free?',
            a: 'Yes! All AI project ebooks, interactive workshop tracks, AI skill challenges, and certification assessments are 100% free for community members.',
          },
          {
            q: 'How do I earn the OpenCrow AI MVP award?',
            a: 'MVPs are recognized annually based on consistent AI project blueprints, helpful forum answers, leading AI workshops, and chapter leadership.',
          },
        ].map((item) => (
          <div key={item.q} className="rounded-[6px] border border-slate-200 p-4 dark:border-[#1E3159]">
            <h2 className="cc-heading font-bold">{item.q}</h2>
            <p className="cc-muted mt-1 text-xs">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const SitemapPage: React.FC = () => (
  <div className="mx-auto max-w-[1200px] px-4 py-8">
    <div className="cc-card p-6 sm:p-8">
      <h1 className="cc-heading mb-6 text-2xl font-extrabold">OpenCrow Complete Sitemap</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[#67F5DC]">Primary Hubs</h2>
          <ul className="space-y-1.5 text-xs">
            {PRIMARY_NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-[#0086DC]">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[#67F5DC]">Community & Career</h2>
          <ul className="space-y-1.5 text-xs">
            {MORE_MENU_ITEMS.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="hover:text-[#0086DC]">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[#67F5DC]">Technologies</h2>
          <ul className="space-y-1.5 text-xs">
            {TECHNOLOGIES.map((t) => (
              <li key={t.slug}>
                <Link to={`/technologies/${t.slug}`} className="hover:text-[#0086DC]">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[#67F5DC]">Company & Policies</h2>
          <ul className="space-y-1.5 text-xs">
            {FOOTER_COLUMNS.flatMap((c) => c.links).map((l) => (
              <li key={l.to + l.label}>
                <Link to={l.to} className="hover:text-[#0086DC]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  </div>
);
