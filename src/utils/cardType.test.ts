import { detectCardType, getCardRule } from './cardType';

describe('detectCardType', () => {
  it.each([
    ['4242424242424242', 'visa'],
    ['4', 'visa'],
    ['5105105105105100', 'mastercard'],
    ['5555', 'mastercard'],
    ['2221000000000009', 'mastercard'],
    ['2720', 'mastercard'],
    ['378282246310005', 'amex'],
    ['34', 'amex'],
  ] as const)('detects %s as %s', (digits, expected) => {
    expect(detectCardType(digits)).toBe(expected);
  });

  it.each(['', '6011111111111117', '5000', '2220', '2721', '30', '3'])(
    'returns unknown for %s',
    (digits) => {
      expect(detectCardType(digits)).toBe('unknown');
    },
  );
});

describe('getCardRule', () => {
  it('uses 15 digits, 4-6-5 grouping and a 4-digit CVV for Amex', () => {
    expect(getCardRule('amex')).toMatchObject({ length: 15, groups: [4, 6, 5], cvvLength: 4 });
  });

  it('falls back to a 16-digit layout while the brand is unknown', () => {
    expect(getCardRule('unknown')).toMatchObject({ length: 16, cvvLength: 3 });
  });
});
