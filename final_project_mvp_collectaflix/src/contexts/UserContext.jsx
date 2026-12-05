import { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

const  UserContext = createContext();

// creates a custom hook for consuming the context
export function useWantlist() {
  const context = useContext(WantlistContext);
  if (!context) {
    throw new Error('useWantlist must be used within WantlistProvider');
  }
  return context;
};

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export function UserProvider({ children }) {
    const [wantlist, setWantlist] = useState(() => { // checks the local storage for the wantlist, if it cannot be found, returns an empty wantlist
        const saved = localStorage.getItem('wantlist');
        return saved ? JSON.parse(saved) : [];
    });

    const [cart, setCart] = useState(() => { // checks the local storage for the cart, if it cannot be found, returns an empty cart
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    });

    const { user } = useAuth();

    useEffect(() => { // whenever wantlist changes, save to local storage
        localStorage.setItem('wantlist', JSON.stringify(wantlist)); 
    }, [wantlist]);

    useEffect(() => { // whenever cart changes, save to local storage
        localStorage.setItem('cart', JSON.stringify(cart)); 
    }, [cart]);

    // FUNCTIONS FOR THE WANTLIST

    const addToWantlist = (media) => {
        // Guard clause if user is not logged in
        if (!user?.username) return;

        setWantlist(prev => {
            // access current user's array, if none exists defaults to empty
            const userWantlist = prev[user.username] || [];

            // Check if wantlist item is already saved for this specific user
            if (userWantlist.some(m => m.id === media.id)) {
                return prev;
            }

            // returns our updated state object
            return {
                ...prev,
                [user.username]: [...userWantlist, wantlist],
            };
        });
    };

    // might need to change
    const removeFromWantlist = (mediaId) => {
        // Guard clause if user is not logged in
        if (!user?.username) return;

        setWantlist(prev => {
            // access current user's array, if none exists defaults to empty
            const userWantlist = prev[user.username] || [];

            // returns our updated state object
            return {
                ...prev,
                [user.username]: userWantlist.filter(media => media.id !== mediaId),
            };
        });
    };

    // might also need to change
    const isInWantlist = (mediaId) => {
        // Guard clause or fallback if user is not logged in
        if (!user?.username) return false;

        const userWantlist = wantlist[user.username] || [];
        return userWantlist.some(media => media.id === mediaId);
    };

    const getUserWantlist = () => {
        // Guard clause if user is not logged in or doesn't have a username
        if (!user?.username) return [];

        // Return the specific user's array, or an empty array fallback
        return wantlist[user.username] || [];
    };

    const getAllUserWantlists = () => {
        return wantlist;
    };

    // FUNCTIONS FOR THE CART

    const addToCart = (media) => {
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
                [user.username]: [...userCart, cart],
            };
        });
    };

    // might need to change
    const removeFromCart = (mediaId) => {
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
        wantlist,
        addToWantlist,
        removeFromWantlist,
        isInWantlist,
        getUserWantlist,
        getAllUserWantlists,
        cart,
        addToCart,
        removeFromCart,
        isInCart,
        getUserCart,
        getAllUserCarts
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};