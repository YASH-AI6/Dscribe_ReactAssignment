import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setTheme, type Theme } from '../store/uiSlice';
import { readString, writeString } from '../utils/storage';

/** Same key the inline script in index.html reads before first paint. */
export const THEME_STORAGE_KEY = 'dflow:theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

const isTheme = (value: string | null): value is Theme => value === 'light' || value === 'dark';

/**
 * Follows the system theme until the user picks one; after that, their choice wins
 * and is remembered across visits.
 */
export function useTheme() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  // Keep the <html> class in sync with the store.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // While the user hasn't chosen, track live changes to the OS setting.
  useEffect(() => {
    if (isTheme(readString(THEME_STORAGE_KEY)) || typeof window.matchMedia !== 'function') return;

    const media = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (!isTheme(readString(THEME_STORAGE_KEY))) dispatch(setTheme(event.matches ? 'dark' : 'light'));
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [dispatch]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    writeString(THEME_STORAGE_KEY, next);
    dispatch(setTheme(next));
  }, [dispatch, theme]);

  return { theme, toggleTheme };
}
