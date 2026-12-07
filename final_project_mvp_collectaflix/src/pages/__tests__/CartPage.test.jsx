import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CartPage from '../CartPage';
import { useCart } from '../../contexts/CartContext';

// mocks the CartContext hook
vi.mock('../../contexts/CartContext', () => ({
  useCart: vi.fn(),
}));

// mocks the MediaGrid child component to isolate CartPage testing
vi.mock('../components/MediaGrid', () => ({
  default: vi.fn(({ medias }) => (
    <div data-testid="media-grid-mock">
      Mocked MediaGrid ({medias.length} items)
    </div>
  )),
}));

describe('CartPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the page header and description correctly', () => {
    useCart.mockReturnValue({ getUserCart: () => [] });

    render(<CartPage />);

    expect(screen.getByRole('heading', { name: /my cart/i })).toBeInTheDocument();
    expect(screen.getByText(/movies or shows you are purchasing/i)).toBeInTheDocument();
  });

  it('displays the empty state message when the cart is empty', () => {
    useCart.mockReturnValue({ getUserCart: () => [] });

    render(<CartPage />);

    expect(
      screen.getByText(/you cart is empty\. add movies and shows from the explore page to get started!/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('media-grid-mock')).not.toBeInTheDocument();
    expect(screen.queryByText(/total:/i)).not.toBeInTheDocument();
  });

  it('renders MediaGrid and calculates the formatted total when items exist', () => {
    const mockCartItems = [
      { id: 1, title: 'Movie A', listing: { lowestPrice: 10.5 } },
      { id: 2, title: 'Show B', listing: { lowestPrice: 20 } },
    ];

    useCart.mockReturnValue({ getUserCart: () => mockCartItems });

    render(<CartPage />);

    // verify MediaGrid is rendered with the right items
    expect(screen.getByTestId('media-grid-mock')).toHaveTextContent('Mocked MediaGrid (2 items)');

    // verify total calculation ($10.50 + $20.00 = $30.50)
    expect(screen.getByRole('heading', { name: /total: \$30\.50/i })).toBeInTheDocument();
  });

  it('sanitizes formatted string prices and handles missing or invalid prices safely', () => {
    const mockMessyCartItems = [
      { id: 1, listing: { lowestPrice: '$1,200.50' } }, // Currency string with comma
      { id: 2, listing: { lowestPrice: 'invalid' } },    // NaN fallback -> 0
      { id: 3, listing: {} },                            // Missing lowestPrice -> 0
      { id: 4 },                                         // Missing listing -> 0
    ];

    useCart.mockReturnValue({ getUserCart: () => mockMessyCartItems });

    render(<CartPage />);

    expect(screen.getByRole('heading', { name: /total: \$1,200\.50/i })).toBeInTheDocument();
  });
});