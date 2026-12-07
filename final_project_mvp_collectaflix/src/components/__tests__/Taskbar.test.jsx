import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Taskbar from '../Taskbar';
import { useAuth } from '../../contexts/AuthContext';

// Mock AuthContext
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('Taskbar Component', () => {
  const mockIsAdmin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAdmin.mockReturnValue(false);

    useAuth.mockReturnValue({
      isAdmin: mockIsAdmin,
    });
  });

  const renderTaskbar = (initialRoute = '/') => {
    return render(
      <MemoryRouter initialEntries={[initialRoute]}>
        <Taskbar />
      </MemoryRouter>
    );
  };

  it('renders all standard navigation links with expected paths', () => {
    renderTaskbar();

    expect(screen.getByRole('link', { name: '🔍' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: '📚' })).toHaveAttribute('href', '/collection');
    expect(screen.getByRole('link', { name: '👁️' })).toHaveAttribute('href', '/wantlist');
    expect(screen.getByRole('link', { name: '🛒' })).toHaveAttribute('href', '/cart');
  });

  it('does not render the admin link when isAdmin() returns false', () => {
    mockIsAdmin.mockReturnValue(false);
    renderTaskbar();

    expect(screen.queryByRole('link', { name: '🛡️' })).not.toBeInTheDocument();
  });

  it('renders the admin link when isAdmin() returns true', () => {
    mockIsAdmin.mockReturnValue(true);
    renderTaskbar();

    const adminLink = screen.getByRole('link', { name: '🛡️' });
    expect(adminLink).toBeInTheDocument();
    expect(adminLink).toHaveAttribute('href', '/admin');
  });
});