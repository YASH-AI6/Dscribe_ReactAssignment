import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CardType, Currency, PaymentFormValues, PaymentStatus } from '../types/payment';
import type { PaymentOutcome } from '../services/paymentApi';
import { toPaymentPayload } from '../services/paymentApi';
import { detectCardType } from '../utils/cardType';
import { MESSAGES } from '../utils/errors';
import { digitsOnly, getLast4 } from '../utils/formatters';
import type { AppThunk, RootState } from './index';

/** "Maximum 3 attempts" includes the first one. */
export const MAX_ATTEMPTS = 3;

/** Safe-to-show details of the current payment. No card number, CVV or expiry. */
export interface PaymentSummary {
  amount: number;
  currency: Currency;
  cardType: CardType;
  last4: string;
  cardholderName: string;
}

export type FailureKind = 'gateway' | 'network';

export interface PaymentState {
  status: PaymentStatus;
  transactionId: string | null;
  attempt: number;
  summary: PaymentSummary | null;
  createdAt: string | null;
  updatedAt: string | null;
  /** Gateway decline vs. connection problem — the UI words them differently. */
  failureKind: FailureKind | null;
  failureMessage: string | null;
  /** Shown on the form when we refuse to start because the device is offline. */
  offlineNotice: string | null;
}

const initialState: PaymentState = {
  status: 'idle',
  transactionId: null,
  attempt: 0,
  summary: null,
  createdAt: null,
  updatedAt: null,
  failureKind: null,
  failureMessage: null,
  offlineNotice: null,
};

interface AttemptStartedPayload {
  transactionId: string;
  attempt: number;
  summary: PaymentSummary;
  at: string;
}

interface AttemptSettledPayload {
  outcome: PaymentOutcome;
  at: string;
}

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    attemptStarted(state, action: PayloadAction<AttemptStartedPayload>) {
      const { transactionId, attempt, summary, at } = action.payload;
      state.status = 'processing';
      state.transactionId = transactionId;
      state.attempt = attempt;
      state.summary = summary;
      state.createdAt = attempt === 1 ? at : (state.createdAt ?? at);
      state.updatedAt = at;
      state.failureKind = null;
      state.failureMessage = null;
      state.offlineNotice = null;
    },
    attemptSettled(state, action: PayloadAction<AttemptSettledPayload>) {
      const { outcome, at } = action.payload;
      state.updatedAt = at;
      switch (outcome.kind) {
        case 'success':
          state.status = 'success';
          break;
        case 'failed':
          state.status = 'failed';
          state.failureKind = 'gateway';
          state.failureMessage = outcome.reason;
          break;
        case 'network':
          state.status = 'failed';
          state.failureKind = 'network';
          state.failureMessage = outcome.message;
          break;
        case 'timeout':
          state.status = 'timeout';
          state.failureMessage = outcome.message;
          break;
      }
    },
    blockedOffline(state) {
      state.offlineNotice = MESSAGES.offline;
    },
    dismissOfflineNotice(state) {
      state.offlineNotice = null;
    },
    /** "New payment": forget the old transaction so the next submit gets a fresh ID. */
    paymentReset() {
      return initialState;
    },
  },
});

export const { attemptStarted, attemptSettled, blockedOffline, dismissOfflineNotice, paymentReset } =
  paymentSlice.actions;
export default paymentSlice.reducer;

// ---- Selectors ----

export const selectPayment = (state: RootState) => state.payment;

export const selectCanRetry = (state: RootState): boolean => {
  const { status, attempt } = state.payment;
  return (status === 'failed' || status === 'timeout') && attempt < MAX_ATTEMPTS;
};

export const selectAttemptsExhausted = (state: RootState): boolean => {
  const { status, attempt } = state.payment;
  return (status === 'failed' || status === 'timeout') && attempt >= MAX_ATTEMPTS;
};

// ---- Thunks ----

const toSummary = (values: PaymentFormValues): PaymentSummary => ({
  amount: Number(values.amount),
  currency: values.currency,
  cardType: detectCardType(digitsOnly(values.cardNumber)),
  last4: getLast4(values.cardNumber),
  cardholderName: values.cardholderName.trim(),
});

export type SubmitMode = 'new' | 'retry';

/**
 * Runs one payment attempt. The card values arrive as an argument and are never
 * put in the store — only the safe summary is.
 *
 * Guards: nothing happens while a request is in flight (double submit), a retry
 * needs an existing transaction with attempts left, and offline uses no attempt.
 */
export const submitPayment =
  (values: PaymentFormValues, mode: SubmitMode): AppThunk<Promise<void>> =>
  async (dispatch, getState, { sendPayment, createId, now, isOnline }) => {
    const current = getState().payment;
    if (current.status === 'processing') return;
    if (mode === 'retry' && (!current.transactionId || current.attempt >= MAX_ATTEMPTS)) return;

    if (!isOnline()) {
      dispatch(blockedOffline());
      return;
    }

    const transactionId = mode === 'retry' && current.transactionId ? current.transactionId : createId();
    const attempt = mode === 'retry' ? current.attempt + 1 : 1;

    dispatch(attemptStarted({ transactionId, attempt, summary: toSummary(values), at: now() }));
    const outcome = await sendPayment(toPaymentPayload(values, transactionId, attempt));
    dispatch(attemptSettled({ outcome, at: now() }));
  };
