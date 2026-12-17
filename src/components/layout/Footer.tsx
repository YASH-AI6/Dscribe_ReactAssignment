import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-content flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between md:px-8">
        <Logo />
        <p>A demo payment gateway UI. No real cards are charged and card details never leave your browser.</p>
      </div>
    </footer>
  );
}
