import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';
import { LANDING_NAV_LINKS } from '../constants/siteContent';
import { HOME_BY_ROLE } from '../constants';
import '../styles/components/Navbar.css';

/** Sticky header for the public landing page with a mobile menu toggle. */
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useAuth();

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        {/* "#top" is a built-in fragment: browsers scroll to the top of the page */}
        <a href="#top" className="navbar__brand" onClick={closeMenu} aria-label="VICTOX MEDIA home">
          <BrandLogo />
        </a>

        <button
          type="button"
          className="navbar__toggle btn btn--ghost btn--icon"
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} label={isMenuOpen ? 'Close menu' : 'Open menu'} />
        </button>

        <nav
          id="primary-navigation"
          className={`navbar__nav ${isMenuOpen ? 'navbar__nav--open' : ''}`}
          aria-label="Main"
        >
          <ul className="navbar__links">
            {LANDING_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="navbar__link" onClick={closeMenu}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="navbar__actions">
            {user ? (
              <Link to={HOME_BY_ROLE[user.role]} className="btn btn--dark">
                Open CRM
              </Link>
            ) : (
              <Link to="/login" className="btn btn--secondary">
                Team Login
              </Link>
            )}
            <a href="#contact" className="btn btn--primary" onClick={closeMenu}>
              Get a Free Quote
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
