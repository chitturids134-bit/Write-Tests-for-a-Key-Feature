import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorMessage from '../ErrorMessage';

describe('ErrorMessage Component', () => {
  describe('happy path', () => {
    test('renders the message prop text in the component', () => {
      const msg = "Something went wrong!";
      render(<ErrorMessage message={msg} />);
      expect(screen.getByText(msg)).toBeInTheDocument();
    });

    test('renders a "Try again" button when onRetry prop is provided and calls onRetry when clicked', async () => {
      const handleRetry = jest.fn();
      const user = userEvent.setup();
      render(<ErrorMessage message="Error" onRetry={handleRetry} />);
      
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton).toBeInTheDocument();
      
      await user.click(retryButton);
      expect(handleRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe('edge cases', () => {
    test('does NOT render a retry button when onRetry prop is not provided', () => {
      render(<ErrorMessage message="Error" />);
      const retryButton = screen.queryByRole('button', { name: /try again/i });
      expect(retryButton).not.toBeInTheDocument();
    });
  });
});
