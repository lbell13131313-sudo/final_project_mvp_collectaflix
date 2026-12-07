import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CollectionProvider, useCollection } from '../CollectionContext';
import { useAuth } from '../AuthContext';

// Mock AuthContext
vi.mock('../AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('CollectionContext', () => {
  const sampleMovie1 = { id: 201, title: 'Interstellar' };
  const sampleMovie2 = { id: 202, title: 'Arrival' };

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();

    // Default to logged-in user
    useAuth.mockReturnValue({
      user: { username: 'collectorUser' },
    });
  });

  it('throws an error when useCollection is used outside of CollectionProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useCollection())).toThrow(
      'useCollection must be used within CollectionProvider'
    );

    consoleSpy.mockRestore();
  });

  it('initializes with empty collection or loads existing data from localStorage', () => {
    // Empty localStorage
    const { result: emptyResult } = renderHook(() => useCollection(), {
      wrapper: CollectionProvider,
    });
    expect(emptyResult.current.getAllUserCollections()).toEqual({});
    expect(emptyResult.current.getUserCollection()).toEqual([]);

    // Pre-populated localStorage
    const storedData = { collectorUser: [sampleMovie1] };
    localStorage.setItem('inCollection', JSON.stringify(storedData));

    const { result: populatedResult } = renderHook(() => useCollection(), {
      wrapper: CollectionProvider,
    });
    expect(populatedResult.current.getAllUserCollections()).toEqual(storedData);
    expect(populatedResult.current.getUserCollection()).toEqual([sampleMovie1]);
  });

  it('adds items to the current user collection without duplicates and syncs to localStorage', () => {
    const { result } = renderHook(() => useCollection(), {
      wrapper: CollectionProvider,
    });

    act(() => {
      result.current.addToCollection(sampleMovie1);
    });

    expect(result.current.getUserCollection()).toEqual([sampleMovie1]);
    expect(result.current.isInCollection(201)).toBe(true);
    expect(result.current.isInCollection(202)).toBe(false);
    expect(JSON.parse(localStorage.getItem('inCollection'))).toEqual({
      collectorUser: [sampleMovie1],
    });

    // Attempt to add duplicate item
    act(() => {
      result.current.addToCollection(sampleMovie1);
    });

    expect(result.current.getUserCollection()).toHaveLength(1);
  });

  it('removes an item from the current user collection by mediaId', () => {
    const { result } = renderHook(() => useCollection(), {
      wrapper: CollectionProvider,
    });

    act(() => {
      result.current.addToCollection(sampleMovie1);
      result.current.addToCollection(sampleMovie2);
    });
    expect(result.current.getUserCollection()).toHaveLength(2);

    act(() => {
      result.current.removeFromCollection(201);
    });

    expect(result.current.getUserCollection()).toEqual([sampleMovie2]);
    expect(result.current.isInCollection(201)).toBe(false);
    expect(result.current.isInCollection(202)).toBe(true);
  });

  it('isolates collections per username across multiple users', () => {
    const { result, rerender } = renderHook(() => useCollection(), {
      wrapper: CollectionProvider,
    });

    // Add item as first user
    act(() => {
      result.current.addToCollection(sampleMovie1);
    });
    expect(result.current.getUserCollection()).toEqual([sampleMovie1]);

    // Switch active user
    useAuth.mockReturnValue({
      user: { username: 'secondCollector' },
    });
    rerender();

    expect(result.current.getUserCollection()).toEqual([]);
    expect(result.current.isInCollection(201)).toBe(false);

    act(() => {
      result.current.addToCollection(sampleMovie2);
    });

    expect(result.current.getUserCollection()).toEqual([sampleMovie2]);
    expect(result.current.getAllUserCollections()).toEqual({
      collectorUser: [sampleMovie1],
      secondCollector: [sampleMovie2],
    });
  });

  it('safely handles unauthenticated users without modifying collection state', () => {
    useAuth.mockReturnValue({
      user: null,
    });

    const { result } = renderHook(() => useCollection(), {
      wrapper: CollectionProvider,
    });

    expect(result.current.getUserCollection()).toEqual([]);
    expect(result.current.isInCollection(201)).toBe(false);

    act(() => {
      result.current.addToCollection(sampleMovie1);
      result.current.removeFromCollection(201);
    });

    expect(result.current.getAllUserCollections()).toEqual({});
  });
});