import type { PaymentPayload } from '../types/payment';
import { FAILURE_REASONS, GATEWAY_DELAY_MS, SLOW_RESPONSE_DELAY_MS, mockGateway } from './mockGateway';

const payload: PaymentPayload = {
  transactionId: 'txn-1',
  cardholderName: 'Yash Saini',
  cardNumber: '4242424242424242',
  expiry: '12/30',
  cvv: '123',
  amount: 499,
  currency: 'INR',
  attempt: 1,
};

// Pretend random numbers that land in each bucket: [0, .6) success, [.6, .85) failed, [.85, 1) slow.
const always = (value: number) => () => value;

describe('mockGateway', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('succeeds after about 2 seconds, not before', async () => {
    const onDone = vi.fn();
    mockGateway(payload, new AbortController().signal, always(0.1)).then(onDone);

    await vi.advanceTimersByTimeAsync(GATEWAY_DELAY_MS - 1);
    expect(onDone).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ status: 'success', transactionId: 'txn-1' }));
  });

  it('fails with a readable reason after about 2 seconds', async () => {
    const result = mockGateway(payload, new AbortController().signal, always(0.7));
    await vi.advanceTimersByTimeAsync(GATEWAY_DELAY_MS);

    const response = await result;
    expect(response.status).toBe('failed');
    expect(FAILURE_REASONS).toContain(response.status === 'failed' ? response.reason : '');
  });

  it('takes 8 seconds on a slow response', async () => {
    const onDone = vi.fn();
    mockGateway(payload, new AbortController().signal, always(0.9)).then(onDone);

    await vi.advanceTimersByTimeAsync(SLOW_RESPONSE_DELAY_MS - 1);
    expect(onDone).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onDone).toHaveBeenCalled();
  });

  it('rejects with AbortError and clears its timer when aborted', async () => {
    const controller = new AbortController();
    const result = mockGateway(payload, controller.signal, always(0.9));
    expect(vi.getTimerCount()).toBe(1);

    controller.abort();

    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects straight away if the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(mockGateway(payload, controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    expect(vi.getTimerCount()).toBe(0);
  });

  // The bucket edges are what make the split 60/25/15.
  it.each([
    [0, 'success', GATEWAY_DELAY_MS],
    [0.59, 'success', GATEWAY_DELAY_MS],
    [0.6, 'failed', GATEWAY_DELAY_MS],
    [0.849, 'failed', GATEWAY_DELAY_MS],
    [0.85, 'success', SLOW_RESPONSE_DELAY_MS],
    [0.999, 'success', SLOW_RESPONSE_DELAY_MS],
  ] as const)('random %s gives %s after %s ms', async (roll, status, delay) => {
    const onDone = vi.fn();
    mockGateway(payload, new AbortController().signal, always(roll)).then(onDone);

    await vi.advanceTimersByTimeAsync(delay - 1);
    expect(onDone).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ status }));
  });
});
