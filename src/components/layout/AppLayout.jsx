import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import SchemaSidebar from './SchemaSidebar';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../contexts/AuthContext';

const AppLayout = ({ children }) => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 768);
  const { currentTheme, currentAccent } = useTheme();
  const { user, logout } = useAuth();

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');

    const handleViewportChange = (event) => {
      const nextIsMobile = event.matches;
      setIsMobile(nextIsMobile);
      setSidebarOpen(!nextIsMobile);
    };

    handleViewportChange(mediaQuery);

    mediaQuery.addEventListener('change', handleViewportChange);
    return () => mediaQuery.removeEventListener('change', handleViewportChange);
  }, []);

  return (
    <div
      className="app-layout"
      style={{
        '--theme-bg': currentTheme?.bg,
        '--theme-text': currentTheme?.text,
        '--accent-color': currentAccent?.color
      }}
    >
      {isMobile && sidebarOpen ? <button type="button" className="sidebar-backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} /> : null}
      <Sidebar
        isMobile={isMobile}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <header className="top-bar">
          <button type="button" className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            Menu
          </button>
          <div className="top-bar-content">
            <h1>MAUREEN AND CO-ADVOCATES COMPANY LTD</h1>
          </div>
          <div className="top-bar-user">
            <div>
              <p className="user-name">{user?.name}</p>
              <p className="user-role">{user?.role}</p>
            </div>
            <button type="button" className="btn btn-secondary btn-compact" onClick={logout}>
              Logout
            </button>
          </div>
        </header>
        <div className="content-wrapper">
          <main className="page-content">{children}</main>
          <SchemaSidebar />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
