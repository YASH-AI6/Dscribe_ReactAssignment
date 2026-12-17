import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';
import { isOnline, sendPayment } from '../services/paymentApi';
import paymentReducer from './paymentSlice';
import uiReducer from './uiSlice';

/**
 * Side effects the thunks depend on, injected through the thunk "extra argument".
 * Tests swap these for fakes; the app uses the real ones.
 */
export interface ThunkDeps {
  sendPayment: typeof sendPayment;
  createId: () => string;
  now: () => string;
  isOnline: () => boolean;
}

const defaultDeps: ThunkDeps = {
  sendPayment,
  createId: () => crypto.randomUUID(),
  now: () => new Date().toISOString(),
  isOnline,
};

const reducer = {
  payment: paymentReducer,
  ui: uiReducer,
};

export const createAppStore = (deps: Partial<ThunkDeps> = {}) =>
  configureStore({
    reducer,
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: { ...defaultDeps, ...deps } } }),
  });

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, ThunkDeps, UnknownAction>;
