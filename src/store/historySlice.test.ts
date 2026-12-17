import type { PaymentOutcome } from '../services/paymentApi';
import { HISTORY_STORAGE_KEY } from '../services/historyStorage';
import type { PaymentFormValues } from '../types/payment';
import { createAppStore, type ThunkDeps } from './index';
import { paymentReset, submitPayment } from './paymentSlice';

const values: PaymentFormValues = {
  cardholderName: 'Yash Saini',
  cardNumber: '4242 4242 4242 4242',
  expiry: '12/30',
  cvv: '123',
  amount: '750',
  currency: 'USD',
};

function makeStore(outcomes: PaymentOutcome[]) {
  let id = 0;
  const deps: Partial<ThunkDeps> = {
    sendPayment: async () => outcomes.shift() ?? { kind: 'success', processedAt: 'now' },
    createId: () => `txn-${(id += 1)}`,
    isOnline: () => true,
  };
  return createAppStore(deps);
}

describe('history', () => {
  it('keeps one entry per transaction across retries', async () => {
    const store = makeStore([{ kind: 'failed', reason: 'Insufficient funds' }, { kind: 'success', processedAt: 'now' }]);

    await store.dispatch(submitPayment(values, 'new'));
    expect(store.getState().history.items).toEqual([
      expect.objectContaining({ id: 'txn-1', status: 'failed', attempts: 1, failureReason: 'Insufficient funds' }),
    ]);

    await store.dispatch(submitPayment(values, 'retry'));
    const { items } = store.getState().history;
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id: 'txn-1', status: 'success', attempts: 2 });
    expect(items[0]).not.toHaveProperty('failureReason');
  });

  it('adds new payments to the top', async () => {
    const store = makeStore([]);
    await store.dispatch(submitPayment(values, 'new'));
    store.dispatch(paymentReset());
    await store.dispatch(submitPayment(values, 'new'));

    expect(store.getState().history.items.map((t) => t.id)).toEqual(['txn-2', 'txn-1']);
  });

  it('survives a "refresh" (a new store reading localStorage)', async () => {
    const first = makeStore([]);
    await first.dispatch(submitPayment(values, 'new'));

    const afterRefresh = makeStore([]);
    expect(afterRefresh.getState().history.items).toEqual([
      expect.objectContaining({ id: 'txn-1', status: 'success', amount: 750, currency: 'USD', last4: '4242' }),
    ]);
  });

  it('never writes card secrets to localStorage', async () => {
    const store = makeStore([]);
    await store.dispatch(submitPayment(values, 'new'));

    const saved = localStorage.getItem(HISTORY_STORAGE_KEY) ?? '';
    expect(saved).toContain('txn-1');
    expect(saved).not.toContain('4242424242424242');
    expect(saved).not.toContain('12/30');
    expect(saved).not.toMatch(/"cvv"|"cardNumber"|"expiry"/);
  });
});
