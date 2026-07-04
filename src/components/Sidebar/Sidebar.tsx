import { NavLink } from 'react-router-dom';

import { useTheme } from '../../context/ThemeContext';
import './Sidebar.css';

const menuItems = [
  { label: 'Campaign', icon: <img src="/marketing.png" />, path: '/campaign' },
];

interface SidebarProps {
  visible: boolean;
  onToggle: () => void;
}

function Sidebar({ visible, onToggle }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className={`sidebar ${visible ? 'sidebar-visible' : 'sidebar-hidden'}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-group">
          {/* Custom blue diagonal logo icon */}
          <div className="sidebar-logo-icon">
            <img src='/logo.png' />
          </div>
          <span className="sidebar-logo-text">Frontend Task</span>
        </div>
        <button className="sidebar-toggle-btn" title="Collapse Sidebar" onClick={onToggle}>
          <img src="/toggle-sidebar.png" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            <span className="sidebar-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer - User */}
      <div className="sidebar-footer">
        <div className="sidebar-user-card">
          <div className="sidebar-user-card-top">
            <div className="sidebar-user-avatar-wrapper">
              <img
                src="/profile-img-only.png"
                alt="John Doe"
                className="sidebar-user-avatar"
              />
              <span className="sidebar-user-status-dot"></span>
            </div>
            <div className="sidebar-user-meta">
              <span className="sidebar-user-name">John Doe</span>
              <span className="sidebar-user-role">Admin</span>
            </div>
            <button className="sidebar-logout-btn" title="Logout">
              <img src="/logout-square.png" />
            </button>
          </div>
          <div className="sidebar-user-email-row">
            <span className="email-label">Email</span>
            <span className="email-value">johndoe@gmail.com</span>
          </div>
        </div>

        {/* Theme Segment Switcher */}
        <div className="theme-switcher-pill">
          <button
            className={`theme-switcher-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => { if (theme !== 'light') toggleTheme(); }}
          >
            <img src="/sun.png" />
            <span>Light</span>
          </button>
          <button
            className={`theme-switcher-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => { if (theme !== 'dark') toggleTheme(); }}
          >
            <img src="/moon.png" />
            <span>Dark</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
