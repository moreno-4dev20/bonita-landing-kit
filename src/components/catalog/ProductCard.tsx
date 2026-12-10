'use client';

import Link from 'next/link';
import type { Product } from '@/lib/product-schema';
import { formatPriceCents, getProductDisplayName, getVisibleBrandLabel } from '@/lib/catalog';
import { ProductImage } from '@/components/ui/ProductImage';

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
  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);
  const shouldShowPrice = showPrices && product.exibir_preco && product.preco_centavos !== null;
  const productHref = `/produtos/${product.slug}`;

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

          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            className="min-h-tap w-full rounded-pill bg-bonita-green-700 px-4 py-2.5 text-sm font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2 active:scale-95"
            aria-label={`Adicionar ${displayName} à lista`}
          >
            Adicionar à lista
          </button>
        </div>
      </div>
    </article>
  );
}
