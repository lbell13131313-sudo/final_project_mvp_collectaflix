import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CartProvider, useCart } from '../CartContext';
import { useAuth } from '../AuthContext';

// Mock AuthContext
vi.mock('../AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('CartContext', () => {
  const sampleMovie1 = { id: 101, title: 'Inception' };
  const sampleMovie2 = { id: 102, title: 'The Matrix' };

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();

    // Default to logged-in user
    useAuth.mockReturnValue({
      user: { username: 'movieFan' },
    });
  });

  it('throws an error when useCart is used outside of CartProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useCart())).toThrow(
      'useCart must be used within CartProvider'
    );

    consoleSpy.mockRestore();
  });

  it('initializes with empty cart or loads existing cart from localStorage', () => {
    // Empty localStorage
    const { result: emptyResult } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });
    expect(emptyResult.current.getAllUserCarts()).toEqual({});
    expect(emptyResult.current.getUserCart()).toEqual([]);

    // Pre-populated localStorage
    const storedData = { movieFan: [sampleMovie1] };
    localStorage.setItem('cart', JSON.stringify(storedData));

    const { result: populatedResult } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });
    expect(populatedResult.current.getAllUserCarts()).toEqual(storedData);
    expect(populatedResult.current.getUserCart()).toEqual([sampleMovie1]);
  });

  it('adds items to the current user cart without duplicates and syncs to localStorage', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addToCart(sampleMovie1);
    });

    expect(result.current.getUserCart()).toEqual([sampleMovie1]);
    expect(result.current.isInCart(101)).toBe(true);
    expect(result.current.isInCart(102)).toBe(false);
    expect(JSON.parse(localStorage.getItem('cart'))).toEqual({
      movieFan: [sampleMovie1],
    });

    // Attempt to add duplicate item
    act(() => {
      result.current.addToCart(sampleMovie1);
    });

    expect(result.current.getUserCart()).toHaveLength(1);
  });

  it('removes an item from the current user cart by mediaId', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addToCart(sampleMovie1);
      result.current.addToCart(sampleMovie2);
    });
    expect(result.current.getUserCart()).toHaveLength(2);

    act(() => {
      result.current.removeFromCart(101);
    });

    expect(result.current.getUserCart()).toEqual([sampleMovie2]);
    expect(result.current.isInCart(101)).toBe(false);
    expect(result.current.isInCart(102)).toBe(true);
  });

  it('isolates carts per username across multiple users', () => {
    const { result, rerender } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    // Add item as first user
    act(() => {
      result.current.addToCart(sampleMovie1);
    });
    expect(result.current.getUserCart()).toEqual([sampleMovie1]);

    // Switch active user
    useAuth.mockReturnValue({
      user: { username: 'secondUser' },
    });
    rerender();

    expect(result.current.getUserCart()).toEqual([]);
    expect(result.current.isInCart(101)).toBe(false);

    act(() => {
      result.current.addToCart(sampleMovie2);
    });

    expect(result.current.getUserCart()).toEqual([sampleMovie2]);
    expect(result.current.getAllUserCarts()).toEqual({
      movieFan: [sampleMovie1],
      secondUser: [sampleMovie2],
    });
  });

  it('safely handles unauthenticated users without modifying cart state', () => {
    useAuth.mockReturnValue({
      user: null,
    });

    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    expect(result.current.getUserCart()).toEqual([]);
    expect(result.current.isInCart(101)).toBe(false);

    act(() => {
      result.current.addToCart(sampleMovie1);
      result.current.removeFromCart(101);
    });

    expect(result.current.getAllUserCarts()).toEqual({});
  });
});