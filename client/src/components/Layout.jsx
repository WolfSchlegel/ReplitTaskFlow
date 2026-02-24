import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, CheckSquare, FolderTree, Search, Archive, Settings, Bell, ListTodo } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <div className="app-layout">
      <header className="topbar" role="banner">
        <div className="topbar-logo" aria-label="TaskFlow">
          <ListTodo size={24} aria-hidden="true" />
          TaskFlow
        </div>
        <div className="topbar-right">
          <button className="notification-btn" aria-label="Notifications (3 unread)">
            <Bell size={20} aria-hidden="true" />
            <span className="notification-badge" aria-hidden="true">3</span>
          </button>
          <div className="topbar-user" aria-label={`Signed in as ${user?.name}`}>
            <div className="avatar" role="img" aria-label={`Avatar for ${user?.name}`}>{initials}</div>
            <span>{user?.name}</span>
          </div>
        </div>
      </header>

      <aside className="sidebar" role="complementary">
        <nav className="sidebar-nav" aria-label="Main navigation">
          <NavLink to="/dashboard" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`} aria-current={({isActive}) => isActive ? 'page' : undefined}>
            <LayoutDashboard size={18} aria-hidden="true" /> Dashboard
          </NavLink>
          <NavLink to="/tasks" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <CheckSquare size={18} aria-hidden="true" /> Tasks
          </NavLink>
          <NavLink to="/categories" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <FolderTree size={18} aria-hidden="true" /> Categories
          </NavLink>
          <NavLink to="/search" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Search size={18} aria-hidden="true" /> Search
          </NavLink>
          <NavLink to="/archive" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Archive size={18} aria-hidden="true" /> Archive
          </NavLink>
          <NavLink to="/settings" className={({isActive}) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Settings size={18} aria-hidden="true" /> Settings
          </NavLink>
        </nav>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
