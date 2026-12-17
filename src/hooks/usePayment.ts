import { useCallback, useRef } from 'react';
import type { PaymentFormValues } from '../types/payment';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  MAX_ATTEMPTS,
  paymentReset,
  selectCanRetry,
  selectPayment,
  submitPayment,
  type PaymentState,
} from '../store/paymentSlice';
import { formatCurrency } from '../utils/formatters';

/** One sentence for the screen-reader live region, describing where the payment is now. */
export function describeStatus(payment: PaymentState): string {
  const { status, summary, attempt } = payment;
  if (status === 'idle' || !summary) return '';

  const amount = formatCurrency(summary.amount, summary.currency);
  const attemptText = `Attempt ${attempt} of ${MAX_ATTEMPTS}.`;
  switch (status) {
    case 'processing':
      return `Processing payment of ${amount}. ${attemptText}`;
    case 'success':
      return `Payment of ${amount} was successful.`;
    case 'failed':
      return `Payment failed. ${payment.failureMessage ?? ''} ${attemptText}`.trim();
    case 'timeout':
      return `Payment timed out. ${attemptText}`;
  }
}

/**
 * The checkout's link to the payment lifecycle.
 * The last card values are kept in a ref — in memory only — so Retry can resend them
 * without the card ever touching Redux or storage.
 */
export function usePayment() {
  const dispatch = useAppDispatch();
  const payment = useAppSelector(selectPayment);
  const canRetry = useAppSelector(selectCanRetry);
  const lastValues = useRef<PaymentFormValues | null>(null);

  const pay = useCallback(
    (values: PaymentFormValues) => {
      lastValues.current = values;
      void dispatch(submitPayment(values, 'new'));
    },
    [dispatch],
  );

  const retry = useCallback(() => {
    if (lastValues.current) void dispatch(submitPayment(lastValues.current, 'retry'));
  }, [dispatch]);

  const startNewPayment = useCallback(() => {
    lastValues.current = null;
    dispatch(paymentReset());
  }, [dispatch]);

  return { payment, canRetry, announcement: describeStatus(payment), pay, retry, startNewPayment };
}
