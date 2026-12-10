import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { landingContent } from '@/content/landing';

export function Header(): JSX.Element {
  return (
    <header className="sticky top-0 z-50 border-b border-bonita-green-100 bg-bonita-white shadow-sm">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80">
          <Logo />
        </Link>

        {/* Navigation */}
        <nav className="hidden gap-8 md:flex">
          {landingContent.header.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-bonita-ink transition-colors hover:text-bonita-green-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Cart button (placeholder) */}
        <button
          type="button"
          className="hidden gap-2 rounded-lg bg-bonita-green-700 px-4 py-2 font-medium text-bonita-white transition-colors hover:bg-bonita-green-900 md:flex"
          aria-label="Abrir lista de compras"
        >
          <span>Minha lista</span>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-bonita-red-600 text-xs font-bold">
            0
          </span>
        </button>

        {/* Mobile menu button (placeholder) */}
        <button type="button" className="flex flex-col gap-1 md:hidden" aria-label="Abrir menu">
          <span className="h-1 w-6 bg-bonita-green-700" />
          <span className="h-1 w-6 bg-bonita-green-700" />
          <span className="h-1 w-6 bg-bonita-green-700" />
        </button>
      </div>
    </header>
  );
}
