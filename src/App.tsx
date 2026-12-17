import TransactionHistory from './components/history/TransactionHistory';
import FlowBackground from './components/layout/FlowBackground';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import Hero from './components/layout/Hero';
import Checkout from './components/payment/Checkout';

export default function App() {
  return (
    <div id="top" className="min-h-screen overflow-x-clip">
      <div className="relative">
        <FlowBackground />
        <div className="relative">
          <Header />
          <Hero />
        </div>
      </div>

      <main className="mx-auto max-w-content px-4 md:px-8">
        <section id="checkout" aria-labelledby="checkout-title" className="scroll-mt-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="checkout-title" className="font-display text-2xl font-semibold">
                Checkout
              </h2>
              <p className="mt-1 text-muted">Fill in the card details, or pick a test card.</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-sm font-medium text-warning">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-warning" />
              Demo mode, no real money is charged
            </span>
          </div>
          <Checkout />
        </section>
        <TransactionHistory />
      </main>

      <Footer />
    </div>
  );
}
