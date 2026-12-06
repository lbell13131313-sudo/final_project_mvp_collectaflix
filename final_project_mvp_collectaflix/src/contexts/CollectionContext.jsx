import { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

// creating the context for the cart
const CollectionContext = createContext();

// creates a custom hook for consuming the context
export function useCollection() {
  const context = useContext(CollectionContext);
  if (!context) {
    throw new Error('useCollection must be used within CollectionProvider');
  }
  return context;
};

// creates the provider component for the cart
export function CollectionProvider({ children }) {
  const [collection, setCollection] = useState(() => { // checks the local storage for the cart, if it cannot be found, returns an empty cart
    const saved = localStorage.getItem('inCollection');
    return saved ? JSON.parse(saved) : {};
  });

  const { user } = useAuth();

  useEffect(() => { // whenever cart changes, save to local storage
    localStorage.setItem('inCollection', JSON.stringify(collection)); 
  }, [collection]);

  const addToCollection = (media) => {
    // Guard clause if user is not logged in
    if (!user?.username) return;

    setCollection(prev => {
      // access current user's array, if none exists defaults to empty
      const userCollection = prev[user.username] || [];

      // Check if collection item is already saved for this specific user
      if (userCollection.some(m => m.id === media.id)) {
        return prev;
      }

      // returns our updated state object
      return {
        ...prev,
        [user.username]: [...userCollection, media],
      };
    });
  };

  // might need to change
  const removeFromCollection = (mediaId) => {
    // Guard clause if user is not logged in
    if (!user?.username) return;

    setCollection(prev => {
      // access current user's array, if none exists defaults to empty
      const userCollection = prev[user.username] || [];

      // returns our updated state object
      return {
        ...prev,
        [user.username]: userCollection.filter(media => media.id !== mediaId),
      };
    });
  };

  // might also need to change
  const isInCollection = (mediaId) => {
    // Guard clause or fallback if user is not logged in
    if (!user?.username) return false;

    const userCollection = collection[user.username] || [];
    return userCollection.some(media => media.id === mediaId);
  };

  const getUserCollection = () => {
    // Guard clause if user is not logged in or doesn't have a username
    if (!user?.username) return [];

    // Return the specific user's array, or an empty array fallback
    return collection[user.username] || [];
  };

  const getAllUserCollections = () => {
    return collection;
  };

  const value = {
    collection,
    addToCollection,
    removeFromCollection,
    isInCollection,
    getUserCollection,
    getAllUserCollections
  };

  return (
    <CollectionContext.Provider value={value}>
      {children}
    </CollectionContext.Provider>
  );
};