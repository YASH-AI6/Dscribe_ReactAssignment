import { render, screen } from '@testing-library/react';
import { FAILURE_CHANCE, SUCCESS_CHANCE } from '../../services/mockGateway';
import HowItWorks from './HowItWorks';

describe('HowItWorks', () => {
  it('documents the real gateway odds, taken from its constants', () => {
    render(<HowItWorks />);

    expect(screen.getByRole('heading', { name: 'One payment, three possible endings.' })).toBeInTheDocument();
    expect(screen.getByText(`${Math.round(SUCCESS_CHANCE * 100)}% of payments`)).toBeInTheDocument();
    expect(screen.getByText(`${Math.round(FAILURE_CHANCE * 100)}% of payments`)).toBeInTheDocument();
    expect(screen.getByText('15% of payments')).toBeInTheDocument();
  });

  it('walks through the four steps in order', () => {
    render(<HowItWorks />);
    const steps = screen.getAllByRole('listitem').map((item) => item.querySelector('h3')?.textContent);
    expect(steps).toEqual(['Validate', 'Send', 'Wait', 'Settle']);
    expect(screen.getByText(/the bank gets 6 seconds/i)).toBeInTheDocument();
  });
});
