'use client';

import { useSearchParams } from 'next/navigation';
import type { Product, ProductCategory } from '@/lib/product-schema';
import { CatalogSection } from './CatalogSection';

interface CatalogWithSearchParamsProps {
  products: readonly Product[];
  categories: readonly ProductCategory[];
}

export function CatalogWithSearchParams({
  products,
  categories,
}: CatalogWithSearchParamsProps): JSX.Element {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('categoria') ?? undefined;

  return (
    <CatalogSection
      key={initialCategory ?? 'all'}
      products={products}
      categories={categories}
      initialCategory={initialCategory}
    />
  );
}
