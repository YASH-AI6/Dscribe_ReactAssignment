import PaymentForm from './components/payment/PaymentForm';

// Payment submission is wired to the gateway in step 4; until then the form only validates.
const handleSubmit = () => undefined;

export default function App() {
  return (
    <main className="mx-auto max-w-content px-4 py-12 md:px-8 md:py-16">
      <header className="mb-8 md:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-sm font-medium text-warning">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-warning" />
          Demo mode, no real money is charged
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight md:text-[56px] md:leading-tight">
          Payments that just <span className="text-accent">flow.</span>
        </h1>
        <h2 id="checkout-title" className="mt-6 font-display text-2xl font-semibold">
          Checkout
        </h2>
      </header>
      <PaymentForm onSubmit={handleSubmit} />
    </main>
  );
}
