import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Login from '../Login';
import { useAuth } from '../../contexts/AuthContext';

// Mock AuthContext
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

// Mock useNavigate while preserving MemoryRouter
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('Login Component', () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({
      login: mockLogin,
    });
  });

  const renderLogin = () => {
    return render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
  };

  it('renders the login form with all fields and default values', () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: /login to collectaflix/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toHaveValue('');
    expect(screen.getByLabelText(/password/i)).toHaveValue('');
    expect(screen.getByLabelText(/account type/i)).toHaveValue('regular');
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('shows validation error when submitting empty fields or whitespace', () => {
    renderLogin();

    const submitButton = screen.getByRole('button', { name: /login/i });

    // Submit completely empty
    fireEvent.click(submitButton);
    expect(screen.getByText('Please enter both username and password')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();

    // Submit with username only
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'testuser' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: '   ' } });
    fireEvent.click(submitButton);
    expect(screen.getByText('Please enter both username and password')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('calls login with regular role by default and redirects to / on success', () => {
    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'movieFan' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(mockLogin).toHaveBeenCalledTimes(1);
    expect(mockLogin).toHaveBeenCalledWith('movieFan', 'secret123', 'regular');
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('calls login with admin role when Admin User is selected', () => {
    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'adminUser' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'adminPass' } });
    fireEvent.change(screen.getByLabelText(/account type/i), { target: { value: 'admin' } });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(mockLogin).toHaveBeenCalledTimes(1);
    expect(mockLogin).toHaveBeenCalledWith('adminUser', 'adminPass', 'admin');
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('displays an error message if login throws an exception', () => {
    mockLogin.mockImplementation(() => {
      throw new Error('Auth error');
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'movieFan' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /login/i }));

    expect(screen.getByText('Login failed. Please try again.')).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});