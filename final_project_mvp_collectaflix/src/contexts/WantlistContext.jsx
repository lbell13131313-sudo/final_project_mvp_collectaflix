import { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

// creating the context for the wantlist
const WantlistContext = createContext();

// creates a custom hook for consuming the context
export function useWantlist() {
  const context = useContext(WantlistContext);
  if (!context) {
    throw new Error('useWantlist must be used within WantlistProvider');
  }
  return context;
};

// creates the provider component for the wantlist
export function WantlistProvider({ children }) {
  const [wantlist, setWantlist] = useState(() => { // checks the local storage for the wantlist, if it cannot be found, returns an empty wantlist
    const saved = localStorage.getItem('wantlist');
    return saved ? JSON.parse(saved) : [];
  });

  const { user } = useAuth();

  useEffect(() => { // whenever wantlist changes, save to local storage
    localStorage.setItem('wantlist', JSON.stringify(wantlist)); 
  }, [wantlist]);

  const addToWantlist = (media) => {
    //if (!wantlist.some(m => m.id === media.id)) {
      //setWantlist(prev => [...prev, media]);
    //}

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
    //setWantlist(prev => prev.filter(media => media.id !== mediaId));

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
    //return wantlist.some(media => media.id === mediaId);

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

  const value = {
    wantlist,
    addToWantlist,
    removeFromWantlist,
    isInWantlist,
    getUserWantlist,
    getAllUserWantlists
  };

  return (
    <WantlistContext.Provider value={value}>
      {children}
    </WantlistContext.Provider>
  );
};