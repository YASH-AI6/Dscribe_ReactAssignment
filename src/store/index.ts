import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  type ThunkAction,
  type UnknownAction,
} from '@reduxjs/toolkit';
import { loadHistory, saveHistory } from '../services/historyStorage';
import { isOnline, sendPayment } from '../services/paymentApi';
import historyReducer from './historySlice';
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

const rootReducer = combineReducers({
  payment: paymentReducer,
  history: historyReducer,
  ui: uiReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const createAppStore = (deps: Partial<ThunkDeps> = {}) => {
  // Write history to localStorage whenever it changes — and only then.
  const persistence = createListenerMiddleware<RootState>();
  persistence.startListening({
    predicate: (_action, current, previous) => current.history !== previous.history,
    effect: (_action, api) => {
      saveHistory(api.getState().history.items);
    },
  });

  return configureStore({
    reducer: rootReducer,
    preloadedState: { history: { items: loadHistory() } },
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: { ...defaultDeps, ...deps } } }).prepend(persistence.middleware),
  });
};

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, ThunkDeps, UnknownAction>;
