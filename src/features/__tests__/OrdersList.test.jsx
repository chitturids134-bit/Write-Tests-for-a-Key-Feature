import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import OrdersList from '../OrdersList';
import * as api from '../../api/orders';

// Move 6: Mock the orders API module
jest.mock('../../api/orders');

describe('OrdersList Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('happy path', () => {
    test('renders list of orders when API returns data', async () => {
      const mockOrders = [
        { id: 1, name: 'Order #1001', date: '2024-03-20', status: 'Processing' },
        { id: 2, name: 'Order #1002', date: '2024-03-21', status: 'Delivered' },
      ];
      api.fetchOrders.mockResolvedValue(mockOrders);

      render(<OrdersList />);

      // Move 6: Assert names are visible
      await waitFor(() => {
        expect(screen.getByText('Order #1001')).toBeInTheDocument();
        expect(screen.getByText('Order #1002')).toBeInTheDocument();
      });
    });
  });

  describe('empty state', () => {
    test('shows empty state when API returns no orders', async () => {
      api.fetchOrders.mockResolvedValue([]);

      render(<OrdersList />);

      // Move 6: Assert empty state message
      await waitFor(() => {
        expect(screen.getByText(/no orders yet/i)).toBeInTheDocument();
      });
      
      // Ensure no order items are rendered (Check the icon/role if possible, or just text)
      expect(screen.queryByText(/Order #/i)).not.toBeInTheDocument();
    });
  });

  describe('error state', () => {
    test('shows error message component when API rejects', async () => {
      api.fetchOrders.mockRejectedValue(new Error('Network error'));

      render(<OrdersList />);

      // Move 6: Assert error message component text
      await waitFor(() => {
        expect(screen.getByText(/something went wrong loading your orders/i)).toBeInTheDocument();
      });
    });
  });
});
