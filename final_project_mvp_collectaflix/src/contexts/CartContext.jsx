import { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

// creating the context for the cart
const CartContext = createContext();

// creates a custom hook for consuming the context
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

// creates the provider component for the cart
export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => { // checks the local storage for the cart, if it cannot be found, returns an empty cart
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : {};
  });

  const { user } = useAuth();

  useEffect(() => { // whenever cart changes, save to local storage
    localStorage.setItem('cart', JSON.stringify(cart)); 
  }, [cart]);

  const addToCart = (media) => {
    //if (!cart.some(m => m.id === media.id)) {
      //setCart(prev => [...prev, media]);
    //}

    // Guard clause if user is not logged in
    if (!user?.username) return;

    setCart(prev => {
      // access current user's array, if none exists defaults to empty
      const userCart = prev[user.username] || [];

      // Check if cart item is already saved for this specific user
      if (userCart.some(m => m.id === media.id)) {
        return prev;
      }

      // returns our updated state object
      return {
        ...prev,
        [user.username]: [...userCart, media],
      };
    });
  };

  // might need to change
  const removeFromCart = (mediaId) => {
    //setCart(prev => prev.filter(media => media.id !== mediaId));

    // Guard clause if user is not logged in
    if (!user?.username) return;

    setCart(prev => {
      // access current user's array, if none exists defaults to empty
      const userCart = prev[user.username] || [];

      // returns our updated state object
      return {
        ...prev,
        [user.username]: userCart.filter(media => media.id !== mediaId),
      };
    });
  };

  // might also need to change
  const isInCart = (mediaId) => {
    //return cart.some(media => media.id === mediaId);

    // Guard clause or fallback if user is not logged in
    if (!user?.username) return false;

    const userCart = cart[user.username] || [];
    return userCart.some(media => media.id === mediaId);
  };

  const getUserCart = () => {
    // Guard clause if user is not logged in or doesn't have a username
    if (!user?.username) return [];

    // Return the specific user's array, or an empty array fallback
    return cart[user.username] || [];
  };

  const getAllUserCarts = () => {
    return cart;
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    isInCart,
    getUserCart,
    getAllUserCarts
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};