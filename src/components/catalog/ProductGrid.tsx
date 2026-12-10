import type { Product } from '@/lib/product-schema';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: readonly Product[];
  onAddToCart?: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  hasCatalogProducts?: boolean;
  onClearFilters?: () => void;
}

export function ProductGrid({
  products,
  onAddToCart,
  onQuickView,
  hasCatalogProducts = true,
  onClearFilters,
}: ProductGridProps): JSX.Element {
  if (!hasCatalogProducts) {
    return (
      <div className="rounded-card bg-bonita-cream-100 px-6 py-16 text-center">
        <p className="text-lg font-medium text-bonita-ink">Nenhum produto disponível no momento.</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-card bg-bonita-cream-100 px-6 py-16 text-center">
        <p className="mb-4 text-lg font-medium text-bonita-ink">Nenhum produto encontrado.</p>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-tap rounded-pill border border-bonita-green-700 bg-bonita-white px-6 py-2.5 text-sm font-semibold text-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
          >
            Limpar filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
          priority={index < 2}
        />
      ))}
    </div>
  );
}
