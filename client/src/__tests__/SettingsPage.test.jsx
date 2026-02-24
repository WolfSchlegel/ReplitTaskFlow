import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SettingsPage from '../pages/SettingsPage';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Test User', email: 'test@example.com' },
    logout: vi.fn()
  })
}));

function renderWithRouter(ui) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders profile information', () => {
    renderWithRouter(<SettingsPage />);
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('renders settings heading', () => {
    renderWithRouter(<SettingsPage />);
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('renders theme toggle buttons', () => {
    renderWithRouter(<SettingsPage />);
    expect(screen.getByRole('button', { name: /light theme/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /dark theme/i })).toBeInTheDocument();
  });

  it('switches theme to dark mode', () => {
    renderWithRouter(<SettingsPage />);
    const darkBtn = screen.getByRole('button', { name: /dark theme/i });
    fireEvent.click(darkBtn);
    expect(localStorage.getItem('taskflow-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('switches theme back to light mode', () => {
    renderWithRouter(<SettingsPage />);
    const darkBtn = screen.getByRole('button', { name: /dark theme/i });
    const lightBtn = screen.getByRole('button', { name: /light theme/i });
    fireEvent.click(darkBtn);
    fireEvent.click(lightBtn);
    expect(localStorage.getItem('taskflow-theme')).toBe('light');
  });

  it('renders default view preference', () => {
    renderWithRouter(<SettingsPage />);
    expect(screen.getByLabelText(/default landing page/i)).toBeInTheDocument();
  });

  it('changes default view preference', () => {
    renderWithRouter(<SettingsPage />);
    const select = screen.getByLabelText(/default landing page/i);
    fireEvent.change(select, { target: { value: '/tasks' } });
    expect(localStorage.getItem('taskflow-default-view')).toBe('/tasks');
  });

  it('renders sign out button', () => {
    renderWithRouter(<SettingsPage />);
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });

  it('has accessible sections with headings', () => {
    renderWithRouter(<SettingsPage />);
    expect(screen.getByText('Profile Information')).toBeInTheDocument();
    expect(screen.getByText('Appearance')).toBeInTheDocument();
    expect(screen.getByText('Preferences')).toBeInTheDocument();
    expect(screen.getByText('Account Actions')).toBeInTheDocument();
  });
});
