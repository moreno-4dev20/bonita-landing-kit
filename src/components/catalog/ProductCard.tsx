import type { Product } from '@/lib/product-schema';
import { formatPriceCents, getProductDisplayName, getVisibleBrandLabel } from '@/lib/catalog';
import { ProductImage } from '@/components/ui/ProductImage';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  priority?: boolean;
  showPrices?: boolean;
}

export function ProductCard({
  product,
  onAddToCart,
  priority = false,
  showPrices = process.env.NEXT_PUBLIC_SHOW_PRICES === 'true',
}: ProductCardProps): JSX.Element {
  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);
  const shouldShowPrice = showPrices && product.exibir_preco && product.preco_centavos !== null;

  return (
    <article className="flex flex-col overflow-hidden rounded-card bg-bonita-white ring-1 ring-bonita-green-100 transition-shadow hover:shadow-lg">
      <div className="relative">
        <ProductImage src={product.imagem} alt={displayName} priority={priority} />
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {brandLabel && (
          <span className="mb-2 inline-flex w-fit rounded-pill bg-bonita-green-100 px-2.5 py-0.5 text-xs font-semibold text-bonita-green-900">
            {brandLabel}
          </span>
        )}

        <h3 className="mb-1 line-clamp-2 font-heading text-base font-bold text-bonita-ink sm:text-lg">
          {displayName}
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

        <button
          type="button"
          onClick={() => onAddToCart?.(product)}
          className="min-h-tap w-full rounded-pill bg-bonita-green-700 px-4 py-2.5 text-sm font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2 active:scale-95"
          aria-label={`Adicionar ${displayName} à lista`}
        >
          Adicionar à lista
        </button>
      </div>
    </article>
  );
}
