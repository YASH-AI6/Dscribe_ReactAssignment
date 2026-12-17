import {
  formatCardNumber,
  formatCurrency,
  formatCvv,
  formatExpiry,
  previewGroups,
  getLast4,
  sanitizeAmountInput,
  shortTransactionId,
} from './formatters';

describe('formatCardNumber', () => {
  it('groups Visa as 4-4-4-4', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  });

  it('groups Amex as 4-6-5', () => {
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
  });

  it('ignores letters and existing spaces while typing', () => {
    expect(formatCardNumber('4242 42a4')).toBe('4242 424');
  });

  it('drops digits beyond the brand length', () => {
    expect(formatCardNumber('37828224631000599')).toBe('3782 822463 10005');
    expect(formatCardNumber('42424242424242429999')).toBe('4242 4242 4242 4242');
  });
});

describe('previewGroups', () => {
  const asText = (raw: string) => previewGroups(raw).map((g) => g.text).join(' ');

  it('fills the rest of the card with dots', () => {
    expect(asText('')).toBe('•••• •••• •••• ••••');
    expect(asText('42424')).toBe('4242 4••• •••• ••••');
  });

  it('switches to the Amex layout', () => {
    expect(asText('37')).toBe('37•• •••••• •••••');
  });

  it('marks which groups are complete', () => {
    expect(previewGroups('42424').map((g) => g.complete)).toEqual([true, false, false, false]);
  });
});

describe('formatExpiry', () => {
  it.each([
    ['', ''],
    ['1', '1'],
    ['12', '12'],
    ['123', '12/3'],
    ['1230', '12/30'],
    ['12/305', '12/30'],
    ['4', '04'],
    ['429', '04/29'],
  ])('formats %s as %s', (input, expected) => {
    expect(formatExpiry(input)).toBe(expected);
  });
});

describe('formatCvv', () => {
  it('limits to 3 digits for Visa and 4 for Amex', () => {
    expect(formatCvv('12345', 'visa')).toBe('123');
    expect(formatCvv('12345', 'amex')).toBe('1234');
    expect(formatCvv('1a2', 'mastercard')).toBe('12');
  });
});

describe('sanitizeAmountInput', () => {
  it.each([
    ['1500', '1500'],
    ['1,500.50', '1500.50'],
    ['10.999', '10.99'],
    ['1.2.3', '1.23'],
    ['abc', ''],
    ['.5', '.5'],
  ])('cleans %s to %s', (input, expected) => {
    expect(sanitizeAmountInput(input)).toBe(expected);
  });
});

describe('formatCurrency', () => {
  it('uses Indian grouping for INR', () => {
    expect(formatCurrency(150000, 'INR')).toBe('₹1,50,000.00');
  });

  it('uses US grouping for USD', () => {
    expect(formatCurrency(1234.5, 'USD')).toBe('$1,234.50');
  });
});

describe('small helpers', () => {
  it('returns the last 4 digits', () => {
    expect(getLast4('4242 4242 4242 1234')).toBe('1234');
  });

  it('shortens a transaction id', () => {
    expect(shortTransactionId('3f2a9c1e-0000-4000-8000-000000000000')).toBe('3F2A9C1E');
  });
});
