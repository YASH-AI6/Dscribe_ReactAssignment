import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#checkout', label: 'Checkout' },
  { href: '#history', label: 'History' },
];

export default function Header() {
  return (
    <header className="relative z-10">
      {/* First thing a keyboard user reaches: jump straight past the hero. */}
      <a
        href="#checkout"
        className="sr-only rounded-control bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:absolute focus:top-3 focus:left-4"
      >
        Skip to checkout
      </a>
      <div className="mx-auto flex h-18 max-w-content items-center justify-between gap-4 px-4 md:px-8">
        <a href="#top" aria-label="Dflow home" className="rounded-control">
          <Logo />
        </a>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          {NAV_LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="hidden min-h-control items-center rounded-control px-3 text-sm font-medium text-muted transition-colors duration-200 hover:text-ink sm:inline-flex"
            >
              {label}
            </a>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
