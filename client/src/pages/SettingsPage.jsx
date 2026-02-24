import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, Sun, Moon, LayoutDashboard, CheckSquare } from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('taskflow-theme') || 'light');
  const [defaultView, setDefaultView] = useState(() => localStorage.getItem('taskflow-default-view') || '/dashboard');

  useEffect(() => {
    localStorage.setItem('taskflow-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('taskflow-default-view', defaultView);
  }, [defaultView]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div role="main" aria-label="Settings page">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account and preferences</p>
      </div>

      <div className="card settings-section">
        <h3 id="profile-heading">Profile Information</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 0' }} aria-labelledby="profile-heading">
          <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '24px' }} role="img" aria-label={`Avatar for ${user?.name}`}>
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: 600 }}>{user?.name}</div>
            <div style={{ color: 'var(--gray-500)', fontSize: '14px' }}>{user?.email}</div>
          </div>
        </div>
      </div>

      <div className="card settings-section">
        <h3 id="appearance-heading">Appearance</h3>
        <div style={{ paddingTop: '12px' }} aria-labelledby="appearance-heading">
          <div className="form-group">
            <label htmlFor="theme-select">Theme</label>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button
                className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                aria-label="Light theme"
              >
                <Sun size={16} /> Light
              </button>
              <button
                className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                aria-label="Dark theme"
              >
                <Moon size={16} /> Dark
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card settings-section">
        <h3 id="preferences-heading">Preferences</h3>
        <div style={{ paddingTop: '12px' }} aria-labelledby="preferences-heading">
          <div className="form-group">
            <label htmlFor="default-view-select">Default View</label>
            <p className="helper" style={{ marginBottom: '8px' }}>Choose which page to show when you first log in</p>
            <select
              id="default-view-select"
              className="form-select"
              style={{ maxWidth: '300px' }}
              value={defaultView}
              onChange={e => setDefaultView(e.target.value)}
              aria-label="Default landing page"
            >
              <option value="/dashboard">Dashboard</option>
              <option value="/tasks">Tasks</option>
              <option value="/categories">Categories</option>
              <option value="/search">Search</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card settings-section">
        <h3 id="account-heading">Account Actions</h3>
        <div style={{ paddingTop: '12px' }} aria-labelledby="account-heading">
          <button className="btn btn-danger" onClick={handleLogout} aria-label="Sign out of your account">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
