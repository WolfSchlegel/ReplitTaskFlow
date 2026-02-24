import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Layout from '../components/Layout';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Jane Doe', email: 'jane@example.com' },
    logout: vi.fn()
  })
}));

function renderWithRouter(ui) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('Layout', () => {
  it('renders the app name', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByText('TaskFlow')).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Tasks')).toBeInTheDocument();
    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.getByText('Archive')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('displays user name', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
  });

  it('displays user initials in avatar', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('has semantic HTML landmarks', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('complementary')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('has main navigation with aria-label', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
  });

  it('has notification button with aria-label', () => {
    renderWithRouter(<Layout />);
    expect(screen.getByRole('button', { name: /notifications/i })).toBeInTheDocument();
  });
});
