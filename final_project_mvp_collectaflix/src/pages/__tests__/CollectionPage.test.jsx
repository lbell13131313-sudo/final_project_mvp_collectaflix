import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CollectionPage from '../CollectionPage';
import { useCollection } from '../../contexts/CollectionContext';

// Mock the CollectionContext hook
vi.mock('../../contexts/CollectionContext', () => ({
  useCollection: vi.fn(),
}));

// Mock MediaGrid to isolate CollectionPage's logic and verify passed props
vi.mock('../../components/MediaGrid', () => ({
  default: vi.fn(({ medias }) => (
    <div data-testid="media-grid">
      {medias.map((media) => (
        <span key={media.id}>{media.title}</span>
      ))}
    </div>
  )),
}));

describe('CollectionPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the page header and description', () => {
    useCollection.mockReturnValue({
      getUserCollection: () => [],
    });

    render(<CollectionPage />);

    expect(screen.getByRole('heading', { name: /my collection/i })).toBeInTheDocument();
    expect(screen.getByText(/the movies and shows in your collection/i)).toBeInTheDocument();
  });

  it('displays the empty state message when collection is empty', () => {
    useCollection.mockReturnValue({
      getUserCollection: () => [],
    });

    render(<CollectionPage />);

    expect(
      screen.getByText(/no movies or shows in collection! start adding some from the explore page!/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('media-grid')).not.toBeInTheDocument();
  });

  it('renders MediaGrid with collection items when collection is not empty', () => {
    const mockCollection = [
      { id: 1, title: 'Inception' },
      { id: 2, title: 'Breaking Bad' },
    ];

    useCollection.mockReturnValue({
      getUserCollection: () => mockCollection,
    });

    render(<CollectionPage />);

    expect(screen.getByTestId('media-grid')).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('Breaking Bad')).toBeInTheDocument();
    expect(
      screen.queryByText(/no movies or shows in collection!/i)
    ).not.toBeInTheDocument();
  });
});