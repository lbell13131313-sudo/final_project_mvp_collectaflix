import { useState, useEffect } from 'react';
import { useWantlist } from '../contexts/WantlistContext';
import { useCart } from '../contexts/CartContext';
import { useCollection } from '../contexts/CollectionContext';
import ErrorMessage from './ErrorMessage';

function MediaCard({ media }) {
    const { addToWantlist, removeFromWantlist, isInWantlist } = useWantlist();
    const { addToCart, removeFromCart, isInCart } = useCart();
    const { addToCollection, removeFromCollection, isInCollection } = useCollection();
    //const [inCollection, setInCollection] = useState(false);
    const [error, setError] = useState(null);
    // check if the media is already in the wantlist 
    const inWantlist = isInWantlist(media.id);

    // check if media is in the cart
    const inCart = isInCart(media.id);

    // check if media is in collection
    const inCollection = isInCollection(media.id);

    //useEffect(() => { // uses localstorage to find the media that the user has in their collection
        //const collection = JSON.parse(localStorage.getItem('inCollection')) || [];
        //const isMediaInCollection = collection.some(col => col.id === media.id);
        //setInCollection(isMediaInCollection);
    //}, [media.id]);

    //const toggleInCollection = () => { // uses localstorage to set media as in collection or no longer in collection
        //try {
            //const collection = JSON.parse(localStorage.getItem('inCollection')) || [];
      
            //if (inCollection) {
                //const updatedCollection = collection.filter((col) => col.id !== media.id);
                //localStorage.setItem('inCollection', JSON.stringify(updatedCollection));
                //setInCollection(false);
            //} else {
                // Prevent duplicates just in case
                //const exists = collection.some((col) => col.id === media.id);
                //const updatedCollection = exists ? collection : [...collection, media];
                //localStorage.setItem('inCollection', JSON.stringify(updatedCollection));
                //setInCollection(true);
            //}
        //} catch (err) {
            //setError('Failed to update collection in localStorage.');
        //}
    //};

    const handleCollectionClick = () => { // toggles whether an item is in the collection or not
        try {
            if (inCollection) {
                removeFromCollection(media.id);
            } else {
                addToCollection(media);
            }
        } catch (err) {
            setError('Failed to update collection in localStorage.');
        }
    }

    const handleWantlistClick = () => { // toggles whether an item is in the wantlist or not
        try {
            if (inWantlist) {
                removeFromWantlist(media.id);
            } else {
                addToWantlist(media);
            }
        } catch (err) {
            setError('Failed to update wantlist in localStorage.');
        }
    };

    const handleCartClick = () => { // toggles whether an item is in the cart or not
        try {
            if (inCart) {
                removeFromCart(media.id);
            } else {
                addToCart(media);
            }
        } catch (err) {
            setError('Failed to update cart in localStorage.');
        }
    };

    const poster = `https://image.tmdb.org/t/p/w500${media.poster_path}`;

    // if there is an error message, it will load this return
    if (error) {
        return (
            <main className="main-content">
                <ErrorMessage message={error} />
            </main>
        );
    };

    return (
        <div className="media-card">
            <div className="media-poster">
                <img 
                    src={poster}
                    alt={media.title || media.name}
                />
            </div>
            <div className="media-info">
                <h3 className="media-title">{media.title || media.name}</h3>
                <div className="media-details">
                    <span className="media-rating">⭐ {media.vote_average}</span>
                    <span className="media-year">{media.release_date?.substring(0, 4) || media.first_air_date?.substring(0, 4) || 'N/A'}</span>
                </div>
                <div className="media-details">
                    <strong>Format: {media.listing.format}</strong>
                    <strong>Price: ${media.listing.lowestPrice.toFixed(2)}</strong>
                    <strong>Available Copies: {media.listing.forSaleCount}</strong>
                </div>
                <button className={`collection-button ${inCollection ? 'collected' : ''}`} onClick={handleCollectionClick}>
                    {inCollection ? '♥ Remove from Collection' : '♡ Add to Collection'}
                </button>
                
                {/* adds and removes media from wantlist context */}
                <button className={`wantlist-button ${inWantlist ? 'wantlisted' : ''}`} onClick={handleWantlistClick}>
                    {inWantlist ? '✖ Remove from Wantlist' : '+ Add to Wantlist'}
                </button>

                <button className={`cart-button ${inCart ? 'added' : ''}`} onClick={handleCartClick}>
                    {inCart ? '🛒 Remove from Cart' : '+ Add to Cart'}
                </button>
            </div>
        </div>
    );
};

export default MediaCard;