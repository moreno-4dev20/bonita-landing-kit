'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { getProductDisplayName, getVisibleBrandLabel } from '@/lib/catalog';
import { ProductImage } from '@/components/ui/ProductImage';
import { MAX_ITEM_QTY } from '@/features/quote/constants';
import type { QuoteCatalogProduct, QuoteItem } from '@/features/quote/list';

interface QuoteDrawerItemProps {
  item: QuoteItem;
  product: QuoteCatalogProduct;
  onNavigate: () => void;
  onUpdateQty: (product: QuoteCatalogProduct, quantity: number) => void;
  onRemove: (product: QuoteCatalogProduct) => void;
}

export function QuoteDrawerItem({
  item,
  product,
  onNavigate,
  onUpdateQty,
  onRemove,
}: QuoteDrawerItemProps): JSX.Element {
  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);

  return (
    <li className="flex gap-3 rounded-card border border-bonita-green-100 bg-bonita-white p-3">
      <Link
        href={`/produtos/${product.slug}`}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className="w-16 shrink-0"
      >
        <ProductImage src={product.imagem} alt="" sizes="64px" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {brandLabel && (
              <span className="mb-1 inline-flex rounded-pill bg-bonita-green-100 px-2 py-0.5 text-xs font-semibold text-bonita-green-900">
                {brandLabel}
              </span>
            )}
            <h3 className="font-heading text-base font-bold text-bonita-ink">
              <Link
                href={`/produtos/${product.slug}`}
                onClick={onNavigate}
                className="text-bonita-ink hover:text-bonita-green-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                {displayName}
              </Link>
            </h3>
            {product.quantidade_texto && (
              <p className="text-xs text-bonita-gray-700">{product.quantidade_texto}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onRemove(product)}
            aria-label={`Remover ${displayName} da lista`}
            className="flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-pill text-bonita-gray-700 transition-colors hover:bg-bonita-cream-100 hover:text-bonita-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="inline-flex items-center rounded-pill border border-bonita-green-700 bg-bonita-white">
            <button
              type="button"
              onClick={() => onUpdateQty(product, item.qtd - 1)}
              aria-label={`Diminuir quantidade de ${displayName}`}
              className="flex min-h-tap min-w-tap items-center justify-center rounded-l-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              <Minus aria-hidden="true" className="h-4 w-4" />
            </button>

            <span
              aria-label={`Quantidade de ${displayName}: ${item.qtd}`}
              className="min-w-[2.25rem] text-center text-sm font-bold text-bonita-ink"
            >
              {item.qtd}
            </span>

            <button
              type="button"
              onClick={() => onUpdateQty(product, item.qtd + 1)}
              disabled={item.qtd >= MAX_ITEM_QTY}
              aria-label={`Aumentar quantidade de ${displayName}`}
              className="flex min-h-tap min-w-tap items-center justify-center rounded-r-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
