// Temporary shell for step 1 — the real layout arrives section by section.
export default function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-content flex-col items-start justify-center gap-4 px-4 md:px-8">
      <span className="rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-muted">
        Demo mode, no real money is charged
      </span>
      <h1 className="font-display text-4xl font-bold tracking-tight md:text-[56px] md:leading-tight">
        Payments that just <span className="text-accent">flow.</span>
      </h1>
      <p className="text-muted">Dflow checkout is being set up.</p>
    </main>
  );
}
