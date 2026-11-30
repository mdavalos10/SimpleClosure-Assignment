import { Aperture } from 'lucide-react';

export function Header() {
  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <a className="brand" href="/" aria-label="CineScope home">
          <Aperture aria-hidden="true" />
          <span>
            Cine<span className="brand-light">Scope</span>
            <span className="brand-dot">.</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#discover" className="nav-active">
            Discover
          </a>
          <a href="#about">About</a>
        </nav>
        <span className="header-note">A little discovery. A great movie.</span>
      </div>
    </header>
  );
}
