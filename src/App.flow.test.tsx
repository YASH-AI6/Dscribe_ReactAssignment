import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { GATEWAY_DELAY_MS } from './services/mockGateway';
import { PAYMENT_TIMEOUT_MS } from './services/paymentApi';
import { renderWithStore } from './test/renderWithStore';
import { SLOW_NOTICE_DELAY_MS } from './utils/constants';

/**
 * End-to-end style tests: the real store, the real paymentApi and the real mockGateway.
 * Only Math.random (to pick the outcome) and the clock are controlled.
 */
describe('Payment flow (integration)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const setup = () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderWithStore(<App />);
    return user;
  };

  /** Fills the form using only the keyboard, the way a keyboard user would. */
  async function fillWithKeyboard(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByLabelText('Cardholder name'));
    await user.keyboard('Yash Saini');
    await user.tab();
    expect(screen.getByLabelText('Card number')).toHaveFocus();
    await user.keyboard('5555555555554444');
    await user.tab();
    expect(screen.getByLabelText('Expiry (MM/YY)')).toHaveFocus();
    await user.keyboard('1230');
    await user.tab();
    expect(screen.getByLabelText('CVV')).toHaveFocus();
    await user.keyboard('123');
    await user.tab();
    expect(screen.getByLabelText('Amount')).toHaveFocus();
    await user.keyboard('1999.99');
  }

  const advance = (ms: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });

  it('pays by keyboard, shows success and records it in history', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1); // success bucket
    const user = setup();

    await fillWithKeyboard(user);
    await user.keyboard('{Enter}');

    expect(screen.getByRole('heading', { name: 'Processing your payment' })).toHaveFocus();
    await advance(GATEWAY_DELAY_MS);

    expect(screen.getByRole('heading', { name: 'Payment successful' })).toHaveFocus();

    const history = screen.getByRole('region', { name: 'Transaction history' });
    const row = within(history).getByRole('button', { name: /view details of payment/i });
    expect(row).toHaveTextContent('₹1,999.99');
    expect(row).toHaveTextContent('Successful');

    await user.click(row);
    expect(screen.getByRole('dialog', { name: 'Transaction details' })).toHaveTextContent('Mastercard •••• 4444');
  });

  it('warns at 3 s and times out at 6 s when the bank is slow', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.95); // slow bucket (8 s)
    const user = setup();

    await fillWithKeyboard(user);
    await user.keyboard('{Enter}');

    await advance(SLOW_NOTICE_DELAY_MS);
    expect(screen.getByText(/taking longer than usual/i)).toBeInTheDocument();

    await advance(PAYMENT_TIMEOUT_MS - SLOW_NOTICE_DELAY_MS);
    expect(screen.getByRole('heading', { name: 'Payment timed out' })).toHaveFocus();
    expect(screen.getByText('Attempt 1 of 3')).toBeInTheDocument();

    const history = screen.getByRole('region', { name: 'Transaction history' });
    expect(within(history).getByText('Timed out')).toBeInTheDocument();
  });

  it('a decline followed by a successful retry leaves a single history entry', async () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.7); // failed bucket
    const user = setup();

    await fillWithKeyboard(user);
    await user.keyboard('{Enter}');
    await advance(GATEWAY_DELAY_MS);
    expect(screen.getByRole('heading', { name: 'Payment failed' })).toBeInTheDocument();

    random.mockReturnValue(0.1);
    await user.click(screen.getByRole('button', { name: 'Retry payment' }));
    await advance(GATEWAY_DELAY_MS);
    expect(screen.getByRole('heading', { name: 'Payment successful' })).toBeInTheDocument();

    const history = screen.getByRole('region', { name: 'Transaction history' });
    expect(within(history).getAllByRole('button', { name: /view details of payment/i })).toHaveLength(1);
    expect(within(history).getByText('Successful')).toBeInTheDocument();
  });
});
