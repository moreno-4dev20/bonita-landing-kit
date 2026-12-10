import type { Product, ProductAllergen, ProductCategory } from './product-schema';

const OWN_BRAND = 'Bonita';
const UNCONFIRMED_BRAND = 'confirmar';

export const MIN_ITEM_QUANTITY = 1;
export const MAX_ITEM_QUANTITY = 99;

export interface CatalogFilterOptions {
  categoryId?: string;
  query?: string;
}

export interface NutritionRow {
  key: string;
  label: string;
  per100g: string;
  perPortion: string;
}

interface NutritionFieldSpec {
  key: string;
  label: string;
  unit: string;
}

const NUTRITION_FIELDS: readonly NutritionFieldSpec[] = [
  { key: 'valor_energetico_kcal', label: 'Valor energético', unit: 'kcal' },
  { key: 'carboidratos_g', label: 'Carboidratos', unit: 'g' },
  { key: 'acucares_totais_g', label: 'Açúcares totais', unit: 'g' },
  { key: 'acucares_adicionados_g', label: 'Açúcares adicionados', unit: 'g' },
  { key: 'proteinas_g', label: 'Proteínas', unit: 'g' },
  { key: 'gorduras_totais_g', label: 'Gorduras totais', unit: 'g' },
  { key: 'gorduras_saturadas_g', label: 'Gorduras saturadas', unit: 'g' },
  { key: 'gorduras_trans_g', label: 'Gorduras trans', unit: 'g' },
  { key: 'fibra_alimentar_g', label: 'Fibra alimentar', unit: 'g' },
  { key: 'sodio_mg', label: 'Sódio', unit: 'mg' },
];

const NUMBER_FORMATTER = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
});

export function normalizeSearchText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function normalizeProductImagePath(src: string): string {
  return `/images/${src.replace(/^fotos\//, '')}`;
}

export function getProductImagePublicPath(imagem: string | null): string {
  return imagem ? normalizeProductImagePath(imagem) : '/symbol.svg';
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

export function getRelatedProducts(
  products: readonly Product[],
  currentProduct: Pick<Product, 'id' | 'categoria'>,
  limit = 4
): Product[] {
  return products
    .filter(
      (product) =>
        product.status === 'ativo' &&
        product.categoria === currentProduct.categoria &&
        product.id !== currentProduct.id
    )
    .sort((a, b) => a.ordem - b.ordem)
    .slice(0, limit);
}

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_ITEM_QUANTITY;
  }
  const rounded = Math.trunc(value);
  return Math.min(MAX_ITEM_QUANTITY, Math.max(MIN_ITEM_QUANTITY, rounded));
}

export function formatAllergenLabel(allergen: ProductAllergen): string {
  switch (allergen) {
    case 'amendoim':
      return 'Amendoim';
    case 'trigo/glúten':
      return 'Trigo (contém glúten)';
    case 'ovo':
      return 'Ovos';
    case 'leite':
      return 'Leite';
    case 'soja':
      return 'Soja';
    case 'castanha':
      return 'Castanhas';
    case 'corante tartrazina':
      return 'Corante tartrazina';
    case 'glutamato monossódico':
      return 'Glutamato monossódico';
    default: {
      const exhaustiveCheck: never = allergen;
      return exhaustiveCheck;
    }
  }
}

function formatNutritionValue(value: number | undefined, unit: string): string {
  if (value === undefined) {
    return '—';
  }
  return `${NUMBER_FORMATTER.format(value)} ${unit}`;
}

export function formatNutritionRows(
  nutrition: NonNullable<Product['informacao_nutricional']>
): NutritionRow[] {
  const per100g = nutrition.por_100g ?? {};
  const perPortion = nutrition.por_porcao ?? {};

  return NUTRITION_FIELDS.filter(
    (field) => per100g[field.key] !== undefined || perPortion[field.key] !== undefined
  ).map((field) => ({
    key: field.key,
    label: field.label,
    per100g: formatNutritionValue(per100g[field.key], field.unit),
    perPortion: formatNutritionValue(perPortion[field.key], field.unit),
  }));
}

export function formatPriceCents(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}
