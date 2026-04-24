import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isMobile, isOpen, onClose, onToggle }) => {
  const { user } = useAuth();
  const handleNavClick = () => {
    if (isMobile) {
      onClose();
    }
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`} aria-hidden={isMobile ? !isOpen : false}>
      <div className="sidebar-header">
        <h2>CMS</h2>
        <button type="button" className="close-btn" onClick={onToggle}>Close</button>
      </div>

      <nav className="sidebar-nav">
        <ul>
          <li>
            <NavLink to="/" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="label">Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/advocates" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="label">Advocates</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/cases" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="label">Cases</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/tasks" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="label">Tasks</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/billing" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="label">Billing</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/calendar" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="label">Calendar</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user-summary">
          <strong>{user?.name}</strong>
          <span>{user?.email}</span>
        </div>
        <NavLink to="/settings" onClick={handleNavClick} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <span className="label">Settings</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
