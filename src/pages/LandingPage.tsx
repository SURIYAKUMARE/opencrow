import { ArrowDown, ArrowRight, BookOpen, BriefcaseBusiness, Code2, Moon, Sun, Trophy } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { PartnerLogos, PartnerLogoStrip } from '../components/PartnerLogos';
import { dashboardPath, usePortal } from '../context/PortalContext';

const workspaceFeatures = [
  { title: 'Practice and track progress', detail: 'Solve multi-language coding and SQL exercises, take topic MCQs, and track your scores.', icon: Code2 },
  { title: 'Company preparation', detail: 'Work through curated coding, SQL, and AI interview Q&A tracks by company and topic.', icon: BriefcaseBusiness },
  { title: 'Find learning resources', detail: 'Browse AI books, topic study notes, video lessons, and open GitHub projects.', icon: BookOpen },
  { title: 'Career & programs', detail: 'Build a clean printable resume, discover AI jobs, and join hackathons & workshops.', icon: Trophy },
];

export function LandingPage() {
  const { user, theme, setThemeMode, loadingWorkspace, setAuthModalOpen, settings } = usePortal();
  if (user) return <Navigate to={dashboardPath(user.role)} replace />;

  return (
    <div className="oc-landing">
      <header className="oc-landing-header">
        <div className="oc-landing-brand">
          <img src="/hero-logos/rathinam-opencrow.png" alt="Rathinam and OpenCrow" width={1600} height={900} />
        </div>
        <button className="oc-icon-button oc-landing-theme" type="button"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={() => setThemeMode(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
        </button>
      </header>
      <main id="main-content" tabIndex={-1} className="oc-landing-main oc-workspace-page">
        <PartnerLogoStrip />
        {settings.announcement && <p className="oc-site-announcement">{settings.announcement}</p>}
        <section className="oc-home-hero" aria-labelledby="home-hero-heading">
          <div className="oc-home-hero-content">
            <h1 id="home-hero-heading">{settings.headline || <>Learn AI.<br /><span>Build together.</span></>}</h1>
            <p>{settings.description || 'Learn by building, take part in hackathons, and share what you discover with the OpenCrow community.'}</p>
            <div className="oc-home-hero-actions">
              <button className="oc-home-hero-primary" type="button" disabled={loadingWorkspace} onClick={() => setAuthModalOpen(true)}>
                Sign in <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button className="oc-home-hero-secondary" type="button" disabled={loadingWorkspace}
                onClick={() => setAuthModalOpen(true, 'register')}>Create account</button>
              <a className="oc-home-hero-secondary" href="#home-partners">Meet our partners <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <img className="oc-home-hero-art" src="/opencrow-landing-crimson.webp"
            alt="" width={1600} height={900} {...({ fetchpriority: 'high' } as Record<string, string>)} />
        </section>

        <section className="mt-8" aria-labelledby="home-workspace-heading">
          <h2 id="home-workspace-heading" className="cc-heading mb-4 text-xl font-bold">Inside OpenCrow</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {workspaceFeatures.map(({ title, detail, icon: Icon }) => <li className="cc-card flex min-w-0 flex-col items-start gap-3 p-5" key={title}>
              <div className="oc-session-icon"><Icon size={20} aria-hidden="true" /></div>
              <div><h3 className="cc-heading font-semibold">{title}</h3><p className="cc-muted mt-1 text-sm leading-relaxed">{detail}</p></div>
            </li>)}
          </ul>
        </section>

        <section id="home-partners" className="oc-home-partners" aria-labelledby="home-partners-heading">
          <h2 id="home-partners-heading">Ecosystem partners</h2>
          <PartnerLogos />
        </section>
      </main>
      <Footer showLinks={false} />
    </div>
  );
}
