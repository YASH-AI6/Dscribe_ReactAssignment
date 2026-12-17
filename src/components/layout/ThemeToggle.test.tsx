import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { THEME_STORAGE_KEY } from '../../hooks/useTheme';
import { renderWithStore } from '../../test/renderWithStore';
import ThemeToggle from './ThemeToggle';

describe('ThemeToggle', () => {
  afterEach(() => document.documentElement.classList.remove('dark'));

  it('switches theme, updates <html> and remembers the choice', async () => {
    const user = userEvent.setup();
    renderWithStore(<ThemeToggle />);

    expect(document.documentElement).not.toHaveClass('dark');
    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
