import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CartPage from '../CartPage';
import { useCart } from '../../contexts/CartContext';

// Mock CartContext
vi.mock('../../contexts/CartContext', () => ({
  useCart: vi.fn(),
}));

// Mock MediaGrid to isolate CartPage unit tests
vi.mock('../../components/MediaGrid', () => ({
  default: ({ medias }) => (
    <div data-testid="media-grid">
      {medias.map((item) => (
        <span key={item.id}>{item.title}</span>
      ))}
    </div>
  ),
}));

describe('CartPage Component', () => {
  const mockGetUserCart = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useCart.mockReturnValue({
      getUserCart: mockGetUserCart,
    });
  });

  it('renders the page header and empty-state message when the cart is empty', () => {
    mockGetUserCart.mockReturnValue([]);

    render(<CartPage />);

    expect(screen.getByRole('heading', { name: 'My Cart' })).toBeInTheDocument();
    expect(screen.getByText('Movies or shows you are purchasing')).toBeInTheDocument();
    expect(
      screen.getByText('You cart is empty. Add movies and shows from the explore page to get started!')
    ).toBeInTheDocument();
    expect(screen.queryByTestId('media-grid')).not.toBeInTheDocument();
    expect(screen.queryByText(/Total:/i)).not.toBeInTheDocument();
  });

  it('renders MediaGrid and calculates the formatted USD total for numeric prices', () => {
    mockGetUserCart.mockReturnValue([
      { id: 1, title: 'Inception', listing: { lowestPrice: 14.99 } },
      { id: 2, title: 'The Matrix', listing: { lowestPrice: 10.5 } },
    ]);

    render(<CartPage />);

    expect(screen.getByTestId('media-grid')).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('The Matrix')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Total: $25.49' })).toBeInTheDocument();
  });

  it('parses formatted string prices and safely handles missing or invalid prices', () => {
    mockGetUserCart.mockReturnValue([
      { id: 1, title: 'Dune', listing: { lowestPrice: '$19.99' } },
      { id: 2, title: 'Interstellar', listing: { lowestPrice: 'N/A' } },
      { id: 3, title: 'Arrival' }, // Missing listing object
    ]);

    render(<CartPage />);

    expect(screen.getByRole('heading', { name: 'Total: $19.99' })).toBeInTheDocument();
  });
});