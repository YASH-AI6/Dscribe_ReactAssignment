import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { saveHistory } from '../../services/historyStorage';
import type { Transaction } from '../../types/payment';
import { renderWithStore } from '../../test/renderWithStore';
import TransactionHistory from './TransactionHistory';

const failed: Transaction = {
  id: 'abcd1234-0000-4000-8000-000000000001',
  amount: 1500,
  currency: 'INR',
  status: 'failed',
  attempts: 3,
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:09.000Z',
  cardType: 'mastercard',
  last4: '4444',
  cardholderName: 'Yash Saini',
  failureReason: 'Insufficient funds',
};

describe('TransactionHistory', () => {
  it('shows an empty state', () => {
    renderWithStore(<TransactionHistory />);
    expect(screen.getByText('No payments yet')).toBeInTheDocument();
  });

  it('lists saved payments and opens an accessible details dialog', async () => {
    saveHistory([failed]);
    const user = userEvent.setup();
    renderWithStore(<TransactionHistory />);

    const row = screen.getByRole('button', { name: /view details of payment ABCD1234/i });
    expect(row).toHaveTextContent('₹1,500.00');
    expect(row).toHaveTextContent('Failed');
    expect(row).toHaveTextContent('•••• 4444');

    await user.click(row);
    const dialog = screen.getByRole('dialog', { name: 'Transaction details' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByText(failed.id)).toBeInTheDocument();
    expect(within(dialog).getByText('Insufficient funds')).toBeInTheDocument();
    expect(within(dialog).getByText('3 of 3')).toBeInTheDocument();

    // Focus starts inside and stays trapped there.
    const close = within(dialog).getByRole('button', { name: 'Close dialog' });
    expect(close).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();

    // Escape closes it and focus goes back to the row that opened it.
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(row).toHaveFocus();
  });
});
