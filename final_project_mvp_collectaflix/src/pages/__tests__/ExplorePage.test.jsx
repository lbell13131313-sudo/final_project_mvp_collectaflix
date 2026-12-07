import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ExplorePage from '../ExplorePage';
import { getPopularMedia, enrichMarketplace } from '../../services/MediaService';

// mock the MediaService functions
vi.mock('../../services/MediaService', () => ({
  getPopularMedia: vi.fn(),
  enrichMarketplace: vi.fn(),
}));

// mock child components to isolate ExplorePage logic
vi.mock('../../components/LoadingSpinner', () => ({
  default: () => <div data-testid="loading-spinner">Loading...</div>,
}));

vi.mock('../../components/ErrorMessage', () => ({
  default: ({ message }) => <div data-testid="error-message">{message}</div>,
}));

vi.mock('../../components/MediaGrid', () => ({
  default: ({ media }) => (
    <div data-testid="media-grid">
      {media?.map((item) => (
        <span key={item.id}>{item.title}</span>
      ))}
    </div>
  ),
}));

describe('ExplorePage', () => {
  const mockPopularData = [
    { id: 1, title: 'Popular Movie 1' },
    { id: 2, title: 'Popular Movie 2' },
  ];

  const mockSearchData = [
    { id: 3, title: 'Search Result 1' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Default behavior: pass data through enrichMarketplace unchanged unless specified
    enrichMarketplace.mockImplementation((data) => data);
  });

  it('displays the loading spinner initially while fetching media', () => {
    // Keep the promise unresolved to inspect the loading state
    getPopularMedia.mockReturnValue(new Promise(() => {}));

    render(<ExplorePage searchResults={null} />);

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  it('fetches, enriches, and displays popular media when searchResults is falsy', async () => {
    getPopularMedia.mockResolvedValueOnce(mockPopularData);
    enrichMarketplace.mockImplementation((data) =>
      data ? data.map((item) => ({ ...item, title: `${item.title} (Enriched)` })) : null
    );

    render(<ExplorePage searchResults={null} />);

    // Wait for loading to finish and MediaGrid to appear
    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(getPopularMedia).toHaveBeenCalledTimes(1);
    expect(enrichMarketplace).toHaveBeenCalledWith(mockPopularData);
    expect(screen.getByText('Popular Movie 1 (Enriched)')).toBeInTheDocument();
    expect(screen.getByText('Popular Movie 2 (Enriched)')).toBeInTheDocument();
  });

  it('displays enriched searchResults instead of popular media when provided', async () => {
    getPopularMedia.mockResolvedValueOnce(mockPopularData);

    render(<ExplorePage searchResults={mockSearchData} />);

    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });

    expect(enrichMarketplace).toHaveBeenCalledWith(mockSearchData);
    expect(screen.getByText('Search Result 1')).toBeInTheDocument();
    expect(screen.queryByText('Popular Movie 1')).not.toBeInTheDocument();
  });

  it('displays an error message when getPopularMedia fails', async () => {
    // Silence console.error during expected error test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    getPopularMedia.mockRejectedValueOnce(new Error('Network Error'));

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

  it('displays an error message when enrichMarketplace throws inside fetchMedia', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    getPopularMedia.mockResolvedValueOnce(mockPopularData);
    
    // Throw error only when called with popular data
    enrichMarketplace.mockImplementation((data) => {
      if (data === mockPopularData) throw new Error('Enrichment failed');
      return null;
    });

    render(<ExplorePage searchResults={null} />);

    await waitFor(() => {
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });

    consoleSpy.mockRestore();
  });
});