import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => ({
    user: null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    loginAsGuest: vi.fn(),
    logout: vi.fn(),
    completeOnboarding: vi.fn()
  })
}));

import App from '../App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders without crashing', () => {
    render(<App />);
    expect(document.querySelector('#root') || document.body).toBeTruthy();
  });

  it('redirects to login when not authenticated', () => {
    render(<App />);
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });

  it('initializes theme from localStorage', () => {
    localStorage.setItem('taskflow-theme', 'dark');
    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
