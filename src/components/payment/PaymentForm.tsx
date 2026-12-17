import { FIELD_IDS, type PaymentFormState } from '../../hooks/usePaymentForm';
import Button from '../ui/Button';
import Field, { inputClassName } from '../ui/Field';
import AmountInput from './AmountInput';
import CardInput from './CardInput';
import CvvInput from './CvvInput';
import ExpiryInput from './ExpiryInput';

interface PaymentFormProps {
  form: PaymentFormState;
  /** A problem that stopped the payment from starting, e.g. being offline. */
  notice?: string | null;
}

function LockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="size-4">
      <path
        fillRule="evenodd"
        d="M10 1.5a4 4 0 0 0-4 4V8H5a2 2 0 0 0-2 2v6.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-1V5.5a4 4 0 0 0-4-4Zm2.5 6.5V5.5a2.5 2.5 0 0 0-5 0V8h5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** The card form itself. State and rules live in usePaymentForm; this only renders them. */
export default function PaymentForm({ form, notice }: PaymentFormProps) {
  const { values, errors } = form;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit}
      aria-labelledby="checkout-title"
      className="rounded-card border border-line bg-surface p-5 shadow-sm sm:p-8"
    >
      <div className="space-y-5">
        <Field id={FIELD_IDS.cardholderName} label="Cardholder name" error={errors.cardholderName}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="cc-name"
              placeholder="As printed on the card"
              value={values.cardholderName}
              onChange={(e) => form.setField('cardholderName', e.target.value)}
              onBlur={() => form.markTouched('cardholderName')}
              className={inputClassName}
            />
          )}
        </Field>

        <CardInput
          id={FIELD_IDS.cardNumber}
          value={values.cardNumber}
          cardType={form.cardType}
          error={errors.cardNumber}
          onChange={(raw) => form.setField('cardNumber', raw)}
          onBlur={() => form.markTouched('cardNumber')}
        />

        <div className="grid grid-cols-2 gap-4">
          <ExpiryInput
            id={FIELD_IDS.expiry}
            value={values.expiry}
            error={errors.expiry}
            onChange={(raw) => form.setField('expiry', raw)}
            onBlur={() => form.markTouched('expiry')}
          />
          <CvvInput
            id={FIELD_IDS.cvv}
            value={values.cvv}
            maxLength={form.cvvLength}
            error={errors.cvv}
            onChange={(raw) => form.setField('cvv', raw)}
            onFocus={() => form.setCvvFocused(true)}
            onBlur={() => {
              form.setCvvFocused(false);
              form.markTouched('cvv');
            }}
          />
        </div>

        <AmountInput
          id={FIELD_IDS.amount}
          value={values.amount}
          currency={values.currency}
          error={errors.amount}
          onChange={(raw) => form.setField('amount', raw)}
          onBlur={() => form.markTouched('amount')}
          onCurrencyChange={form.setCurrency}
        />
      </div>

      {notice && (
        <p role="alert" className="mt-6 rounded-control border border-warning/30 bg-warning/10 p-3 text-sm font-medium text-warning-ink">
          {notice}
        </p>
      )}

      <Button type="submit" fullWidth disabled={!form.isValid} className="mt-8 text-base">
        <LockIcon />
        {form.payLabel}
      </Button>
      <p className="mt-3 text-center text-sm text-muted">
        Demo mode, no real money is charged. Card details never leave this browser.
      </p>
    </form>
  );
}
