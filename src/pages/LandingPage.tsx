import { ArrowRight, ArrowUpRight, BookOpen, Box, Code2, LayoutDashboard, LogIn, MessagesSquare, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { dashboardPath, usePortal } from '../context/PortalContext';

const PARTNER_LOGOS = [
  { file: 'rathinam-group.png', name: 'Rathinam Group', width: 482, height: 414 },
  { file: 'rathinam-global-university.png', name: 'Rathinam Global University', width: 421, height: 237 },
  { file: 'rathinam-technical-campus.png', name: 'Rathinam Technical Campus', width: 717, height: 204 },
  { file: 'aic-raise.png', name: 'AIC RAISE', width: 512, height: 512 },
];

const EXPLORE_LINKS = [
  { title: 'AI projects', description: 'Explore technical guides and see how projects are built.', to: '/articles', icon: Code2, tone: 'blue' },
  { title: 'Learning tracks', description: 'Find guided paths for developing your AI skills.', to: '/learn', icon: BookOpen, tone: 'indigo' },
  { title: 'Discussions', description: 'Ask a question or share what you’ve learned.', to: '/forums', icon: MessagesSquare, tone: 'teal' },
];

export function LandingPage({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { user, loadingWorkspace, setAuthModalOpen } = usePortal();

  return (
    <div className="oc-landing">
      <header className="oc-landing-header">
        <Link to="/" aria-label="OpenCrow home" className="oc-landing-brand">
          <img src="/hero-logos/opencrow.png" alt="OpenCrow. See More. Solve Smarter." width={1024} height={576} />
        </Link>
        <nav aria-label="Landing navigation">
          <Link to="/about">About</Link>
          <button type="button" className="oc-search-trigger" onClick={onOpenSearch} aria-label="Open search" aria-haspopup="dialog">
            <Search size={18} aria-hidden="true" /><span>Search</span>
          </button>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1} className="oc-landing-main oc-workspace-page">
        <section className="oc-home-hero" aria-labelledby="home-hero-heading">
          <img className="oc-home-hero-art" src="/opencrow-landing-crow.webp" alt=""
            width={1536} height={1024} fetchPriority="high" />
          <div className="oc-home-hero-content">
            <h1 id="home-hero-heading">Learn AI.<br /> <span>Build together.</span></h1>
            <p>Explore AI projects, build your skills, and exchange ideas with the OpenCrow community.</p>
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
              <Link className="oc-home-hero-secondary" to="/technologies"><Box size={18} aria-hidden="true" /> Browse technologies</Link>
            </div>
          </div>
        </section>

        <section className="oc-home-partners" aria-labelledby="home-partners-heading">
          <h2 id="home-partners-heading">Ecosystem partners</h2>
          <ul className="oc-home-partner-logos">
            {PARTNER_LOGOS.map(({ file, name, width, height }) => (
              <li key={file}><img src={'/hero-logos/' + file} alt={name} width={width} height={height} /></li>
            ))}
          </ul>
        </section>

        <section className="oc-landing-explore" aria-labelledby="landing-explore-heading">
          <h2 id="landing-explore-heading">Explore OpenCrow</h2>
          <ul className="oc-landing-explore-grid">
            {EXPLORE_LINKS.map(({ title, description, to, icon: Icon, tone }) => (
              <li key={to}>
                <Link to={to}>
                  <span className={'oc-landing-link-icon oc-tone-' + tone}><Icon size={20} aria-hidden="true" /></span>
                  <span className="oc-landing-link-copy"><strong>{title}</strong><span>{description}</span></span>
                  <ArrowUpRight className="oc-landing-link-arrow" size={17} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
