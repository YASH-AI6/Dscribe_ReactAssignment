import TransactionHistory from './components/history/TransactionHistory';
import FlowBackground from './components/layout/FlowBackground';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import Hero from './components/layout/Hero';
import ScrollProgress from './components/layout/ScrollProgress';
import Checkout from './components/payment/Checkout';
import HowItWorks from './components/story/HowItWorks';
import DemoBadge from './components/ui/DemoBadge';
import Reveal from './components/ui/Reveal';

export default function App() {
  return (
    <div id="top" className="min-h-screen overflow-x-clip">
      <ScrollProgress />
      <div className="relative">
        <FlowBackground />
        <div className="relative">
          <Header />
          <Hero />
        </div>
      </div>

      <main>
        <HowItWorks />

        <div className="mx-auto max-w-content px-4 md:px-8">
          <section id="checkout" aria-labelledby="checkout-title" className="scroll-mt-6">
            <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-accent uppercase">Try it</p>
                <h2 id="checkout-title" className="font-display text-2xl font-semibold tracking-tight md:text-[32px]">
                  Checkout
                </h2>
                <p className="mt-1 text-muted">Fill in the card details, or pick a test card.</p>
              </div>
              <DemoBadge />
            </Reveal>
            <Checkout />
          </section>
          <TransactionHistory />
        </div>
      </main>

      <Footer />
    </div>
  );
}
