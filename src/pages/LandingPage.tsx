import { ArrowRight, LayoutDashboard, LogIn } from 'lucide-react';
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
  const { user, loadingWorkspace, setAuthModalOpen, settings } = usePortal();

  return (
    <div className="oc-landing">
      <header className="oc-landing-header">
        <div className="oc-landing-brand">
          <img src="/hero-logos/opencrow.png" alt="OpenCrow. See More. Solve Smarter." width={1024} height={576} />
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="oc-landing-main oc-workspace-page">
        {settings.announcement && <p className="oc-site-announcement">{settings.announcement}</p>}
        <section className="oc-home-hero" aria-labelledby="home-hero-heading">
          <div className="oc-home-hero-content">
            <h1 id="home-hero-heading">{settings.headline || <>Learn AI.<br /> <span>Build together.</span></>}</h1>
            <p>{settings.description || 'Sign in to access AI projects, learning resources, and community discussions.'}</p>
            <div className="oc-home-hero-actions">
              {user ? (
                <Link className="oc-home-hero-primary" to={dashboardPath(user.role)}>
                  <LayoutDashboard size={18} aria-hidden="true" /> Open dashboard
                </Link>
              ) : (
                <button className="oc-home-hero-primary" type="button" disabled={loadingWorkspace} onClick={() => setAuthModalOpen(true)}>
                  <LogIn size={18} aria-hidden="true" /> Sign in <ArrowRight size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <img className="oc-home-hero-art" src="/opencrow-landing-ai.jpg"
            alt="A robotic hand and a human hand reach toward a glowing AI symbol."
            width={1600} height={900} />
        </section>

        <section className="oc-home-partners" aria-labelledby="home-partners-heading">
          <h2 id="home-partners-heading">Ecosystem partners</h2>
          <ul className="oc-home-partner-logos">
            {PARTNER_LOGOS.map(({ file, name, width, height }) => (
              <li key={file}><img src={'/hero-logos/' + file} alt={name} width={width} height={height} /></li>
            ))}
          </ul>
        </section>
      </main>
      <Footer showLinks={Boolean(user)} />
    </div>
  );
}
