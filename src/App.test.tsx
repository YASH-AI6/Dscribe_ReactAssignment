import { screen } from '@testing-library/react';
import App from './App';
import { renderWithStore } from './test/renderWithStore';

describe('App', () => {
  it('renders the hero, checkout and history with the demo label visible', () => {
    renderWithStore(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payments that just flow.');
    expect(screen.getByRole('link', { name: /try the checkout/i })).toHaveAttribute('href', '#checkout');
    expect(screen.getByRole('form', { name: 'Checkout' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Transaction history' })).toBeInTheDocument();
    expect(screen.getAllByText(/demo mode, no real money is charged/i).length).toBeGreaterThan(0);
  });

  it('offers a skip link and a theme toggle', () => {
    renderWithStore(<App />);
    expect(screen.getByRole('link', { name: 'Skip to checkout' })).toHaveAttribute('href', '#checkout');
    expect(screen.getByRole('button', { name: /switch to (dark|light) theme/i })).toBeInTheDocument();
  });
});
