import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore, type ThunkDeps } from '../store';

/** Renders a component with its own fresh store, optionally with fake side effects. */
export function renderWithStore(ui: ReactElement, deps: Partial<ThunkDeps> = {}) {
  const store = createAppStore({ isOnline: () => true, ...deps });
  return { store, ...render(<Provider store={store}>{ui}</Provider>) };
}
