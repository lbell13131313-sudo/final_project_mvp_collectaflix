import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WantlistProvider, useWantlist } from '../WantlistContext';
import { useAuth } from '../AuthContext';

// Mock AuthContext
vi.mock('../AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('WantlistContext', () => {
  const sampleMovie1 = { id: 301, title: 'Dune: Part Two' };
  const sampleMovie2 = { id: 302, title: 'Oppenheimer' };

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();

    // Default to logged-in user
    useAuth.mockReturnValue({
      user: { username: 'watcherUser' },
    });
  });

  it('throws an error when useWantlist is used outside of WantlistProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useWantlist())).toThrow(
      'useWantlist must be used within WantlistProvider'
    );

    consoleSpy.mockRestore();
  });

  it('initializes with empty wantlist or loads existing data from localStorage', () => {
    // Empty localStorage
    const { result: emptyResult } = renderHook(() => useWantlist(), {
      wrapper: WantlistProvider,
    });
    expect(emptyResult.current.getAllUserWantlists()).toEqual({});
    expect(emptyResult.current.getUserWantlist()).toEqual([]);

    // Pre-populated localStorage
    const storedData = { watcherUser: [sampleMovie1] };
    localStorage.setItem('wantlist', JSON.stringify(storedData));

    const { result: populatedResult } = renderHook(() => useWantlist(), {
      wrapper: WantlistProvider,
    });
    expect(populatedResult.current.getAllUserWantlists()).toEqual(storedData);
    expect(populatedResult.current.getUserWantlist()).toEqual([sampleMovie1]);
  });

  it('adds items to the current user wantlist without duplicates and syncs to localStorage', () => {
    const { result } = renderHook(() => useWantlist(), {
      wrapper: WantlistProvider,
    });

    act(() => {
      result.current.addToWantlist(sampleMovie1);
    });

    expect(result.current.getUserWantlist()).toEqual([sampleMovie1]);
    expect(result.current.isInWantlist(301)).toBe(true);
    expect(result.current.isInWantlist(302)).toBe(false);
    expect(JSON.parse(localStorage.getItem('wantlist'))).toEqual({
      watcherUser: [sampleMovie1],
    });

    // Attempt to add duplicate item
    act(() => {
      result.current.addToWantlist(sampleMovie1);
    });

    expect(result.current.getUserWantlist()).toHaveLength(1);
  });

  it('removes an item from the current user wantlist by mediaId', () => {
    const { result } = renderHook(() => useWantlist(), {
      wrapper: WantlistProvider,
    });

    act(() => {
      result.current.addToWantlist(sampleMovie1);
      result.current.addToWantlist(sampleMovie2);
    });
    expect(result.current.getUserWantlist()).toHaveLength(2);

    act(() => {
      result.current.removeFromWantlist(301);
    });

    expect(result.current.getUserWantlist()).toEqual([sampleMovie2]);
    expect(result.current.isInWantlist(301)).toBe(false);
    expect(result.current.isInWantlist(302)).toBe(true);
  });

  it('isolates wantlists per username across multiple users', () => {
    const { result, rerender } = renderHook(() => useWantlist(), {
      wrapper: WantlistProvider,
    });

    // Add item as first user
    act(() => {
      result.current.addToWantlist(sampleMovie1);
    });
    expect(result.current.getUserWantlist()).toEqual([sampleMovie1]);

    // Switch active user
    useAuth.mockReturnValue({
      user: { username: 'secondWatcher' },
    });
    rerender();

    expect(result.current.getUserWantlist()).toEqual([]);
    expect(result.current.isInWantlist(301)).toBe(false);

    act(() => {
      result.current.addToWantlist(sampleMovie2);
    });

    expect(result.current.getUserWantlist()).toEqual([sampleMovie2]);
    expect(result.current.getAllUserWantlists()).toEqual({
      watcherUser: [sampleMovie1],
      secondWatcher: [sampleMovie2],
    });
  });

  it('safely handles unauthenticated users without modifying wantlist state', () => {
    useAuth.mockReturnValue({
      user: null,
    });

    const { result } = renderHook(() => useWantlist(), {
      wrapper: WantlistProvider,
    });

    expect(result.current.getUserWantlist()).toEqual([]);
    expect(result.current.isInWantlist(301)).toBe(false);

    act(() => {
      result.current.addToWantlist(sampleMovie1);
      result.current.removeFromWantlist(301);
    });

    expect(result.current.getAllUserWantlists()).toEqual({});
  });
});