import type { Product, ProductCategory } from '@/lib/product-schema';
import { MAX_ITEM_QTY, MAX_QUOTE_ITEMS, MIN_ITEM_QTY } from './constants';

export interface QuoteItem {
  readonly id: string;
  readonly qtd: number;
}

export interface QuoteCategorySummary {
  readonly categoryId: string;
  readonly categoryName: string;
  readonly distinctCount: number;
  readonly totalUnits: number;
}

function clampQuantity(value: number): number {
  const integer = Math.trunc(value);
  if (integer < MIN_ITEM_QTY) {
    return MIN_ITEM_QTY;
  }
  if (integer > MAX_ITEM_QTY) {
    return MAX_ITEM_QTY;
  }
  return integer;
}

function isValidRawItem(item: unknown): item is { id: string; qtd: number } {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.qtd === 'number' &&
    Number.isFinite(candidate.qtd) &&
    Math.trunc(candidate.qtd) >= MIN_ITEM_QTY
  );
}

export function sanitizeQuoteItems(
  rawItems: unknown,
  validProductIds?: ReadonlySet<string>
): QuoteItem[] {
  if (!Array.isArray(rawItems)) {
    return [];
  }

  const mergedById = new Map<string, number>();

  for (const rawItem of rawItems) {
    if (!isValidRawItem(rawItem)) {
      continue;
    }

    const id = rawItem.id.trim();
    if (validProductIds && !validProductIds.has(id)) {
      continue;
    }

    const existingQty = mergedById.get(id);
    if (existingQty === undefined) {
      if (mergedById.size >= MAX_QUOTE_ITEMS) {
        continue;
      }
      mergedById.set(id, clampQuantity(rawItem.qtd));
      continue;
    }

    mergedById.set(id, clampQuantity(existingQty + Math.trunc(rawItem.qtd)));
  }

  return Array.from(mergedById.entries(), ([id, qtd]) => ({ id, qtd }));
}

export function addQuoteItem(
  items: readonly QuoteItem[],
  id: string,
  qty = MIN_ITEM_QTY
): QuoteItem[] {
  const normalizedId = id.trim();
  if (!normalizedId || !Number.isFinite(qty) || Math.trunc(qty) < MIN_ITEM_QTY) {
    return [...items];
  }

  const increment = Math.trunc(qty);
  const existingIndex = items.findIndex((item) => item.id === normalizedId);

  if (existingIndex >= 0) {
    return items.map((item, index) =>
      index === existingIndex ? { id: item.id, qtd: clampQuantity(item.qtd + increment) } : item
    );
  }

  if (items.length >= MAX_QUOTE_ITEMS) {
    return [...items];
  }

  return [...items, { id: normalizedId, qtd: clampQuantity(increment) }];
}

export function setQuoteItemQty(items: readonly QuoteItem[], id: string, qty: number): QuoteItem[] {
  const normalizedId = id.trim();
  if (!normalizedId || !Number.isFinite(qty)) {
    return [...items];
  }

  const integerQty = Math.trunc(qty);
  if (integerQty < MIN_ITEM_QTY) {
    return removeQuoteItem(items, normalizedId);
  }

  const existingIndex = items.findIndex((item) => item.id === normalizedId);
  if (existingIndex >= 0) {
    return items.map((item, index) =>
      index === existingIndex ? { id: item.id, qtd: clampQuantity(integerQty) } : item
    );
  }

  if (items.length >= MAX_QUOTE_ITEMS) {
    return [...items];
  }

  return [...items, { id: normalizedId, qtd: clampQuantity(integerQty) }];
}

export function removeQuoteItem(items: readonly QuoteItem[], id: string): QuoteItem[] {
  const normalizedId = id.trim();
  return items.filter((item) => item.id !== normalizedId);
}

export function selectTotalUnits(items: readonly QuoteItem[]): number {
  return items.reduce((total, item) => total + item.qtd, 0);
}

export function selectDistinctCount(items: readonly QuoteItem[]): number {
  return items.length;
}

export function selectItemQty(items: readonly QuoteItem[], id: string): number {
  return items.find((item) => item.id === id)?.qtd ?? 0;
}

export interface QuoteCatalogProduct {
  readonly id: string;
  readonly slug: string;
  readonly nome: string;
  readonly sabor: string | null;
  readonly categoria: string;
  readonly marca: string;
  readonly quantidade_texto: string | null;
  readonly imagem: string | null;
  readonly ordem: number;
}

export function toQuoteCatalogProducts(products: readonly Product[]): QuoteCatalogProduct[] {
  return products.map((product) => ({
    id: product.id,
    slug: product.slug,
    nome: product.nome,
    sabor: product.sabor,
    categoria: product.categoria,
    marca: product.marca,
    quantidade_texto: product.quantidade_texto,
    imagem: product.imagem,
    ordem: product.ordem,
  }));
}

export function formatQuoteItemsCount(count: number): string {
  if (count === 1) {
    return '1 item na lista';
  }
  return `${count} itens na lista`;
}

export function selectCategorySummary(
  items: readonly QuoteItem[],
  products: readonly Pick<Product, 'id' | 'categoria'>[],
  categories: readonly ProductCategory[]
): QuoteCategorySummary[] {
  const productCategoryById = new Map(products.map((product) => [product.id, product.categoria]));
  const countsByCategory = new Map<string, { distinctCount: number; totalUnits: number }>();

  for (const item of items) {
    const categoryId = productCategoryById.get(item.id);
    if (!categoryId) {
      continue;
    }

    const current = countsByCategory.get(categoryId) ?? { distinctCount: 0, totalUnits: 0 };
    countsByCategory.set(categoryId, {
      distinctCount: current.distinctCount + 1,
      totalUnits: current.totalUnits + item.qtd,
    });
  }

  return [...categories]
    .sort((a, b) => a.ordem - b.ordem)
    .flatMap((category) => {
      const counts = countsByCategory.get(category.id);
      if (!counts) {
        return [];
      }
      return [
        {
          categoryId: category.id,
          categoryName: category.nome,
          distinctCount: counts.distinctCount,
          totalUnits: counts.totalUnits,
        },
      ];
    });
}
