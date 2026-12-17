import { useEffect, useRef } from 'react';
import { usePayment } from '../../hooks/usePayment';
import { FIELD_IDS, usePaymentForm } from '../../hooks/usePaymentForm';
import StatusScreen from '../status/StatusScreen';
import DemoBadge from '../ui/DemoBadge';
import SectionHeading from '../ui/SectionHeading';
import CardPreview from './CardPreview';
import PaymentForm from './PaymentForm';
import TestCards from './TestCards';

/** The checkout section: card preview and test cards beside either the form or the payment status. */
export default function Checkout() {
  const { payment, canRetry, announcement, pay, retry, startNewPayment } = usePayment();
  const form = usePaymentForm({ onValidSubmit: pay });
  const isIdle = payment.status === 'idle';
  const shouldFocusForm = useRef(false);

  // After "New payment", put focus back on the first field once the form is showing again.
  useEffect(() => {
    if (shouldFocusForm.current && isIdle) {
      shouldFocusForm.current = false;
      document.getElementById(FIELD_IDS.cardholderName)?.focus();
    }
  }, [isIdle]);

  const handleNewPayment = () => {
    shouldFocusForm.current = true;
    form.reset();
    startNewPayment();
  };

  return (
    <section id="checkout" aria-labelledby="checkout-title" className="scroll-mt-6">
      <SectionHeading
        id="checkout-title"
        kicker="Try it"
        title="Checkout"
        lede="Fill in the card details, or pick a test card."
        aside={<DemoBadge />}
      />

      {/* Always mounted, so screen readers reliably pick up each status change. */}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
        {/* On mobile the card sits above the form; on desktop it moves to the right column. */}
        <aside className="space-y-6 lg:sticky lg:top-8 lg:order-2">
          <CardPreview
            cardType={form.cardType}
            cardNumber={form.values.cardNumber}
            cardholderName={form.values.cardholderName}
            expiry={form.values.expiry}
            cvvLength={form.cvvLength}
            flipped={form.isCvvFocused}
          />
          <TestCards selectedNumber={form.values.cardNumber} onUse={form.fillTestCard} disabled={!isIdle} />
        </aside>

        <div className="lg:order-1">
          {isIdle ? (
            <PaymentForm form={form} notice={payment.offlineNotice} />
          ) : (
            <StatusScreen payment={payment} canRetry={canRetry} onRetry={retry} onNewPayment={handleNewPayment} />
          )}
        </div>
      </div>
    </section>
  );
}
