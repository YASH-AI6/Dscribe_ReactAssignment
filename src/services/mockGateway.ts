import type { PaymentPayload } from '../types/payment';

// Behaviour of the pretend bank, straight from the PRD.
export const GATEWAY_DELAY_MS = 2_000;
export const SLOW_RESPONSE_DELAY_MS = 8_000;
export const SUCCESS_CHANCE = 0.6;
export const FAILURE_CHANCE = 0.25; // the remaining 15% is a slow response

export const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by the issuing bank',
  'Incorrect card details',
  'Transaction limit exceeded',
] as const;

export type GatewayResponse =
  | { status: 'success'; transactionId: string; processedAt: string }
  | { status: 'failed'; transactionId: string; reason: string };

/** Lets tests decide the outcome instead of relying on Math.random. */
export type RandomSource = () => number;

const abortError = () => new DOMException('The payment request was aborted', 'AbortError');

/**
 * A fake payment processor. Resolves after a delay, and if the caller aborts,
 * clears its timer and rejects with an AbortError — just like fetch would.
 */
export function mockGateway(
  payload: PaymentPayload,
  signal: AbortSignal,
  random: RandomSource = Math.random,
): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError());
      return;
    }

    const roll = random();
    const { transactionId } = payload;

    let delay = GATEWAY_DELAY_MS;
    let respond: () => GatewayResponse;

    if (roll < SUCCESS_CHANCE) {
      respond = () => ({ status: 'success', transactionId, processedAt: new Date().toISOString() });
    } else if (roll < SUCCESS_CHANCE + FAILURE_CHANCE) {
      const reason = FAILURE_REASONS[Math.floor(random() * FAILURE_REASONS.length)] ?? FAILURE_REASONS[0];
      respond = () => ({ status: 'failed', transactionId, reason });
    } else {
      // Slow bank: it would eventually succeed, but the frontend gives up first.
      delay = SLOW_RESPONSE_DELAY_MS;
      respond = () => ({ status: 'success', transactionId, processedAt: new Date().toISOString() });
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };

    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve(respond());
    }, delay);

    signal.addEventListener('abort', onAbort, { once: true });
  });
}
