import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import MobileHeader from '../MobileHeader';
import { useAuth } from '../../contexts/AuthContext';

// Mock AuthContext
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

// Mock useNavigate while preserving Link and MemoryRouter
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('MobileHeader Component', () => {
  const mockOnSearch = vi.fn();
  const mockLogout = vi.fn();
  const mockIsAdmin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAdmin.mockReturnValue(false);

    // Default: unauthenticated state
    useAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });
  });

  const renderMobileHeader = () => {
    return render(
      <MemoryRouter>
        <MobileHeader onSearch={mockOnSearch} />
      </MemoryRouter>
    );
  };

  it('renders the logo and search controls', () => {
    renderMobileHeader();

    expect(screen.getByAltText('Collectaflix Logo')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search movies and shows...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('renders Login link and hides user info when unauthenticated', () => {
    renderMobileHeader();

    const loginLink = screen.getByRole('link', { name: /login/i });
    expect(loginLink).toBeInTheDocument();
    expect(loginLink).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: /logout/i })).not.toBeInTheDocument();
  });

  it('renders user info and handles logout when authenticated', () => {
    useAuth.mockReturnValue({
      user: { username: 'mobileFan' },
      isAuthenticated: true,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });

    renderMobileHeader();

    expect(screen.getByText(/mobileFan/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /login/i })).not.toBeInTheDocument();

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    fireEvent.click(logoutButton);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows Admin badge only when isAdmin() returns true', () => {
    mockIsAdmin.mockReturnValue(true);
    useAuth.mockReturnValue({
      user: { username: 'adminUser' },
      isAuthenticated: true,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });

    renderMobileHeader();

    expect(screen.getByText('Admin', { selector: '.admin-badge' })).toBeInTheDocument();
  });

  it('hides Admin badge when isAdmin() returns false', () => {
    mockIsAdmin.mockReturnValue(false);
    useAuth.mockReturnValue({
      user: { username: 'regularUser' },
      isAuthenticated: true,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });

    renderMobileHeader();

    expect(screen.queryByText('Admin', { selector: '.admin-badge' })).not.toBeInTheDocument();
  });

  it('calls onSearch when clicking Search button with non-empty query', () => {
    renderMobileHeader();

    const searchInput = screen.getByPlaceholderText('Search movies and shows...');
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'Dune' } });
    fireEvent.click(searchButton);

    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('Dune');
  });

  it('calls onSearch when pressing Enter in the search input', () => {
    renderMobileHeader();

    const searchInput = screen.getByPlaceholderText('Search movies and shows...');

    fireEvent.change(searchInput, { target: { value: 'Blade Runner' } });
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('Blade Runner');
  });

  it('does not call onSearch when search query is empty or whitespace', () => {
    renderMobileHeader();

    const searchInput = screen.getByPlaceholderText('Search movies and shows...');
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: '   ' } });
    fireEvent.click(searchButton);
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    expect(mockOnSearch).not.toHaveBeenCalled();
  });
});