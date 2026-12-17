import type { Transaction } from '../types/payment';
import { MESSAGES } from '../utils/errors';
import { HISTORY_STORAGE_KEY, MAX_HISTORY_ITEMS, loadHistory, saveHistory } from './historyStorage';

const entry = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: 'txn-1',
  amount: 499,
  currency: 'INR',
  status: 'success',
  attempts: 1,
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:02.000Z',
  cardType: 'visa',
  last4: '4242',
  cardholderName: 'Yash Saini',
  ...overrides,
});

describe('historyStorage', () => {
  it('round-trips saved history', () => {
    saveHistory([entry()]);
    expect(loadHistory()).toEqual([entry()]);
  });

  it('returns an empty list for missing or corrupt data', () => {
    expect(loadHistory()).toEqual([]);
    localStorage.setItem(HISTORY_STORAGE_KEY, '{not json');
    expect(loadHistory()).toEqual([]);
    localStorage.setItem(HISTORY_STORAGE_KEY, '{"an":"object"}');
    expect(loadHistory()).toEqual([]);
  });

  it('drops malformed entries and duplicate IDs but keeps the good ones', () => {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify([entry(), entry(), { id: 'bad' }, null, entry({ id: 'txn-2', last4: '12' })]),
    );
    expect(loadHistory()).toEqual([entry()]);
  });

  it('strips fields that should never be stored, like a card number or CVV', () => {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify([{ ...entry(), cardNumber: '4242424242424242', cvv: '123', expiry: '12/30' }]),
    );
    const [loaded] = loadHistory();
    expect(loaded).toEqual(entry());
    expect(loaded).not.toHaveProperty('cvv');
  });

  it('marks a payment left in "processing" by a refresh as timed out', () => {
    saveHistory([entry({ status: 'processing' })]);
    expect(loadHistory()).toEqual([entry({ status: 'timeout', failureReason: MESSAGES.interrupted })]);
  });

  it('keeps at most the newest entries', () => {
    saveHistory(Array.from({ length: MAX_HISTORY_ITEMS + 5 }, (_, i) => entry({ id: `txn-${i}` })));
    expect(loadHistory()).toHaveLength(MAX_HISTORY_ITEMS);
  });

  it('does not crash when localStorage is unavailable', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(loadHistory()).toEqual([]);
    expect(saveHistory([entry()])).toBe(false);

    getItem.mockRestore();
    setItem.mockRestore();
  });
});
