import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import './Sidebar.css';

const navItems = [
  { label: 'Cover Letter', to: '/' },
  { label: 'Template Options', to: '/template' },
  { label: 'CV', to: '/cv' },
];

export default function Sidebar() {
  const { theme, toggle } = useTheme();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">
          <img src="/StandOutCV-NOTEXT-NOBG.png" alt="lOGO" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }: { isActive: boolean }) =>
              `sidebar-nav-item${isActive ? ' active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}

        {/* Theme toggle as nav item */}
        <div
          className="sidebar-nav-item theme-toggle"
          onClick={toggle}
          role="switch"
          aria-checked={theme === 'dark'}
        >
          <span className="theme-toggle-label">{theme === 'light' ? '☀︎' : '☽'}</span>
          <div className={`theme-toggle-track${theme === 'dark' ? ' dark' : ''}`}>
            <div className="theme-toggle-thumb" />
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <span className="sidebar-footer-text">Stand Out CV</span>
      </div>
    </aside>
  );
}