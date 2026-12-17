import type { PaymentFormValues } from '../types/payment';
import { MESSAGES } from '../utils/errors';
import { mockGateway, SLOW_RESPONSE_DELAY_MS } from './mockGateway';
import { PAYMENT_TIMEOUT_MS, sendPayment, toPaymentPayload, type Gateway } from './paymentApi';

const values: PaymentFormValues = {
  cardholderName: '  Yash Saini ',
  cardNumber: '4242 4242 4242 4242',
  expiry: '12/30',
  cvv: '123',
  amount: '499.50',
  currency: 'USD',
};
const payload = toPaymentPayload(values, 'txn-1', 1);

const gatewayWith = (roll: number): Gateway => (p, signal) => mockGateway(p, signal, () => roll);

describe('toPaymentPayload', () => {
  it('sends clean digits, a number amount and the trimmed name', () => {
    expect(payload).toEqual({
      transactionId: 'txn-1',
      attempt: 1,
      cardholderName: 'Yash Saini',
      cardNumber: '4242424242424242',
      expiry: '12/30',
      cvv: '123',
      amount: 499.5,
      currency: 'USD',
    });
  });
});

describe('sendPayment', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('maps a gateway success', async () => {
    const result = sendPayment(payload, gatewayWith(0.1));
    await vi.advanceTimersByTimeAsync(2_000);
    await expect(result).resolves.toMatchObject({ kind: 'success' });
  });

  it('maps a gateway decline to "failed" with its reason', async () => {
    const result = sendPayment(payload, gatewayWith(0.6));
    await vi.advanceTimersByTimeAsync(2_000);
    await expect(result).resolves.toEqual({ kind: 'failed', reason: expect.any(String) });
  });

  it('aborts a slow gateway at exactly 6 seconds', async () => {
    const onDone = vi.fn();
    sendPayment(payload, gatewayWith(0.9)).then(onDone);

    await vi.advanceTimersByTimeAsync(PAYMENT_TIMEOUT_MS - 1);
    expect(onDone).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onDone).toHaveBeenCalledWith({ kind: 'timeout', message: MESSAGES.timeout });
    // The gateway's own 8 s timer was cleaned up by the abort.
    expect(vi.getTimerCount()).toBe(0);
    expect(PAYMENT_TIMEOUT_MS).toBeLessThan(SLOW_RESPONSE_DELAY_MS);
  });

  it('treats losing the connection mid-request as a network error, not a decline', async () => {
    const result = sendPayment(payload, gatewayWith(0.1));
    window.dispatchEvent(new Event('offline'));
    await expect(result).resolves.toEqual({ kind: 'network', message: MESSAGES.networkDuringRequest });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never leaks a raw error to the caller', async () => {
    const broken: Gateway = () => Promise.reject(new TypeError('socket hang up'));
    await expect(sendPayment(payload, broken)).resolves.toEqual({
      kind: 'network',
      message: MESSAGES.unexpected,
    });
  });
});
