import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="oc-compact-footer">
      <span>© {new Date().getFullYear()} OpenCrow</span>
      <nav aria-label="Footer navigation">
        <Link to="/about">About</Link>
        <Link to="/sitemap">All resources</Link>
        <Link to="/contact">Help &amp; support</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
      </nav>
    </footer>
  );
}
