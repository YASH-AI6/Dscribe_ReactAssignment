import { render, screen } from '@testing-library/react';
import App from './App';

describe('App shell', () => {
  it('shows the headline and the demo-mode label', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Payments that just flow.');
    expect(screen.getByText(/demo mode, no real money is charged/i)).toBeInTheDocument();
  });
});
