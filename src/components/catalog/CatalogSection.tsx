'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Product, ProductCategory } from '@/lib/product-schema';
import { filterProducts, resolveValidCategoryId } from '@/lib/catalog';
import { CategoryFilter } from './CategoryFilter';
import { ProductGrid } from './ProductGrid';
import { ProductQuickViewModal } from './ProductQuickViewModal';

interface CatalogSectionProps {
  products: readonly Product[];
  categories: readonly ProductCategory[];
  initialCategory?: string;
  onAddToCart?: (product: Product, quantity?: number) => void;
}

function formatResultCount(count: number): string {
  if (count === 0) {
    return 'Nenhum produto encontrado';
  }
  if (count === 1) {
    return '1 produto encontrado';
  }
  return `${count} produtos encontrados`;
}

export function CatalogSection({
  products,
  categories,
  initialCategory,
  onAddToCart,
}: CatalogSectionProps): JSX.Element {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(() =>
    resolveValidCategoryId(initialCategory, categories)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const filteredProducts = filterProducts(products, {
    categoryId: selectedCategory,
    query: searchQuery,
  });

  const quickViewCategoryName = quickViewProduct
    ? categories.find((category) => category.id === quickViewProduct.categoria)?.nome
    : undefined;

  const handleClearFilters = (): void => {
    setSelectedCategory(undefined);
    setSearchQuery('');
  };

  return (
    <section aria-label="Catálogo de produtos">
      <div className="mb-6 space-y-4">
        <div>
          <label
            htmlFor="catalog-search"
            className="mb-2 block text-sm font-semibold text-bonita-ink"
          >
            Buscar produto
          </label>
          <div className="relative max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bonita-gray-700"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Ex.: amendoim, batata, Jumirim..."
              className="min-h-tap w-full rounded-pill border border-bonita-gray-500 bg-bonita-white pl-11 pr-11 text-base text-bonita-ink placeholder:text-bonita-gray-500 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar busca"
                className="absolute right-1 top-1/2 flex min-h-tap min-w-tap -translate-y-1/2 items-center justify-center rounded-pill text-bonita-gray-700 hover:text-bonita-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </div>

      <p aria-live="polite" className="mb-6 text-sm font-medium text-bonita-gray-700">
        {formatResultCount(filteredProducts.length)}
      </p>

      <h2 className="sr-only">Lista de produtos</h2>

      <ProductGrid
        products={filteredProducts}
        onAddToCart={onAddToCart ? (product) => onAddToCart(product, 1) : undefined}
        onQuickView={setQuickViewProduct}
        hasCatalogProducts={products.length > 0}
        onClearFilters={handleClearFilters}
      />

      <ProductQuickViewModal
        product={quickViewProduct}
        categoryName={quickViewCategoryName}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={onAddToCart}
      />
    </section>
  );
}
