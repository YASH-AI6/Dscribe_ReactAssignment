import TransactionHistory from './components/history/TransactionHistory';
import FlowBackground from './components/layout/FlowBackground';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import Hero from './components/layout/Hero';
import HowItWorks from './components/layout/HowItWorks';
import ScrollProgress from './components/layout/ScrollProgress';
import Checkout from './components/payment/Checkout';

export default function App() {
  return (
    <div id="top" className="min-h-screen overflow-x-clip">
      <ScrollProgress />
      <div className="relative">
        <FlowBackground />
        <Header />
        <Hero />
      </div>

      <main className="mx-auto max-w-content space-y-24 px-4 md:px-8">
        <HowItWorks />
        <Checkout />
        <TransactionHistory />
      </main>

      <Footer />
    </div>
  );
}
