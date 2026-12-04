import { PageHeading } from '../components/PageHeading';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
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
  const { submitInquiry } = usePortal();
  const [sent, setSent] = useState(false);

  return (
    <div className="oc-workspace-page">
      <PageHeading
        title="AI consulting"
        description="Connect with OpenCrow consultants for production AI systems and custom team workshops."
      />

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
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brandMint)]" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setSent(await submitInquiry({
              category: 'consulting', subject: String(data.get('company')),
              email: String(data.get('email')), message: String(data.get('message')),
            }));
          }}
          className="cc-card space-y-3 p-6"
        >
          <h2 className="cc-heading text-lg font-bold">Request a Consultation</h2>
          {sent ? (
            <div className="rounded-lg bg-emerald-500/15 p-4 text-sm font-semibold text-[var(--brandMint)]">
              Consulting request received.
            </div>
          ) : (
            <>
              <input
                required
                name="company"
                placeholder="Company / Organization"
                className="w-full oc-field px-3 py-2 text-xs"
              />
              <input
                required
                type="email"
                name="email"
                placeholder="Work Email"
                className="w-full oc-field px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={4}
                name="message"
                placeholder="Briefly describe your architecture or engineering goals..."
                className="w-full oc-field px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[var(--mainBlue)] py-2.5 text-xs font-bold text-white"
              >
                Send consultation request
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="About OpenCrow" description="See More. Solve Smarter." />
    <div className="cc-card p-6 sm:p-8">
      <p className="mt-4 text-sm leading-relaxed">
        OpenCrow is a global AI engineering community and knowledge-sharing platform built by working AI builders for AI engineers, researchers, and architects. OpenCrow brings together real-world AI project blueprints, hands-on AI workshops, live AI events on OpenCrow TV, Q&A forums, free AI ebooks, interview prep, AI certifications, and local AI chapters under one fast, developer-first roof.
      </p>
      <div className="mt-8 border-t border-[var(--borderColor)] pt-6 dark:border-[#1D2951]">
        <h2 className="cc-heading mb-3 text-base font-bold">
          Rathinam & AIC RAISE Ecosystem Partners
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <RathinamGroupLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <AicRaiseLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <RathinamIncubatorLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <RathinamTechzoneLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <RathinamTechCampusLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <RathinamCollegeLogo />
          </div>
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--borderColor)] p-3 dark:border-[#1D2951]">
            <StartupTnLogo />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const BrandGuidelinesPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="Brand guidelines" description="Logo lockups, interface colors, and typography for OpenCrow." />
    <div className="cc-card p-6 sm:p-8">
      {/* Logo Showcase */}
      <h2 className="cc-heading mb-3 text-lg font-bold">Logo lockups</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#1E3159] bg-[#091227] p-6 text-center">
          <img
            src="/opencrow-logo-dark.png"
            alt="OpenCrow Dark Theme Logo"
            className="mx-auto h-16 w-auto object-contain"
          />
          <div className="mt-3 text-xs text-slate-400">Primary Dark Header Lockup (#091227)</div>
        </div>
        <div className="rounded-lg border border-[var(--borderColor)] bg-white p-6 text-center">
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
          { name: 'Workspace background', hex: '#F4F6FA' },
          { name: 'Panel surface', hex: '#FFFFFF' },
          { name: 'Panel border', hex: '#DFE6EF' },
          { name: 'Primary blue', hex: '#1D56BB' },
          { name: 'Heading ink', hex: '#11213A' },
        ].map((c) => (
          <div key={c.hex} className="rounded-lg border border-[var(--borderColor)] p-3">
            <div className="h-12 w-full rounded border border-[var(--borderColor)]" style={{ backgroundColor: c.hex }} />
            <div className="mt-2 text-xs font-bold cc-heading">{c.name}</div>
            <div className="font-mono text-[11px] cc-muted">{c.hex}</div>
          </div>
        ))}
      </div>

      {/* Voice & Tone */}
      <h2 className="cc-heading mt-8 mb-2 text-lg font-bold">Voice, Tone & Typography</h2>
      <p className="text-sm leading-relaxed cc-muted">
        <strong>Inter</strong> for interface text and <strong>JetBrains Mono</strong> for code blocks.
        Panels use a <code>12px</code> radius, and controls use an <code>8px</code> radius.
        Our editorial voice is plain, specific, peer-to-peer, and welcoming—critiquing code, never people.
      </p>
    </div>
  </div>
);

export const AdvertisePage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="Advertise with OpenCrow" description="Ask about sponsorships, workshops, and hiring opportunities." />
    <div className="cc-card p-6 sm:p-8">
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { title: 'Sponsored Workshops', desc: 'Co-hosted 60-minute live coding broadcasts with lead capture.' },
          { title: 'Developer Job Boosts', desc: 'Featured placement in homepage feed and weekly job digest.' },
          { title: 'Technical Content Series', desc: 'Hands-on tutorials authored with our MVP editorial network.' },
        ].map((pkg) => (
          <div key={pkg.title} className="rounded-lg border border-[var(--borderColor)] p-4">
            <h3 className="cc-heading font-bold">{pkg.title}</h3>
            <p className="cc-muted mt-1 text-xs">{pkg.desc}</p>
          </div>
        ))}
      </div>
      <Link
        to="/contact"
        className="mt-6 inline-block rounded-lg bg-[var(--mainBlue)] px-5 py-2.5 text-xs font-bold text-white"
      >
        Contact Ad Sales →
      </Link>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  const { submitInquiry } = usePortal();
  const [done, setDone] = useState(false);

  return (
    <div className="oc-workspace-page oc-workspace-page-narrow">
      <PageHeading title="Contact OpenCrow" description="Get help with editorial support, partnerships, advertising, or your account." />
      <div className="cc-card p-6 sm:p-8">
        {done ? (
          <div className="mt-6 rounded-lg bg-emerald-500/15 p-4 text-sm font-semibold text-[var(--brandMint)]">
            Message received.
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setDone(await submitInquiry({
                category: 'contact', subject: String(data.get('category')),
                email: String(data.get('email')),
                message: String(data.get('name')) + '\n\n' + String(data.get('message')),
              }));
            }}
            className="mt-5 space-y-3"
          >
            <input
              required
              name="name"
              placeholder="Your Name"
              className="w-full oc-field px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              name="email"
              placeholder="Email Address"
              className="w-full oc-field px-3 py-2 text-sm"
            />
            <select name="category" aria-label="Inquiry type" className="w-full oc-field px-3 py-2 text-sm">
              <option>General Feedback</option>
              <option>Editorial / Author Support</option>
              <option>Advertising & Sponsorships</option>
              <option>Consulting Services</option>
            </select>
            <textarea
              required
              rows={4}
              name="message"
              placeholder="How can we help?"
              className="w-full oc-field px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--mainBlue)] px-5 py-2.5 text-xs font-bold text-white"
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
  const { submitInquiry } = usePortal();
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="oc-workspace-page oc-workspace-page-narrow">
      <PageHeading title="Report a bug" description="Tell us about a broken link, formatting issue, or layout problem." />
      <div className="cc-card p-6 sm:p-8">
        {submitted ? (
          <div className="mt-5 rounded-lg bg-emerald-500/15 p-4 text-sm font-semibold text-[var(--brandMint)]">
            Bug report logged! Thank you for helping keep OpenCrow fast and reliable.
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setSubmitted(await submitInquiry({
                category: 'bug', subject: String(data.get('page')), email: '',
                message: String(data.get('steps')),
              }));
            }}
            className="mt-5 space-y-3"
          >
            <input
              required
              name="page"
              placeholder="Affected Page URL (e.g. /forums)"
              className="w-full oc-field px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={4}
              name="steps"
              placeholder="Steps to reproduce the issue..."
              className="w-full oc-field px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#D10B4B] px-5 py-2.5 text-xs font-bold text-white"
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
  <div className="oc-workspace-page oc-workspace-page-narrow">
    <PageHeading title="Privacy policy" />
    <div className="cc-card space-y-4 p-6 sm:p-8 text-sm leading-relaxed">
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
  <div className="oc-workspace-page oc-workspace-page-narrow">
    <PageHeading title="Terms of use" />
    <div className="cc-card space-y-4 p-6 sm:p-8 text-sm leading-relaxed">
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
  <div className="oc-workspace-page oc-workspace-page-narrow">
    <PageHeading title="Frequently asked questions" />
    <div className="cc-card p-6 sm:p-8">
      <div className="space-y-4 text-sm">
        {[
          {
            q: 'How do I publish an AI project or workshop recap on OpenCrow?',
            a: 'Click the"Contribute" button in the top navigation bar and choose Article, Blog, News, or Forum Q&A to publish your AI build immediately.',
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
          <div key={item.q} className="rounded-lg border border-[var(--borderColor)] p-4">
            <h2 className="cc-heading font-bold">{item.q}</h2>
            <p className="cc-muted mt-1 text-xs">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const SitemapPage: React.FC = () => (
  <div className="oc-workspace-page">
    <PageHeading title="All resources" />
    <div className="cc-card p-6 sm:p-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[var(--brandMint)]">Primary Hubs</h2>
          <ul className="space-y-1.5 text-xs">
            {PRIMARY_NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:text-[var(--oc-accent)]">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[var(--brandMint)]">Community & Career</h2>
          <ul className="space-y-1.5 text-xs">
            {MORE_MENU_ITEMS.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="hover:text-[var(--oc-accent)]">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[var(--brandMint)]">Technologies</h2>
          <ul className="space-y-1.5 text-xs">
            {TECHNOLOGIES.map((t) => (
              <li key={t.slug}>
                <Link to={`/technologies/${t.slug}`} className="hover:text-[var(--oc-accent)]">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="cc-heading mb-2 text-xs font-bold uppercase text-[var(--brandMint)]">Company & Policies</h2>
          <ul className="space-y-1.5 text-xs">
            {FOOTER_COLUMNS.flatMap((c) => c.links).map((l) => (
              <li key={l.to + l.label}>
                <Link to={l.to} className="hover:text-[var(--oc-accent)]">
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
