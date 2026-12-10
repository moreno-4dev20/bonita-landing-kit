'use client';

import { useEffect, useId, useRef } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import type { Product } from '@/lib/product-schema';
import { ProductDetailsContent } from './ProductDetailsContent';

interface ProductQuickViewModalProps {
  product: Product | null;
  categoryName?: string;
  onClose: () => void;
  onAddToCart?: (product: Product, quantity: number) => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProductQuickViewModal({
  product,
  categoryName,
  onClose,
  onAddToCart,
}: ProductQuickViewModalProps): JSX.Element | null {
  const headingId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!product) {
      return;
    }

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [product]);

  if (!product) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bonita-ink/60 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-card bg-bonita-white p-6 shadow-2xl md:p-8"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="absolute right-4 top-4 flex min-h-tap min-w-tap items-center justify-center rounded-pill border border-bonita-green-100 bg-bonita-white text-bonita-ink transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>

        <div className="pt-4">
          <ProductDetailsContent
            product={product}
            categoryName={categoryName}
            headingLevel="h2"
            headingId={headingId}
            onAddToCart={onAddToCart}
            footerSlot={
              <Link
                href={`/produtos/${product.slug}`}
                className="inline-flex min-h-tap items-center text-sm font-semibold text-bonita-green-700 underline hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                Ver página completa do produto →
              </Link>
            }
          />
        </div>
      </div>
    </div>
  );
}
