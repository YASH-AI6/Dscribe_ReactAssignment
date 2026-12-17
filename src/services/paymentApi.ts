import type { PaymentFormValues, PaymentPayload } from '../types/payment';
import { MESSAGES } from '../utils/errors';
import { digitsOnly } from '../utils/formatters';
import { mockGateway, type GatewayResponse } from './mockGateway';

/** The frontend stops waiting after this long, even if the gateway is still busy. */
export const PAYMENT_TIMEOUT_MS = 6_000;

/** Every way a payment attempt can end, already translated for the UI. */
export type PaymentOutcome =
  | { kind: 'success'; processedAt: string }
  | { kind: 'failed'; reason: string }
  | { kind: 'timeout'; message: string }
  | { kind: 'network'; message: string };

export type Gateway = (payload: PaymentPayload, signal: AbortSignal) => Promise<GatewayResponse>;

// Why we aborted. Using our own reasons lets us tell a timeout from a dropped connection.
const ABORT_TIMEOUT = 'timeout';
const ABORT_OFFLINE = 'offline';

export const isOnline = (): boolean => typeof navigator === 'undefined' || navigator.onLine;

export function toPaymentPayload(
  values: PaymentFormValues,
  transactionId: string,
  attempt: number,
): PaymentPayload {
  return {
    transactionId,
    attempt,
    cardholderName: values.cardholderName.trim(),
    cardNumber: digitsOnly(values.cardNumber),
    expiry: values.expiry,
    cvv: values.cvv,
    amount: Number(values.amount),
    currency: values.currency,
  };
}

/**
 * Sends one attempt to the gateway with a 6 s deadline.
 * Never throws: every result, including surprises, comes back as a PaymentOutcome.
 */
export async function sendPayment(
  payload: PaymentPayload,
  gateway: Gateway = mockGateway,
): Promise<PaymentOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(ABORT_TIMEOUT), PAYMENT_TIMEOUT_MS);
  const onOffline = () => controller.abort(ABORT_OFFLINE);
  window.addEventListener('offline', onOffline);

  try {
    const response = await gateway(payload, controller.signal);
    return response.status === 'success'
      ? { kind: 'success', processedAt: response.processedAt }
      : { kind: 'failed', reason: response.reason };
  } catch {
    if (controller.signal.reason === ABORT_TIMEOUT) return { kind: 'timeout', message: MESSAGES.timeout };
    if (controller.signal.reason === ABORT_OFFLINE) {
      return { kind: 'network', message: MESSAGES.networkDuringRequest };
    }
    // Anything else is unexpected; show a calm message rather than the raw error.
    return { kind: 'network', message: MESSAGES.unexpected };
  } finally {
    clearTimeout(timer);
    window.removeEventListener('offline', onOffline);
  }
}
