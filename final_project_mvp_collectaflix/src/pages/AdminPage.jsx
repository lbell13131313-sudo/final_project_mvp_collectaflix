import MediaGrid from '../components/MediaGrid';
import { useWantlist } from '../contexts/WantlistContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function AdminPage() {
    const { getAllUserWantlists } = useWantlist();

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
            {getAllUserWantlists().length > 0 ? (
                <MediaGrid medias={getAllUserWantlists()} />
            ) : (
                <div className="empty-state">
                    <p>All wantlists are empty. Add movies and shows from the explore page to get started!</p>
                </div>
            )}
        </main>
    );
};

export default AdminPage;