import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginForm from '../LoginForm';
import * as api from '../../api/auth';

// Move 5: Mock the auth API module
jest.mock('../../api/auth');

// Mock useNavigate from react-router-dom to avoid actual navigation
const mockedUsedNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
   ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockedUsedNavigate,
}));

describe('LoginForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('happy path', () => {
    test('renders the email input, password input, and submit button', () => {
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );
      
      // Move 5: Query by label text and role
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    test('calls the API function with correct credentials when submit is clicked', async () => {
      api.loginUser.mockResolvedValue({ user: { name: 'Test User' }, token: 'mock-token' });
      const user = userEvent.setup();
      
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );

      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Move 5: use waitFor to assert after async call
      await waitFor(() => {
        expect(api.loginUser).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
        });
      });
      
      expect(mockedUsedNavigate).toHaveBeenCalledWith('/dashboard', expect.any(Object));
    });
  });

  describe('failure cases', () => {
    test('shows an error message in the UI when the API rejects', async () => {
      api.loginUser.mockRejectedValue(new Error('Invalid credentials'));
      const user = userEvent.setup();
      
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );

      await user.type(screen.getByLabelText(/email/i), 'wrong@example.com');
      await user.type(screen.getByLabelText(/password/i), 'wrongpass');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Move 5: Assert the error text is visible
      await waitFor(() => {
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
      });
    });

    test('submit button shows loading state while API call is in progress', async () => {
      // Create a promise that we can control
      let resolvePromise;
      api.loginUser.mockReturnValue(new Promise((resolve) => {
        resolvePromise = resolve;
      }));
      
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );

      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Move 5: Assert the disabled/loading state immediately
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      expect(button).toHaveTextContent(/loading\.\.\./i);

      // Resolve the promise to cleanup
      resolvePromise({ user: { name: 'User' } });
    });
  });

  describe('edge cases', () => {
    test('clicking submit with empty fields does NOT call the API function', async () => {
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <LoginForm />
        </MemoryRouter>
      );

      // Inputs are empty by default
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Move 5: Assert api.loginUser has not been called
      expect(api.loginUser).not.toHaveBeenCalled();
    });
  });
});
