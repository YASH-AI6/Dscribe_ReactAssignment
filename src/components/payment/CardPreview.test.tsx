import { render, screen } from '@testing-library/react';
import CardPreview from './CardPreview';

const baseProps = {
  cardType: 'amex' as const,
  cardNumber: '3782 822463 10005',
  cardholderName: 'Yash Saini',
  expiry: '12/30',
  cvvLength: 4,
};

describe('CardPreview', () => {
  it('mirrors the form: number in brand grouping, name, expiry and brand', () => {
    const { container } = render(<CardPreview {...baseProps} flipped={false} />);

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('3782')).toBeInTheDocument();
    expect(screen.getByText('822463')).toBeInTheDocument();
    expect(screen.getByText('10005')).toBeInTheDocument();
    expect(screen.getByText('Yash Saini')).toBeInTheDocument();
    expect(screen.getByText('12/30')).toBeInTheDocument();
    expect(screen.getByText('Amex')).toBeInTheDocument();
  });

  it('shows the CVV only as dots on the back', () => {
    render(<CardPreview {...baseProps} flipped />);
    expect(screen.getByText('••••')).toBeInTheDocument();
  });

  it('turns the card around while the CVV is focused', () => {
    const { container, rerender } = render(<CardPreview {...baseProps} flipped={false} />);
    const shell = container.querySelector<HTMLElement>('.transform-3d');
    expect(shell?.style.transform).toContain('rotateY(-8deg)');

    rerender(<CardPreview {...baseProps} flipped />);
    expect(shell?.style.transform).toContain('rotateY(172deg)');
  });
});
