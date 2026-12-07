import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ExplorePage from '../ExplorePage';
import { getPopularMedia, enrichMarketplace } from '../../services/MediaService';

// Mock MediaService functions
vi.mock('../../services/MediaService', () => ({
  getPopularMedia: vi.fn(),
  enrichMarketplace: vi.fn(),
}));

// Mock child components to isolate ExplorePage unit tests
vi.mock('../../components/MediaGrid', () => ({
  default: ({ medias }) => (
    <div data-testid="media-grid">
      {medias.map((item) => (
        <span key={item.id}>{item.title}</span>
      ))}
    </div>
  ),
}));

vi.mock('../../components/LoadingSpinner', () => ({
  default: () => <div data-testid="loading-spinner">Loading...</div>,
}));

vi.mock('../../components/ErrorMessage', () => ({
  default: ({ message }) => <div data-testid="error-message">{message}</div>,
}));

describe('ExplorePage Component', () => {
  const mockPopularRaw = [
    { id: 1, title: 'Inception' },
    { id: 2, title: 'The Matrix' },
  ];
  const mockPopularEnriched = [
    { id: 1, title: 'Inception', price: 14.99 },
    { id: 2, title: 'The Matrix', price: 12.99 },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    // Default enrichMarketplace behavior: return undefined if input is falsy, otherwise enrich
    enrichMarketplace.mockImplementation((data) => {
      if (!data) return undefined;
      return data.map((item) => ({ ...item, enriched: true }));
    });
  });

  it('displays LoadingSpinner while fetching popular media', () => {
    // Keep promise pending to inspect initial loading state
    getPopularMedia.mockReturnValue(new Promise(() => {}));

    render(<ExplorePage searchResults={null} />);

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.queryByTestId('media-grid')).not.toBeInTheDocument();
  });

  it('fetches, enriches, and displays Popular Media when no searchResults are provided', async () => {
    getPopularMedia.mockResolvedValueOnce(mockPopularRaw);
    enrichMarketplace.mockImplementation((data) => {
      if (!data) return undefined;
      return mockPopularEnriched;
    });

    render(<ExplorePage searchResults={null} />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(getPopularMedia).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Popular Media' })).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('The Matrix')).toBeInTheDocument();
  });

  it('displays Search Results when searchResults prop is provided', async () => {
    const mockSearchRaw = [{ id: 99, title: 'Dune: Part Two' }];
    const mockSearchEnriched = [{ id: 99, title: 'Dune: Part Two', price: 19.99 }];

    getPopularMedia.mockResolvedValueOnce(mockPopularRaw);
    enrichMarketplace.mockImplementation((data) => {
      if (data === mockSearchRaw) return mockSearchEnriched;
      if (data === mockPopularRaw) return mockPopularEnriched;
      return undefined;
    });

    render(<ExplorePage searchResults={mockSearchRaw} />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(screen.getByRole('heading', { name: 'Search Results' })).toBeInTheDocument();
    expect(screen.getByText('Dune: Part Two')).toBeInTheDocument();
    expect(screen.queryByText('Inception')).not.toBeInTheDocument();
  });

  it('displays ErrorMessage when getPopularMedia fails', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    getPopularMedia.mockRejectedValueOnce(new Error('Network error'));

    render(<ExplorePage searchResults={null} />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(screen.getByTestId('error-message')).toHaveTextContent(
      'Failed to load media or enrich media. Please try again later.'
    );
    expect(screen.queryByTestId('media-grid')).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});