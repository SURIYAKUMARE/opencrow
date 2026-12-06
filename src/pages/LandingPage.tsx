import { ArrowDown, ArrowRight, LayoutDashboard, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { dashboardPath, usePortal } from '../context/PortalContext';

const PARTNER_LOGOS = [
  { file: 'rathinam-group.png', name: 'Rathinam Group', width: 482, height: 414 },
  { file: 'rathinam-global-university.png', name: 'Rathinam Global University', width: 421, height: 237 },
  { file: 'rathinam-technical-campus.png', name: 'Rathinam Technical Campus', width: 717, height: 204 },
  { file: 'aic-raise.png', name: 'AIC RAISE', width: 512, height: 512 },
];

export function LandingPage() {
  const { user, theme, setThemeMode, loadingWorkspace, setAuthModalOpen, settings } = usePortal();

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
        {settings.announcement && <p className="oc-site-announcement">{settings.announcement}</p>}
        <section className="oc-home-hero" aria-labelledby="home-hero-heading">
          <div className="oc-home-hero-content">
            <h1 id="home-hero-heading">{settings.headline || <>Learn AI.<br /><span>Build together.</span></>}</h1>
            <p>{settings.description || 'Learn by building, take part in hackathons, and share what you discover with the OpenCrow community.'}</p>
            <div className="oc-home-hero-actions">
              {user ? (
                <Link className="oc-home-hero-primary" to={dashboardPath(user.role)}>
                  <LayoutDashboard size={18} aria-hidden="true" /> Open dashboard
                </Link>
              ) : (
                <>
                  <button className="oc-home-hero-primary" type="button" disabled={loadingWorkspace} onClick={() => setAuthModalOpen(true)}>
                    Sign in <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  <button className="oc-home-hero-secondary" type="button" disabled={loadingWorkspace}
                    onClick={() => setAuthModalOpen(true, 'register')}>Create account</button>
                </>
              )}
              <a className="oc-home-hero-secondary" href="#home-partners">Meet our partners <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <img className="oc-home-hero-art" src="/opencrow-landing-crimson.webp"
            alt="" width={1600} height={900} fetchPriority="high" />
        </section>

        <section id="home-partners" className="oc-home-partners" aria-labelledby="home-partners-heading">
          <h2 id="home-partners-heading">Ecosystem partners</h2>
          <ul className="oc-home-partner-logos">
            {PARTNER_LOGOS.map(({ file, name, width, height }) => (
              <li key={file}>
                <div className="oc-home-partner-logo"><img src={'/hero-logos/' + file} alt="" width={width} height={height} /></div>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer showLinks={Boolean(user)} />
    </div>
  );
}
