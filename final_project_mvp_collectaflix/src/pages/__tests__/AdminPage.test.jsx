import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminPage from '../AdminPage';
import { useWantlist } from '../../contexts/WantlistContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// mocks the custom hooks and react-router-dom
vi.mock('../../contexts/WantlistContext', () => ({
  useWantlist: vi.fn(),
}));

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

describe('AdminPage', () => {
  const mockNavigate = vi.fn();
  const mockGetAllUserWantlists = vi.fn();
  const mockIsAdmin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // default mock implementations
    useNavigate.mockReturnValue(mockNavigate);
    useWantlist.mockReturnValue({ getAllUserWantlists: mockGetAllUserWantlists });
    useAuth.mockReturnValue({ isAdmin: mockIsAdmin });
  });

  it('redirects non-admin users to the home page', () => {
    mockIsAdmin.mockReturnValue(false);
    mockGetAllUserWantlists.mockReturnValue([]);

    render(<AdminPage />);

    expect(mockIsAdmin).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('renders the empty state when there are no wantlist items', () => {
    mockIsAdmin.mockReturnValue(true);
    mockGetAllUserWantlists.mockReturnValue([]);

    render(<AdminPage />);

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: /All Wantlists/i })).toBeInTheDocument();
    expect(
      screen.getByText(/No users have saved any items to their wantlist\./i)
    ).toBeInTheDocument();
  });

  it('renders user wantlists when data is available', () => {
    mockIsAdmin.mockReturnValue(true);
    mockGetAllUserWantlists.mockReturnValue({
      alice: [
        { id: 1, title: 'Inception' },
        { id: 2, title: 'The Matrix' },
      ],
      bob: [
        { id: 3, title: 'Severance' },
      ],
    });

    render(<AdminPage />);

    expect(mockNavigate).not.toHaveBeenCalled();

    // checks Alice's section
    expect(screen.getByRole('heading', { name: /alice's Wantlist/i })).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('The Matrix')).toBeInTheDocument();

    // checks Bob's section
    expect(screen.getByRole('heading', { name: /bob's Wantlist/i })).toBeInTheDocument();
    expect(screen.getByText('Severance')).toBeInTheDocument();
  });
});