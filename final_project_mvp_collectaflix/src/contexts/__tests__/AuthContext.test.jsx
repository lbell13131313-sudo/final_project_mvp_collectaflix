import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider, useAuth } from '../AuthContext';

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('throws an error when useAuth is used outside of AuthProvider', () => {
    // Suppress expected React error boundary logs in console
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within AuthProvider'
    );

    consoleSpy.mockRestore();
  });

  it('initializes with unauthenticated default state', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isAdmin()).toBe(false);
    expect(result.current.hasRole('regular')).toBe(false);
  });

  it('logs in a user with default regular role and stores token in localStorage', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    let returnedUser;
    act(() => {
      returnedUser = result.current.login('movieFan', 'password123');
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toEqual({
      username: 'movieFan',
      role: 'regular',
      token: expect.stringMatching(/^mock_jwt_token_\d+$/),
    });
    expect(returnedUser).toEqual(result.current.user);
    expect(localStorage.getItem('authToken')).toBe(result.current.user.token);
    expect(result.current.hasRole('regular')).toBe(true);
    expect(result.current.isAdmin()).toBe(false);
  });

  it('logs in an admin user and updates hasRole and isAdmin helpers', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.login('adminUser', 'adminPass', 'admin');
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user.role).toBe('admin');
    expect(result.current.hasRole('admin')).toBe(true);
    expect(result.current.hasRole('regular')).toBe(false);
    expect(result.current.isAdmin()).toBe(true);
  });

  it('logs out the user, resets state, and removes token from localStorage', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      result.current.login('movieFan', 'password123');
    });
    expect(result.current.isAuthenticated).toBe(true);
    expect(localStorage.getItem('authToken')).not.toBeNull();

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isAdmin()).toBe(false);
    expect(localStorage.getItem('authToken')).toBeNull();
  });
});