import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { usePaymentForm } from '../../hooks/usePaymentForm';
import type { PaymentFormValues } from '../../types/payment';
import PaymentForm from './PaymentForm';

const FUTURE_EXPIRY = '1230'; // typed as digits, shows as 12/30

/** The form with its real hook, the way Checkout wires it. */
function FormHarness({ onSubmit }: { onSubmit: (values: PaymentFormValues) => void }) {
  const form = usePaymentForm({ onValidSubmit: onSubmit });
  return <PaymentForm form={form} />;
}

function setup() {
  const onSubmit = vi.fn();
  const user = userEvent.setup();
  render(<FormHarness onSubmit={onSubmit} />);
  return { onSubmit, user };
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Cardholder name'), 'Yash Saini');
  await user.type(screen.getByLabelText('Card number'), '4242424242424242');
  await user.type(screen.getByLabelText('Expiry (MM/YY)'), FUTURE_EXPIRY);
  await user.type(screen.getByLabelText('CVV'), '123');
  await user.type(screen.getByLabelText('Amount'), '499.50');
}

describe('PaymentForm', () => {
  it('keeps Pay disabled until every field is valid', async () => {
    const { user, onSubmit } = setup();
    const pay = screen.getByRole('button', { name: /pay/i });
    expect(pay).toBeDisabled();

    await fillValidForm(user);

    expect(pay).toBeEnabled();
    expect(pay).toHaveTextContent('Pay ₹499.50');
    await user.click(pay);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ cardNumber: '4242 4242 4242 4242', expiry: '12/30', currency: 'INR' }),
    );
  });

  it('shows an error only after blur, linked with aria-describedby', async () => {
    const { user } = setup();
    const name = screen.getByLabelText('Cardholder name');

    await user.type(name, 'Y');
    expect(screen.queryByText(/at least 2/i)).not.toBeInTheDocument();

    await user.tab();
    const error = screen.getByText(/at least 2/i);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name.getAttribute('aria-describedby')).toContain(error.id);

    // From now on it updates live while typing.
    await user.type(name, 'ash');
    expect(screen.queryByText(/at least 2/i)).not.toBeInTheDocument();
    expect(name).toHaveAttribute('aria-invalid', 'false');
  });

  it('formats the card number and detects the brand', async () => {
    const { user } = setup();
    const card = screen.getByLabelText('Card number');

    await user.type(card, '378282246310005');
    expect(card).toHaveValue('3782 822463 10005');
    expect(screen.getByText('American Express detected')).toBeInTheDocument();
  });

  it('asks for a 4-digit CVV on Amex', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText('Card number'), '378282246310005');
    const cvv = screen.getByLabelText('CVV');
    await user.type(cvv, '123');
    await user.tab();
    expect(screen.getByText('CVV must be 4 digits')).toBeInTheDocument();
  });

  it('rejects an expired card', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText('Expiry (MM/YY)'), '0120');
    await user.tab();
    expect(screen.getByText('This card has expired')).toBeInTheDocument();
  });

  it('switches currency', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('radio', { name: 'USD' }));
    expect(screen.getByRole('radio', { name: 'USD' })).toBeChecked();
  });
});
