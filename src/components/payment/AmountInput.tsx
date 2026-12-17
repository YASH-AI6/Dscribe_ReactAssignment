import type { Currency } from '../../types/payment';
import Field, { inputClassName } from '../ui/Field';

interface AmountInputProps {
  id: string;
  value: string;
  currency: Currency;
  error?: string | undefined;
  disabled?: boolean;
  onChange: (raw: string) => void;
  onBlur: () => void;
  onCurrencyChange: (currency: Currency) => void;
}

const CURRENCIES: { code: Currency; symbol: string }[] = [
  { code: 'INR', symbol: '₹' },
  { code: 'USD', symbol: '$' },
];

export default function AmountInput({
  id,
  value,
  currency,
  error,
  disabled,
  onChange,
  onBlur,
  onCurrencyChange,
}: AmountInputProps) {
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol;

  return (
    <Field id={id} label="Amount" error={error}>
      {(control) => (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted"
            >
              {symbol}
            </span>
            <input
              {...control}
              type="text"
              inputMode="decimal"
              autoComplete="transaction-amount"
              placeholder="0.00"
              value={value}
              disabled={disabled}
              onChange={(e) => onChange(e.target.value)}
              onBlur={onBlur}
              className={`${inputClassName} pl-8 font-mono text-[15px]`}
            />
          </div>

          {/* Segmented control built on real radios: keyboard arrows and visible labels for free. */}
          <fieldset className="flex shrink-0 rounded-control border border-line bg-bg p-1">
            <legend className="sr-only">Currency</legend>
            {CURRENCIES.map(({ code }) => (
              <label key={code} className="relative">
                <input
                  type="radio"
                  name="currency"
                  id={`pay-currency-${code}`}
                  value={code}
                  checked={currency === code}
                  disabled={disabled}
                  onChange={() => onCurrencyChange(code)}
                  className="peer sr-only"
                />
                <span
                  className={[
                    'flex h-full min-w-14 cursor-pointer items-center justify-center rounded-[7px] px-3 text-sm font-semibold',
                    'text-muted transition-colors duration-200',
                    'peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-sm',
                    'peer-focus-visible:outline-2 peer-focus-visible:outline-accent',
                    'peer-disabled:cursor-not-allowed',
                  ].join(' ')}
                >
                  {code}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </Field>
  );
}
