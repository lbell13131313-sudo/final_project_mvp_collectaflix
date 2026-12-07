import MediaGrid from '../components/MediaGrid';
import { useWantlist } from '../contexts/WantlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function AdminPage() {
    const { getAllUserWantlists } = useWantlist();

    const allUserWantlists = getAllUserWantlists();

    const { isAdmin } = useAuth();

    const navigate = useNavigate();

    // if user is not an admin, redirect them to the home page
    if (!isAdmin()){
        navigate('/');
    };

    return (
        <main className="main-content">
            <div className="content-header">
                <h2>All Wantlists</h2>
                <p>Movies or shows all users want to add to your collection</p>
                {/* passes the getAllUserWantlists as a prop */}
            </div>
            {allUserWantlists.length === 0 ? (
                <div className="empty-state">
                    <p>No users have saved any items to their wantlist.</p>
                </div>
            ) : (
                <div>
                    {Object.entries(allUserWantlists).map(([username, items]) => (
                        <div key={username}>
                            <h3>{username}'s Wantlist</h3>
                            <ul style={{ listStyleType: 'none'}}>
                                {items.map((item) => (
                                    <li key={item.id}>{item.title}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
};

export default AdminPage;