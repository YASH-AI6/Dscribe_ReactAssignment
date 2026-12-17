import type { ReactNode } from 'react';
import type { PaymentFormValues } from '../../types/payment';
import { FIELD_IDS, usePaymentForm } from '../../hooks/usePaymentForm';
import { getCardRule } from '../../utils/cardType';
import { formatCurrency } from '../../utils/formatters';
import { validateAmount } from '../../utils/validation';
import Button from '../ui/Button';
import Field, { inputClassName } from '../ui/Field';
import AmountInput from './AmountInput';
import CardInput from './CardInput';
import CardPreview from './CardPreview';
import CvvInput from './CvvInput';
import ExpiryInput from './ExpiryInput';
import TestCards from './TestCards';

interface PaymentFormProps {
  onSubmit: (values: PaymentFormValues) => void;
  /** A problem that stopped the payment from starting, e.g. being offline. */
  notice?: string | null;
  /** When present (processing or a result), it replaces the form and locks the test cards. */
  resultPanel?: ReactNode;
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

export default function PaymentForm({ onSubmit, notice, resultPanel }: PaymentFormProps) {
  const form = usePaymentForm({ onValidSubmit: onSubmit });
  const { values, errors, cardType } = form;

  const payLabel = validateAmount(values.amount)
    ? 'Pay'
    : `Pay ${formatCurrency(Number(values.amount), values.currency)}`;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
      {/* On mobile the card sits above the form; on desktop it moves to the right column. */}
      <aside className="space-y-6 lg:sticky lg:top-8 lg:order-2">
        <CardPreview
          cardType={cardType}
          cardNumber={values.cardNumber}
          cardholderName={values.cardholderName}
          expiry={values.expiry}
          cvvLength={getCardRule(cardType).cvvLength}
          flipped={form.isCvvFocused}
        />
        <TestCards
          selectedNumber={values.cardNumber}
          onUse={form.fillTestCard}
          disabled={Boolean(resultPanel)}
        />
      </aside>

      {resultPanel ? (
        <div className="lg:order-1">{resultPanel}</div>
      ) : (
        <form
          noValidate
          onSubmit={form.handleSubmit}
          aria-labelledby="checkout-title"
          className="rounded-card border border-line bg-surface p-5 shadow-sm sm:p-8 lg:order-1"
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
              cardType={cardType}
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
                maxLength={getCardRule(cardType).cvvLength}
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
            {payLabel}
          </Button>
          <p className="mt-3 text-center text-sm text-muted">
            Demo mode, no real money is charged. Card details never leave this browser.
          </p>
        </form>
      )}
    </div>
  );
}
