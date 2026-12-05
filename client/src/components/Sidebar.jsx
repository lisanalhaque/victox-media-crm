import { NavLink } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';
import { NAV_ITEMS } from '../constants';
import '../styles/components/Sidebar.css';

/**
 * App navigation. Shows only the links the current role may use.
 * On mobile it slides in over the page; on desktop it is always visible.
 */
export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <>
      {/* Dark overlay behind the drawer on mobile; clicking it closes the menu */}
      {isOpen && <div className="sidebar__overlay" onClick={onClose} aria-hidden="true" />}

      <aside id="app-sidebar" className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <BrandLogo light />
        </div>

        <nav className="sidebar__nav" aria-label="App">
          <ul className="sidebar__list">
            {visibleItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <span className="sidebar__avatar" aria-hidden="true">
              {user.name.charAt(0)}
            </span>
            <div>
              <p className="sidebar__user-name">{user.name}</p>
              <p className="sidebar__user-role">{user.role === 'admin' ? 'Admin' : 'Marketing Executive'}</p>
            </div>
          </div>
          <button type="button" className="sidebar__link sidebar__logout" onClick={logout}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
