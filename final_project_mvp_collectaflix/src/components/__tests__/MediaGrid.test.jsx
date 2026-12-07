import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import MediaGrid from '../MediaGrid';

// Mock MediaCard to isolate MediaGrid unit tests
vi.mock('../MediaCard', () => ({
  default: ({ media }) => (
    <div data-testid="media-card">{media.title}</div>
  ),
}));

describe('MediaGrid Component', () => {
  const mockMedias = [
    { id: 1, title: 'Inception' },
    { id: 2, title: 'The Dark Knight' },
    { id: 3, title: 'Interstellar' },
  ];

  it('renders the media-grid container', () => {
    const { container } = render(<MediaGrid medias={[]} />);

    expect(container.querySelector('.media-grid')).toBeInTheDocument();
  });

  it('renders a MediaCard for each item in the medias array', () => {
    render(<MediaGrid medias={mockMedias} />);

    const cards = screen.getAllByTestId('media-card');
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveTextContent('Inception');
    expect(cards[1]).toHaveTextContent('The Dark Knight');
    expect(cards[2]).toHaveTextContent('Interstellar');
  });

  it('renders no cards when medias array is empty', () => {
    render(<MediaGrid medias={[]} />);

    expect(screen.queryAllByTestId('media-card')).toHaveLength(0);
  });
});