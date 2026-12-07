import { useCart } from '../contexts/CartContext';
import MediaGrid from '../components/MediaGrid';

function CartPage() {
    const { getUserCart } = useCart();

    console.log('Cart contents:', getUserCart());

    const cartTotal = () => {
        //const total = cart.reduce((sum, listing) => sum + listing.lowestPrice, 0);

         const total = (getUserCart() || []).reduce((sum, item) => {
            const rawPrice = item?.listing?.lowestPrice ?? 0;
            const cleanPrice = Number(String(rawPrice).replace(/[^0-9.-]+/g, ''));

            return sum + (isNaN(cleanPrice) ? 0 : cleanPrice);
        }, 0);

        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(total);
    };

    return (
        <main className="main-content">
            <div className="content-header">
                <h2>My Cart</h2>
                <p>Movies or shows you are purchasing</p>
                {/* passes the getUserCart as a prop */}
            </div>
            <div className="total">
                {getUserCart().length > 0 ? (
                    <>
                        <MediaGrid medias={getUserCart()} />
                        <h1 className="total"> Total: {cartTotal()}</h1>
                    </>
                ) : (
                    <div className="empty-state">
                        <p>You cart is empty. Add movies and shows from the explore page to get started!</p>
                    </div>
                )}
            </div>
        </main>
    );
};

export default CartPage;