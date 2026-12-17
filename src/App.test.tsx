import { screen } from '@testing-library/react';
import App from './App';
import { renderWithStore } from './test/renderWithStore';

describe('App shell', () => {
  it('shows the headline, the demo-mode label and the checkout', () => {
    renderWithStore(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payments that just flow.');
    expect(screen.getAllByText(/demo mode, no real money is charged/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('form', { name: 'Checkout' })).toBeInTheDocument();
  });
});
