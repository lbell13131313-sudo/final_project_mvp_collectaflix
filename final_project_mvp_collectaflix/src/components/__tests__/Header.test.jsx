import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Header from '../Header';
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

describe('Header Component', () => {
  const mockOnSearch = vi.fn();
  const mockLogout = vi.fn();
  const mockIsAdmin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAdmin.mockReturnValue(false);

    // Default: unauthenticated user
    useAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });
  });

  const renderHeader = (initialRoute = '/') => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Header onSearch={mockOnSearch} />
      </MemoryRouter>
    );
  };

  it('renders logo and main navigation links', () => {
    renderHeader();

    expect(screen.getByAltText('Collectaflix Logo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explore/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /collection/i })).toHaveAttribute('href', '/collection');
    expect(screen.getByRole('link', { name: /wantlist/i })).toHaveAttribute('href', '/wantlist');
    expect(screen.getByRole('link', { name: /cart/i })).toHaveAttribute('href', '/cart');
  });

  it('renders Login link and hides user info when unauthenticated', () => {
    renderHeader();

    const loginLink = screen.getByRole('link', { name: /login/i });
    expect(loginLink).toBeInTheDocument();
    expect(loginLink).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: /logout/i })).not.toBeInTheDocument();
  });

  it('renders user info and handles logout when authenticated', () => {
    useAuth.mockReturnValue({
      user: { username: 'movieFan99' },
      isAuthenticated: true,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });

    renderHeader();

    expect(screen.getByText(/movieFan99/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /login/i })).not.toBeInTheDocument();

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    fireEvent.click(logoutButton);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows Admin link and badge only when isAdmin() returns true', () => {
    mockIsAdmin.mockReturnValue(true);
    useAuth.mockReturnValue({
      user: { username: 'adminUser' },
      isAuthenticated: true,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });

    renderHeader();

    const adminLink = screen.getByRole('link', { name: /admin/i });
    expect(adminLink).toBeInTheDocument();
    expect(adminLink).toHaveAttribute('href', '/admin');
    expect(screen.getByText('Admin', { selector: '.admin-badge' })).toBeInTheDocument();
  });

  it('hides Admin link and badge when isAdmin() returns false', () => {
    mockIsAdmin.mockReturnValue(false);
    useAuth.mockReturnValue({
      user: { username: 'regularUser' },
      isAuthenticated: true,
      logout: mockLogout,
      isAdmin: mockIsAdmin,
    });

    renderHeader();

    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Admin', { selector: '.admin-badge' })).not.toBeInTheDocument();
  });

  it('calls onSearch when clicking the Search button with a valid query', () => {
    renderHeader();

    const searchInput = screen.getByPlaceholderText('Search movies and shows...');
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'The Matrix' } });
    fireEvent.click(searchButton);

    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('The Matrix');
  });

  it('calls onSearch when pressing Enter in the search input', () => {
    renderHeader();

    const searchInput = screen.getByPlaceholderText('Search movies and shows...');

    fireEvent.change(searchInput, { target: { value: 'Interstellar' } });
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    expect(mockOnSearch).toHaveBeenCalledTimes(1);
    expect(mockOnSearch).toHaveBeenCalledWith('Interstellar');
  });

  it('does not call onSearch when query is empty or only whitespace', () => {
    renderHeader();

    const searchInput = screen.getByPlaceholderText('Search movies and shows...');
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: '   ' } });
    fireEvent.click(searchButton);
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    expect(mockOnSearch).not.toHaveBeenCalled();
  });
});