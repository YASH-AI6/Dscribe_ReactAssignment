import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './uiSlice';

// Payment and history slices join here in step 4 and 6.
export const createAppStore = () =>
  configureStore({
    reducer: {
      ui: uiReducer,
    },
  });

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
