'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { landingContent } from '@/content/landing';
import { selectTotalUnits } from '@/features/quote/list';
import { useOptionalQuoteUI, useQuoteStoreSelector } from '@/features/quote/QuoteProvider';

export function Header(): JSX.Element {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const quoteUI = useOptionalQuoteUI();
  const totalUnits = useQuoteStoreSelector((state) => selectTotalUnits(state.items));
  const visibleCount = quoteUI ? totalUnits : 0;

  // Scroll effect: add background after 40px
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pulse effect for cart counter when item added
  const pulseCounter = () => {
    setPulseKey((prev) => prev + 1);
  };

  // Trigger pulse when items change (if quoteUI exists)
  useEffect(() => {
    if (visibleCount > 0 && quoteUI) {
      // Pulse when first item added
      if (visibleCount === 1) {
        pulseCounter();
      }
    }
  }, [visibleCount, quoteUI]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ease-[var(--ease-out)] ${
        isScrolled
          ? 'bg-bonita-white/95 backdrop-blur-md shadow-md border-b border-bonita-green-100'
          : 'bg-bonita-white border-b border-bonita-green-100 shadow-sm'
      }`}
    >
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-bonita-green-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bonita-white"
      >
        Pular para o conteúdo
      </a>

      <div
        className={`container mx-auto flex items-center justify-between gap-3 transition-all duration-200 ease-[var(--ease-out)] ${
          isScrolled ? 'px-4 py-2' : 'px-4 py-3'
        }`}
      >
        <Link
          href="/"
          className="flex min-h-tap items-center gap-2 hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
        >
          <Logo />
        </Link>

        <nav aria-label="Navegação principal" className="hidden gap-8 md:flex">
          {landingContent.header.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group inline-flex min-h-tap items-center text-sm font-medium text-bonita-ink transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              {link.label}
              <span className="ml-1 hidden h-px w-0 bg-bonita-green-700 transition-all duration-200 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(event) => quoteUI?.openDrawer(event.currentTarget)}
            className="inline-flex min-h-tap items-center gap-2 rounded-pill bg-bonita-green-700 px-4 py-2 text-sm font-semibold text-bonita-white transition-all hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
            aria-label={`Abrir minha lista (${visibleCount} ${visibleCount === 1 ? 'item' : 'itens'})`}
          >
            <ShoppingBag aria-hidden="true" className="h-4 w-4" />
            <span>Minha lista</span>
            <span
              key={pulseKey}
              aria-live="polite"
              className={`inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-bonita-red-700 px-1.5 text-xs font-bold text-bonita-white transition-transform duration-250 ease-[var(--ease-out)] ${
                pulseKey > 0 ? 'animate-pulse-counter' : ''
              }`}
              style={{
                animation: pulseKey > 0 ? 'pulseCounter 250ms ease-out' : 'none',
              }}
            >
              {visibleCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="flex min-h-tap min-w-tap items-center justify-center rounded-pill border border-bonita-green-100 text-bonita-green-900 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 md:hidden"
          >
            {isMobileMenuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Menu móvel"
          className="border-t border-bonita-green-100 bg-bonita-white px-4 py-3 md:hidden"
        >
          <ul className="space-y-1">
            {landingContent.header.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex min-h-tap items-center rounded-lg px-3 text-base font-medium text-bonita-ink transition-colors hover:bg-bonita-green-100 hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <style>{`
        @keyframes pulseCounter {
          0% { transform: scale(1); }
          50% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="animation: pulseCounter"] {
            animation: none;
          }
        }
      `}</style>
    </header>
  );
}
