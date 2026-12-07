import MediaGrid from '../components/MediaGrid';

import { useCollection } from '../contexts/CollectionContext';

const CollectionPage = () => {
    const { getUserCollection } = useCollection();

    return (
        <main className="main-content">
            <div className="content-header">
                <h2>My Collection</h2>
                <p>The movies and shows in your collection</p>
            </div>
            {getUserCollection().length > 0 ? (
                <MediaGrid medias={getUserCollection()} />
            ) : (
                <div className="empty-state">
                    <p>No movies or shows in collection! Start adding some from the explore page!</p>
                </div>
            )}
        </main>
    );
};

export default CollectionPage;
