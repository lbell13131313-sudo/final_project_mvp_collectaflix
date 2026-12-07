import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner Component', () => {
  it('renders the loading text', () => {
    render(<LoadingSpinner />);

    expect(screen.getByText('Loading movies...')).toBeInTheDocument();
  });

  it('renders the container and spinner elements with expected classes', () => {
    const { container } = render(<LoadingSpinner />);

    expect(container.querySelector('.loading-container')).toBeInTheDocument();
    expect(container.querySelector('.spinner')).toBeInTheDocument();
  });
});