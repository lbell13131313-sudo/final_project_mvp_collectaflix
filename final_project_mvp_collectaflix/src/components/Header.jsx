import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import logo from '../assets/logo.png';

function Header({ onSearch }) {
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = () => {
        if (searchQuery.trim()) {
            onSearch(searchQuery);
        }
    };

    const handleKeyDown = (e) => { // handles the search only once the enter key is pressed
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const { user, isAuthenticated, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="header">
            <img src={logo} alt="Collectaflix Logo" />
            <div className="header-content">
                <nav className="nav-links">
                    <Link to="/" className="nav-link">Explore</Link>
                    <Link to="/collection" className="nav-link">Collection</Link>
                    <Link to="/wantlist" className="nav-link">Wantlist</Link>
                    <Link to="/cart" className="nav-link">Cart</Link>

                    {/* if isAdmin is true then this link will appear */}
                    {isAdmin() && <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}> Admin </Link>}

                    {/* will change classname stuff */}
                    {isAuthenticated ? (
                        <div className="user-info">
                            <span className="username">👤 {user.username}</span>
                            {isAdmin() && (
                                <span className="admin-badge">Admin</span>
                            )}
                            <button onClick={handleLogout} className="logout-button">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="nav-link">
                            Login
                        </Link>
                    )}
                </nav>

                <div className="search-container">
                    <input 
                        type="text" 
                        placeholder="Search movies and shows..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <button className="search-button" onClick={handleSearch}>
                        Search
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;