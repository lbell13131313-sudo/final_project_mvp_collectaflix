import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import WantlistPage from '../WantlistPage';
import { useWantlist } from '../../contexts/WantlistContext';

// Mock the WantlistContext hook
vi.mock('../../contexts/WantlistContext', () => ({
  useWantlist: vi.fn(),
}));

// Mock MediaGrid to isolate WantlistPage's logic and verify passed props
vi.mock('../../components/MediaGrid', () => ({
  default: vi.fn(({ medias }) => (
    <div data-testid="media-grid">
      {medias.map((media) => (
        <span key={media.id}>{media.title}</span>
      ))}
    </div>
  )),
}));

describe('WantlistPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the page header and description', () => {
    useWantlist.mockReturnValue({
      getUserWantlist: () => [],
    });

    render(<WantlistPage />);

    expect(screen.getByRole('heading', { name: /my wantlist/i })).toBeInTheDocument();
    expect(screen.getByText(/movies or shows in your wantlist/i)).toBeInTheDocument();
  });

  it('displays the empty state message when wantlist is empty', () => {
    useWantlist.mockReturnValue({
      getUserWantlist: () => [],
    });

    render(<WantlistPage />);

    expect(
      screen.getByText(/your wantlist is empty. add movies and shows from the explore page to get started!/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('media-grid')).not.toBeInTheDocument();
  });

  it('renders MediaGrid with wantlist items when wantlist is not empty', () => {
    const mockWantlist = [
      { id: 1, title: 'Inception' },
      { id: 2, title: 'Breaking Bad' },
    ];

    useWantlist.mockReturnValue({
      getUserWantlist: () => mockWantlist,
    });

    render(<WantlistPage />);

    expect(screen.getByTestId('media-grid')).toBeInTheDocument();
    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('Breaking Bad')).toBeInTheDocument();
    expect(
      screen.queryByText(/your wantlist is empty./i)
    ).not.toBeInTheDocument();
  });
});