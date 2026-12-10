import type { Product, ProductCategory } from './product-schema';

const OWN_BRAND = 'Bonita';
const UNCONFIRMED_BRAND = 'confirmar';

export interface CatalogFilterOptions {
  categoryId?: string;
  query?: string;
}

export function normalizeSearchText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function getVisibleBrandLabel(marca: string): string | null {
  if (marca === OWN_BRAND || marca === UNCONFIRMED_BRAND) {
    return null;
  }
  return `Marca ${marca}`;
}

export function getProductDisplayName(product: Pick<Product, 'nome' | 'sabor'>): string {
  if (!product.sabor) {
    return product.nome;
  }

  const normalizedName = normalizeSearchText(product.nome);
  const normalizedFlavor = normalizeSearchText(product.sabor);

  if (normalizedName.includes(normalizedFlavor)) {
    return product.nome;
  }

  return `${product.nome} — ${product.sabor}`;
}

export function resolveValidCategoryId(
  categoryId: string | undefined,
  categories: readonly ProductCategory[]
): string | undefined {
  if (!categoryId) {
    return undefined;
  }
  return categories.some((category) => category.id === categoryId) ? categoryId : undefined;
}

export function filterProducts(
  products: readonly Product[],
  { categoryId, query }: CatalogFilterOptions
): Product[] {
  const normalizedQuery = query ? normalizeSearchText(query) : '';

  return products
    .filter((product) => {
      if (product.status !== 'ativo') {
        return false;
      }

      if (categoryId && product.categoria !== categoryId) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchableFields = [
        product.nome,
        product.sabor ?? '',
        product.marca === UNCONFIRMED_BRAND ? '' : product.marca,
      ];

      return searchableFields.some((field) => normalizeSearchText(field).includes(normalizedQuery));
    })
    .sort((a, b) => a.ordem - b.ordem);
}

export function formatPriceCents(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}
