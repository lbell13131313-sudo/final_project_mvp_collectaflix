import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Taskbar() {
    const { isAdmin } = useAuth();

    return (
        <footer>
            <nav>
                <Link to="/" className="nav-link">🔍</Link>
                <Link to="/collection" className="nav-link">📚</Link>
                <Link to="/wantlist" className="nav-link">👁️</Link>
                <Link to="/cart" className="nav-link">🛒</Link>
                {/* if isAdmin is true then this link will appear */}
                {isAdmin() && <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>🛡️</Link>}
            </nav>
        </footer>
    );
};

export default Taskbar;