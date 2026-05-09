import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from '../Button';

describe('Button Component', () => {
  describe('happy path', () => {
    test('renders the correct label text from the label prop', () => {
      render(<Button label="Submit" />);
      // Move 3: Query by role and name
      expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
    });

    test('calls the onClick handler exactly once when clicked', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(<Button label="Click Me" onClick={handleClick} />);
      
      const button = screen.getByRole('button', { name: /click me/i });
      await user.click(button);
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('edge cases', () => {
    test('the button is disabled and onClick is NOT called when disabled prop is true', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();
      render(<Button label="Submit" onClick={handleClick} disabled={true} />);
      
      const button = screen.getByRole('button', { name: /submit/i });
      
      // Move 3: Assert the disabled attribute
      expect(button).toBeDisabled();
      
      // Attempt to click
      await user.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });

    test('shows loading text and is disabled when loading prop is true', () => {
      render(<Button label="Submit" loading={true} />);
      const button = screen.getByRole('button');
      
      expect(button).toHaveTextContent(/loading\.\.\./i);
      expect(button).toBeDisabled();
    });
  });
});
