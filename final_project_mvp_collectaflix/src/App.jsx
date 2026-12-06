import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import './App.css';

import ErrorMessage from './components/ErrorMessage';
import Header from './components/Header';
import Login from './components/Login';
import MobileHeader from './components/MobileHeader';
import ProtectedRoute from './components/ProtectedRoute';
import Taskbar from './components/Taskbar';

import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { CollectionProvider } from './contexts/CollectionContext';
import { WantlistProvider } from './contexts/WantlistContext';

import AdminPage from './pages/AdminPage';
import CartPage from './pages/CartPage';
import CollectionPage from './pages/CollectionPage';
import ExplorePage from './pages/ExplorePage';
import WantlistPage from './pages/WantlistPage';

import { searchMedia } from './services/MediaService'; 

function App() {
  const [searchResults, setSearchResults] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (query) => { // Handler function to query search
    setError(null);

    try {
      const results = await searchMedia(query);
      setSearchResults(results);
    } catch (err) {
      setError("Failed to fetch search results. Please try again.");
      setSearchResults(null); // resets the results on failure
    }
  }; 

  if (error) {
    return (
      <main className="main-content">
        <ErrorMessage message={error} />
      </main>
    );
  };

  return (
    <AuthProvider>
      <CollectionProvider>
        <CartProvider>
          <WantlistProvider>
            <BrowserRouter>
              <div className="app">
                <div className="desktop-only-element">
                  <Header onSearch={handleSearch} />
                </div>
                <div className="mobile-only-element">
                  <MobileHeader onSearch={handleSearch} />
                </div>
                <Routes>
                  <Route path="/" element={<ExplorePage searchResults={searchResults} />} />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/collection" element={<CollectionPage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/wantlist" element={<WantlistPage />} />

                  {/* Catch-all 404 route */}
                  <Route
                    path="*"
                    element={
                      <div style={{ padding: '2rem', textAlign: 'center' }}>
                        <h2>404 - Page Not Found</h2>
                        <p>The page you are looking for does not exist.</p>
                        <Link to="/">Go back to Explore</Link>
                      </div>
                    }
                  />
                </Routes>
                <div className="mobile-only-element">
                  <Taskbar />
                </div>
              </div>
            </BrowserRouter>
          </WantlistProvider>
        </CartProvider>
      </CollectionProvider>
    </AuthProvider>
  );
};

export default App;