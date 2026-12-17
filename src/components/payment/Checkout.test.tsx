import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PaymentOutcome } from '../../types/payment';
import type { ThunkDeps } from '../../store';
import { MESSAGES } from '../../utils/errors';
import { SLOW_NOTICE_DELAY_MS } from '../../utils/constants';
import { renderWithStore } from '../../test/renderWithStore';
import Checkout from './Checkout';

const declined: PaymentOutcome = { kind: 'failed', reason: 'Insufficient funds' };
const success: PaymentOutcome = { kind: 'success', processedAt: '2026-12-17T10:00:00.000Z' };
const timeout: PaymentOutcome = { kind: 'timeout', message: MESSAGES.timeout };

function setup(outcomes: PaymentOutcome[], deps: Partial<ThunkDeps> = {}) {
  const sendPayment = vi.fn<ThunkDeps['sendPayment']>(async () => outcomes.shift() ?? success);
  let id = 0;
  const user = userEvent.setup();
  const utils = renderWithStore(<Checkout />, {
    sendPayment,
    createId: () => `txn-${(id += 1)}`,
    ...deps,
  });
  return { user, sendPayment, ...utils };
}

async function fillAndPay(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Cardholder name'), 'Yash Saini');
  await user.type(screen.getByLabelText('Card number'), '4242424242424242');
  await user.type(screen.getByLabelText('Expiry (MM/YY)'), '1230');
  await user.type(screen.getByLabelText('CVV'), '123');
  await user.type(screen.getByLabelText('Amount'), '500');
  await user.click(screen.getByRole('button', { name: /pay/i }));
}

describe('Checkout flow', () => {
  it('fills the card number from a pickable test card', async () => {
    const { user } = setup([]);
    const mastercard = screen.getByRole('button', { name: /use test card 5555/i });
    expect(mastercard).toHaveAttribute('aria-pressed', 'false');

    await user.click(mastercard);
    expect(screen.getByLabelText('Card number')).toHaveValue('5555 5555 5555 4444');
    expect(mastercard).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows success, focuses the heading, and "New payment" returns focus to a fresh form', async () => {
    const { user } = setup([success]);
    await fillAndPay(user);

    const heading = await screen.findByRole('heading', { name: 'Payment successful' });
    expect(heading).toHaveFocus();
    expect(screen.getByText('txn-1')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Payment of ₹500.00 was successful.');

    await user.click(screen.getByRole('button', { name: 'New payment' }));
    const name = screen.getByLabelText('Cardholder name');
    expect(name).toHaveFocus();
    expect(name).toHaveValue('');
  });

  it('retries with the same ID and disables retry after 3 attempts', async () => {
    const { user, sendPayment } = setup([declined, timeout, declined]);
    await fillAndPay(user);

    expect(await screen.findByRole('heading', { name: 'Payment failed' })).toHaveFocus();
    expect(screen.getByText('Insufficient funds')).toBeInTheDocument();
    expect(screen.getByText('Attempt 1 of 3')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry payment' }));
    expect(await screen.findByRole('heading', { name: 'Payment timed out' })).toHaveFocus();
    expect(screen.getByText('Attempt 2 of 3')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry payment' }));
    await screen.findByText('Attempt 3 of 3');
    expect(screen.getByRole('button', { name: 'Retry payment' })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent(MESSAGES.finalFailure);

    const ids = sendPayment.mock.calls.map(([payload]) => payload.transactionId);
    expect(ids).toEqual(['txn-1', 'txn-1', 'txn-1']);
  });

  it('words a network error differently from a bank decline', async () => {
    const { user } = setup([{ kind: 'network', message: MESSAGES.networkDuringRequest }]);
    await fillAndPay(user);

    expect(await screen.findByRole('heading', { name: 'Connection problem' })).toBeInTheDocument();
    expect(screen.queryByText(/declined/i)).not.toBeInTheDocument();
  });

  it('shows an offline notice and keeps the form when offline at submit', async () => {
    const { user, sendPayment } = setup([], { isOnline: () => false });
    await fillAndPay(user);

    expect(screen.getByRole('alert')).toHaveTextContent(MESSAGES.offline);
    expect(screen.getByLabelText('Card number')).toHaveValue('4242 4242 4242 4242');
    expect(sendPayment).not.toHaveBeenCalled();
  });

  it('shows processing with a "taking longer" note after 3 seconds', async () => {
    let finish: (outcome: PaymentOutcome) => void = () => undefined;
    const pending = new Promise<PaymentOutcome>((resolve) => {
      finish = resolve;
    });
    // Fake timers from the start, so the processing view's 3 s timer is one we control.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const { user } = setup([], { sendPayment: () => pending });
      await fillAndPay(user);

      expect(screen.getByRole('heading', { name: 'Processing your payment' })).toHaveFocus();
      expect(screen.queryByLabelText('Card number')).not.toBeInTheDocument();
      expect(screen.queryByText(/taking longer/i)).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(SLOW_NOTICE_DELAY_MS);
      });
      expect(screen.getByText(/taking longer than usual/i)).toBeInTheDocument();

      await act(async () => finish(success));
      expect(screen.getByRole('heading', { name: 'Payment successful' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
