const HIGHLIGHTS = [
  { value: '6s', label: 'Timeout guard' },
  { value: '3', label: 'Safe retries, one ID' },
  { value: '0', label: 'Payment SDKs' },
];

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-content px-4 pt-12 pb-20 md:px-8 md:pt-20 md:pb-28">
      <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-sm font-medium text-warning">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-warning" />
        Demo mode, no real money is charged
      </p>

      <h1
        id="hero-title"
        className="mt-6 max-w-3xl animate-rise font-display text-4xl leading-[1.1] font-bold tracking-tight [animation-delay:60ms] md:text-[56px]"
      >
        Payments that just{' '}
        {/* Both gradient ends keep at least 3:1 contrast for large text in each theme. */}
        <span className="bg-linear-to-r from-accent to-[#7E22CE] bg-clip-text text-transparent dark:to-[#C084FC]">
          flow.
        </span>
      </h1>

      <p className="mt-5 max-w-xl animate-rise text-lg text-muted [animation-delay:120ms]">
        A calm, accessible checkout that validates as you type, handles slow banks gracefully and never
        loses track of a payment.
      </p>

      <div className="mt-8 flex animate-rise flex-wrap items-center gap-3 [animation-delay:180ms]">
        <a
          href="#checkout"
          className="inline-flex min-h-control items-center gap-2 rounded-control bg-accent px-6 font-semibold text-on-accent shadow-lg shadow-accent/25 transition-[filter,transform] duration-200 hover:-translate-y-0.5 hover:brightness-110"
        >
          Try the checkout
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 4v12M4.5 10.5 10 16l5.5-5.5" />
          </svg>
        </a>
        <a
          href="#history"
          className="inline-flex min-h-control items-center rounded-control border border-line bg-surface/70 px-5 font-semibold text-ink backdrop-blur transition-colors duration-200 hover:border-accent/50"
        >
          View history
        </a>
      </div>

      <dl className="mt-12 grid max-w-xl animate-rise grid-cols-3 gap-4 [animation-delay:240ms]">
        {HIGHLIGHTS.map(({ value, label }) => (
          <div key={label} className="flex flex-col rounded-control border border-line bg-surface/60 p-3 backdrop-blur sm:p-4">
            <dt className="text-xs text-muted sm:text-sm">{label}</dt>
            <dd className="order-first font-display text-2xl font-bold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
