'use client';

import Link from 'next/link';
import { Minus, Plus } from 'lucide-react';
import type { Product } from '@/lib/product-schema';
import {
  formatPriceCents,
  getProductDisplayName,
  getVisibleBrandLabel,
  MAX_ITEM_QUANTITY,
} from '@/lib/catalog';
import { ProductImage } from '@/components/ui/ProductImage';
import { selectItemQty } from '@/features/quote/list';
import { useOptionalQuoteUI, useQuoteStoreSelector } from '@/features/quote/QuoteProvider';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  priority?: boolean;
  showPrices?: boolean;
}

export function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  priority = false,
  showPrices = process.env.NEXT_PUBLIC_SHOW_PRICES === 'true',
}: ProductCardProps): JSX.Element {
  const quoteUI = useOptionalQuoteUI();
  const storeQty = useQuoteStoreSelector((state) => selectItemQty(state.items, product.id));
  const itemQty = quoteUI && !onAddToCart ? storeQty : 0;

  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);
  const shouldShowPrice = showPrices && product.exibir_preco && product.preco_centavos !== null;
  const productHref = `/produtos/${product.slug}`;

  const handleAdd = (): void => {
    if (onAddToCart) {
      onAddToCart(product);
      return;
    }
    quoteUI?.addProductToQuote(product, 1);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-card bg-bonita-white ring-1 ring-bonita-green-100 transition-shadow hover:shadow-lg">
      <Link href={productHref} tabIndex={-1} aria-hidden="true" className="block">
        <ProductImage src={product.imagem} alt="" priority={priority} />
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {brandLabel && (
          <span className="mb-2 inline-flex w-fit rounded-pill bg-bonita-green-100 px-2.5 py-0.5 text-xs font-semibold text-bonita-green-900">
            {brandLabel}
          </span>
        )}

        <h3 className="mb-1 line-clamp-2 font-heading text-base font-bold text-bonita-ink sm:text-lg">
          <Link
            href={productHref}
            className="text-bonita-ink hover:text-bonita-green-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
          >
            {displayName}
          </Link>
        </h3>

        {product.quantidade_texto && (
          <p className="mb-3 text-sm text-bonita-gray-700">{product.quantidade_texto}</p>
        )}

        {shouldShowPrice && product.preco_centavos !== null && (
          <p className="mb-3 text-sm font-bold text-bonita-green-900">
            {formatPriceCents(product.preco_centavos)}
            <span className="block text-xs font-normal text-bonita-gray-700">
              Valores sujeitos a alteração sem aviso prévio
            </span>
          </p>
        )}

        <div className="flex-1" />

        <div className="space-y-2">
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="min-h-tap w-full rounded-pill border border-bonita-green-700 bg-bonita-white px-4 py-2 text-sm font-semibold text-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
              aria-label={`Visualização rápida de ${displayName}`}
            >
              Ver rápido
            </button>
          )}

          {itemQty > 0 && quoteUI ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-pill border border-bonita-green-700 bg-bonita-green-100">
                <button
                  type="button"
                  onClick={() => quoteUI.updateProductQty(product, itemQty - 1)}
                  aria-label={`Diminuir quantidade de ${displayName}`}
                  className="flex min-h-tap min-w-tap items-center justify-center rounded-l-pill text-bonita-green-900 transition-colors hover:bg-bonita-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  <Minus aria-hidden="true" className="h-4 w-4" />
                </button>

                <span
                  aria-label={`Quantidade de ${displayName} na lista: ${itemQty}`}
                  className="text-sm font-bold text-bonita-green-900"
                >
                  {itemQty}
                </span>

                <button
                  type="button"
                  onClick={() => quoteUI.updateProductQty(product, itemQty + 1)}
                  disabled={itemQty >= MAX_ITEM_QUANTITY}
                  aria-label={`Aumentar quantidade de ${displayName}`}
                  className="flex min-h-tap min-w-tap items-center justify-center rounded-r-pill text-bonita-green-900 transition-colors hover:bg-bonita-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={(event) => quoteUI.openDrawer(event.currentTarget)}
                className="min-h-tap w-full rounded-pill px-3 py-1.5 text-center text-sm font-semibold text-bonita-green-700 underline hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                Ver lista
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="min-h-tap w-full rounded-pill bg-bonita-green-700 px-4 py-2.5 text-sm font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2 active:scale-95"
              aria-label={`Adicionar ${displayName} à lista`}
            >
              Adicionar à lista
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
