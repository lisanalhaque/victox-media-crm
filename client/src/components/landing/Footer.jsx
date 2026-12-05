import { Link } from 'react-router-dom';
import BrandLogo from '../BrandLogo';
import { LANDING_NAV_LINKS } from '../../constants/siteContent';
import '../../styles/components/Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <BrandLogo light />
          <p className="footer__tagline">Digital marketing that turns clicks into clients.</p>
        </div>

        <nav aria-label="Footer">
          <ul className="footer__links">
            {LANDING_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a className="footer__link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link className="footer__link" to="/login">
                Team Login
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="footer__copy">&copy; {year} VICTOX MEDIA. All rights reserved.</p>
    </footer>
  );
}
