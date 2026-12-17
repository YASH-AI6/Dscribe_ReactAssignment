import { createSlice } from '@reduxjs/toolkit';
import { MAX_HISTORY_ITEMS } from '../services/historyStorage';
import type { Transaction } from '../types/payment';
import { attemptSettled, attemptStarted } from './paymentSlice';

export interface HistoryState {
  /** Newest first. One entry per transaction ID, however many attempts it took. */
  items: Transaction[];
}

const initialState: HistoryState = { items: [] };

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {},
  // History has no actions of its own: it simply follows the payment lifecycle.
  extraReducers: (builder) => {
    builder
      .addCase(attemptStarted, (state, { payload }) => {
        const { transactionId, attempt, summary, at } = payload;
        const existing = state.items.find((item) => item.id === transactionId);

        if (existing) {
          // A retry: update the same entry instead of adding a duplicate.
          existing.status = 'processing';
          existing.attempts = attempt;
          existing.updatedAt = at;
          delete existing.failureReason;
          return;
        }

        state.items.unshift({
          id: transactionId,
          ...summary,
          status: 'processing',
          attempts: attempt,
          createdAt: at,
          updatedAt: at,
        });
        state.items.splice(MAX_HISTORY_ITEMS);
      })
      .addCase(attemptSettled, (state, { payload }) => {
        const { transactionId, outcome, at } = payload;
        const entry = state.items.find((item) => item.id === transactionId);
        if (!entry) return;

        entry.updatedAt = at;
        switch (outcome.kind) {
          case 'success':
            entry.status = 'success';
            break;
          case 'failed':
            entry.status = 'failed';
            entry.failureReason = outcome.reason;
            break;
          case 'network':
            entry.status = 'failed';
            entry.failureReason = outcome.message;
            break;
          case 'timeout':
            entry.status = 'timeout';
            entry.failureReason = outcome.message;
            break;
        }
      });
  },
});

export const selectHistory = (state: { history: HistoryState }) => state.history.items;

export default historySlice.reducer;
