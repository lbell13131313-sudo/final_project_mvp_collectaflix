import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ErrorMessage from '../ErrorMessage';

describe('ErrorMessage', () => {
  it('renders the default heading and warning icon', () => {
    render(<ErrorMessage message="Test error" />);

    expect(screen.getByText('⚠️')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /oops! something went wrong/i })
    ).toBeInTheDocument();
  });

  it('displays the custom error message passed via props', () => {
    const testMessage = 'Failed to fetch user data.';
    render(<ErrorMessage message={testMessage} />);

    expect(screen.getByText(testMessage)).toBeInTheDocument();
  });

  it('renders the expected container structure and CSS classes', () => {
    const { container } = render(<ErrorMessage message="Network error" />);

    const errorContainer = container.querySelector('.error-container');
    const errorIcon = container.querySelector('.error-icon');

    expect(errorContainer).toBeInTheDocument();
    expect(errorIcon).toBeInTheDocument();
    expect(errorIcon).toHaveTextContent('⚠️');
  });

  it('handles an empty or missing message gracefully', () => {
    const { container } = render(<ErrorMessage />);

    const paragraph = container.querySelector('p');
    expect(paragraph).toBeInTheDocument();
    expect(paragraph).toBeEmptyDOMElement();
  });
});