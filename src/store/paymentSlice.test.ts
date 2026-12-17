import type { PaymentOutcome } from '../services/paymentApi';
import type { PaymentFormValues } from '../types/payment';
import { MESSAGES } from '../utils/errors';
import { createAppStore, type ThunkDeps } from './index';
import {
  MAX_ATTEMPTS,
  paymentReset,
  selectAttemptsExhausted,
  selectCanRetry,
  submitPayment,
} from './paymentSlice';

const values: PaymentFormValues = {
  cardholderName: 'Yash Saini',
  cardNumber: '3782 822463 10005',
  expiry: '12/30',
  cvv: '1234',
  amount: '250',
  currency: 'INR',
};

/** A store whose gateway answers with whatever outcomes we queue up. */
function setup(outcomes: PaymentOutcome[], overrides: Partial<ThunkDeps> = {}) {
  const sendPayment = vi.fn<ThunkDeps['sendPayment']>(async () => outcomes.shift() ?? { kind: 'success', processedAt: 'now' });
  let idCounter = 0;
  const store = createAppStore({
    sendPayment,
    createId: () => `txn-${(idCounter += 1)}`,
    now: () => '2026-12-17T10:00:00.000Z',
    isOnline: () => true,
    ...overrides,
  });
  return { store, sendPayment };
}

const declined: PaymentOutcome = { kind: 'failed', reason: 'Insufficient funds' };

describe('submitPayment', () => {
  it('creates a transaction ID and stores only a safe summary', async () => {
    const { store } = setup([{ kind: 'success', processedAt: 'now' }]);
    await store.dispatch(submitPayment(values, 'new'));

    const state = store.getState().payment;
    expect(state).toMatchObject({ status: 'success', transactionId: 'txn-1', attempt: 1 });
    expect(state.summary).toEqual({
      amount: 250,
      currency: 'INR',
      cardType: 'amex',
      last4: '0005',
      cardholderName: 'Yash Saini',
    });
    // Card secrets must never end up in Redux.
    const serialised = JSON.stringify(store.getState());
    expect(serialised).not.toContain('378282246310005');
    expect(serialised).not.toContain('1234');
    expect(serialised).not.toContain('12/30');
  });

  it('reuses the same transaction ID on retry and counts attempts', async () => {
    const { store, sendPayment } = setup([declined, { kind: 'timeout', message: 'slow' }, declined]);

    await store.dispatch(submitPayment(values, 'new'));
    expect(store.getState().payment).toMatchObject({ status: 'failed', failureKind: 'gateway', attempt: 1 });
    expect(selectCanRetry(store.getState())).toBe(true);

    await store.dispatch(submitPayment(values, 'retry'));
    expect(store.getState().payment).toMatchObject({ status: 'timeout', attempt: 2, transactionId: 'txn-1' });

    await store.dispatch(submitPayment(values, 'retry'));
    expect(store.getState().payment).toMatchObject({ attempt: MAX_ATTEMPTS, transactionId: 'txn-1' });

    const sentIds = sendPayment.mock.calls.map(([payload]) => payload.transactionId);
    expect(sentIds).toEqual(['txn-1', 'txn-1', 'txn-1']);
  });

  it('stops after 3 attempts', async () => {
    const { store, sendPayment } = setup([declined, declined, declined, declined]);
    await store.dispatch(submitPayment(values, 'new'));
    await store.dispatch(submitPayment(values, 'retry'));
    await store.dispatch(submitPayment(values, 'retry'));

    expect(selectCanRetry(store.getState())).toBe(false);
    expect(selectAttemptsExhausted(store.getState())).toBe(true);

    await store.dispatch(submitPayment(values, 'retry'));
    expect(sendPayment).toHaveBeenCalledTimes(MAX_ATTEMPTS);
    expect(store.getState().payment.attempt).toBe(MAX_ATTEMPTS);
  });

  it('ignores a second submit while the first is still processing', async () => {
    const { store, sendPayment } = setup([]);
    const first = store.dispatch(submitPayment(values, 'new'));
    const second = store.dispatch(submitPayment(values, 'new'));
    await Promise.all([first, second]);

    expect(sendPayment).toHaveBeenCalledTimes(1);
    expect(store.getState().payment.transactionId).toBe('txn-1');
  });

  it('does not use an attempt when offline at submit', async () => {
    const { store, sendPayment } = setup([], { isOnline: () => false });
    await store.dispatch(submitPayment(values, 'new'));

    expect(sendPayment).not.toHaveBeenCalled();
    expect(store.getState().payment).toMatchObject({ status: 'idle', attempt: 0, offlineNotice: MESSAGES.offline });
  });

  it('keeps network errors separate from gateway declines', async () => {
    const { store } = setup([{ kind: 'network', message: MESSAGES.networkDuringRequest }]);
    await store.dispatch(submitPayment(values, 'new'));
    expect(store.getState().payment).toMatchObject({
      status: 'failed',
      failureKind: 'network',
      failureMessage: MESSAGES.networkDuringRequest,
    });
  });

  it('starts a fresh transaction ID after "New payment"', async () => {
    const { store } = setup([declined, { kind: 'success', processedAt: 'now' }]);
    await store.dispatch(submitPayment(values, 'new'));
    store.dispatch(paymentReset());
    expect(store.getState().payment.status).toBe('idle');

    await store.dispatch(submitPayment(values, 'new'));
    expect(store.getState().payment).toMatchObject({ transactionId: 'txn-2', attempt: 1 });
  });
});
