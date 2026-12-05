import { Suspense, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Icon from './Icon';
import BrandLogo from './BrandLogo';
import Loader from './Loader';
import '../styles/components/AppLayout.css';

/**
 * Shell for every logged-in page: sidebar + mobile top bar + the page itself (<Outlet />).
 */
export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Close the mobile menu with the Escape key
  useEffect(() => {
    if (!isSidebarOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsSidebarOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className="app-layout">
      <a className="skip-link" href="#app-main">
        Skip to content
      </a>
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="app-layout__body">
        <header className="app-layout__topbar">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            aria-expanded={isSidebarOpen}
            aria-controls="app-sidebar"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Icon name="menu" label="Open navigation" />
          </button>
          <BrandLogo />
        </header>

        <main id="app-main" className="app-layout__main">
          {/* Only the page area shows a loader while a lazy page downloads */}
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
