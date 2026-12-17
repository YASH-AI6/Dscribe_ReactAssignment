import type { PaymentFormValues } from '../types/payment';
import {
  isFormValid,
  luhnCheck,
  validateAmount,
  validateCardNumber,
  validateCardholderName,
  validateCvv,
  validateExpiry,
  validatePaymentForm,
} from './validation';

// Fixed "today" so expiry tests never break as time passes: 15 June 2026.
const NOW = new Date(2026, 5, 15);

describe('luhnCheck', () => {
  it.each(['4242424242424242', '5555555555554444', '378282246310005'])('accepts %s', (n) => {
    expect(luhnCheck(n)).toBe(true);
  });

  it.each(['4242424242424241', '1234567812345678', '', '42a2'])('rejects %s', (n) => {
    expect(luhnCheck(n)).toBe(false);
  });
});

describe('validateCardholderName', () => {
  it.each(['Yash Saini', "D'Souza", 'Anne-Marie J. Smith', 'Jo'])('accepts %s', (name) => {
    expect(validateCardholderName(name)).toBeUndefined();
  });

  it('rejects empty, too short, too long and invalid characters', () => {
    expect(validateCardholderName('   ')).toMatch(/enter the name/i);
    expect(validateCardholderName('A')).toMatch(/at least 2/i);
    expect(validateCardholderName('A'.repeat(51))).toMatch(/50 characters/i);
    expect(validateCardholderName('Yash123')).toMatch(/letters/i);
    expect(validateCardholderName('-Yash')).toMatch(/letters/i);
  });
});

describe('validateCardNumber', () => {
  it.each(['4242 4242 4242 4242', '5555 5555 5555 4444', '3782 822463 10005'])(
    'accepts test card %s',
    (n) => {
      expect(validateCardNumber(n)).toBeUndefined();
    },
  );

  it('explains what is wrong', () => {
    expect(validateCardNumber('')).toMatch(/enter your card/i);
    expect(validateCardNumber('6011 1111 1111 1117')).toMatch(/we accept/i);
    expect(validateCardNumber('4242 4242')).toMatch(/16 digits/i);
    expect(validateCardNumber('3782 822463')).toMatch(/15 digits/i);
    expect(validateCardNumber('4242 4242 4242 4241')).toMatch(/incorrect/i);
  });
});

describe('validateExpiry', () => {
  it('accepts the current month, because cards are valid until month end', () => {
    expect(validateExpiry('06/26', NOW)).toBeUndefined();
  });

  it('accepts future dates', () => {
    expect(validateExpiry('01/27', NOW)).toBeUndefined();
  });

  it('rejects past months, including across a year boundary', () => {
    expect(validateExpiry('05/26', NOW)).toMatch(/expired/i);
    expect(validateExpiry('12/25', NOW)).toMatch(/expired/i);
  });

  it('rejects bad months, bad format and far-future years', () => {
    expect(validateExpiry('00/27', NOW)).toMatch(/between 01 and 12/i);
    expect(validateExpiry('13/27', NOW)).toMatch(/between 01 and 12/i);
    expect(validateExpiry('1/27', NOW)).toMatch(/MM\/YY/);
    expect(validateExpiry('', NOW)).toMatch(/enter the expiry/i);
    expect(validateExpiry('01/99', NOW)).toMatch(/expiry year/i);
  });
});

describe('validateCvv', () => {
  it('needs 3 digits for Visa and Mastercard', () => {
    expect(validateCvv('123', '4242424242424242')).toBeUndefined();
    expect(validateCvv('1234', '5555555555554444')).toMatch(/3 digits/);
  });

  it('needs 4 digits for Amex', () => {
    expect(validateCvv('1234', '378282246310005')).toBeUndefined();
    expect(validateCvv('123', '378282246310005')).toMatch(/4 digits/);
  });

  it('asks for a value when empty', () => {
    expect(validateCvv('', '4242424242424242')).toMatch(/security code/i);
  });
});

describe('validateAmount', () => {
  it.each(['1', '0.5', '999.99', '1000000'])('accepts %s', (amount) => {
    expect(validateAmount(amount)).toBeUndefined();
  });

  it('rejects zero, too many decimals, over the limit and empty', () => {
    expect(validateAmount('0')).toMatch(/more than 0/i);
    expect(validateAmount('10.123')).toMatch(/2 decimals/i);
    expect(validateAmount('1000000.01')).toMatch(/10,00,000/);
    expect(validateAmount('')).toMatch(/enter an amount/i);
    expect(validateAmount('.')).toMatch(/2 decimals/i);
  });
});

describe('validatePaymentForm', () => {
  const valid: PaymentFormValues = {
    cardholderName: 'Yash Saini',
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/28',
    cvv: '123',
    amount: '499.00',
    currency: 'INR',
  };

  it('returns no errors for a fully valid form', () => {
    const errors = validatePaymentForm(valid, NOW);
    expect(errors).toEqual({});
    expect(isFormValid(errors)).toBe(true);
  });

  it('returns only the fields that have problems', () => {
    const errors = validatePaymentForm({ ...valid, cvv: '12', amount: '0' }, NOW);
    expect(Object.keys(errors).sort()).toEqual(['amount', 'cvv']);
    expect(isFormValid(errors)).toBe(false);
  });

  it('re-checks the CVV when the card switches to Amex', () => {
    const errors = validatePaymentForm({ ...valid, cardNumber: '3782 822463 10005' }, NOW);
    expect(errors.cvv).toMatch(/4 digits/);
  });
});
