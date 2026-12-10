import { describe, it, expect } from 'vitest';
import { MAX_ITEM_QTY, MAX_QUOTE_ITEMS } from '@/features/quote/constants';
import {
  addQuoteItem,
  removeQuoteItem,
  sanitizeQuoteItems,
  selectCategorySummary,
  selectDistinctCount,
  selectItemQty,
  selectTotalUnits,
  setQuoteItemQty,
} from '@/features/quote/list';
import type { ProductCategory } from '@/lib/product-schema';

describe('quote list pure operations', () => {
  it('sanitizes invalid entries, unknown ids, duplicate ids, quantities and max items', () => {
    const validIds = new Set(
      Array.from({ length: MAX_QUOTE_ITEMS + 5 }, (_, index) => `prod-${index + 1}`)
    );

    const raw = [
      null,
      { id: '', qtd: 2 },
      { id: 'prod-1', qtd: 0 },
      { id: 'prod-1', qtd: -3 },
      { id: 'prod-1', qtd: Number.NaN },
      { id: 'unknown-id', qtd: 2 },
      { id: 'prod-1', qtd: 2.9 },
      { id: 'prod-1', qtd: 5 },
      { id: 'prod-2', qtd: 150 },
      ...Array.from({ length: MAX_QUOTE_ITEMS + 3 }, (_, index) => ({
        id: `prod-${index + 3}`,
        qtd: 1,
      })),
    ];

    const sanitized = sanitizeQuoteItems(raw, validIds);

    expect(sanitized).toHaveLength(MAX_QUOTE_ITEMS);
    expect(sanitized[0]).toEqual({ id: 'prod-1', qtd: 7 });
    expect(sanitized[1]).toEqual({ id: 'prod-2', qtd: MAX_ITEM_QTY });
    expect(sanitized.some((item) => item.id === 'unknown-id')).toBe(false);
  });

  it('returns empty array when raw input is not an array', () => {
    expect(sanitizeQuoteItems(null)).toEqual([]);
    expect(sanitizeQuoteItems({ id: 'a', qtd: 1 })).toEqual([]);
  });

  it('adds items, increments existing items up to 99, and respects max 40 distinct items', () => {
    let items = addQuoteItem([], 'amendoim-pimenta', 2);
    items = addQuoteItem(items, 'amendoim-pimenta', 98);
    expect(items).toEqual([{ id: 'amendoim-pimenta', qtd: MAX_ITEM_QTY }]);

    const fullList = Array.from({ length: MAX_QUOTE_ITEMS }, (_, index) => ({
      id: `item-${index + 1}`,
      qtd: 1,
    }));

    const afterNewItem = addQuoteItem(fullList, 'extra-item', 1);
    expect(afterNewItem).toHaveLength(MAX_QUOTE_ITEMS);
    expect(afterNewItem.some((item) => item.id === 'extra-item')).toBe(false);

    const afterIncrementExisting = addQuoteItem(fullList, 'item-1', 3);
    expect(afterIncrementExisting).toHaveLength(MAX_QUOTE_ITEMS);
    expect(afterIncrementExisting[0]).toEqual({ id: 'item-1', qtd: 4 });
  });

  it('sets quantity within 1-99 and removes item when quantity is below 1', () => {
    const initial = [{ id: 'batata-vinagrete', qtd: 2 }];

    expect(setQuoteItemQty(initial, 'batata-vinagrete', 120)).toEqual([
      { id: 'batata-vinagrete', qtd: MAX_ITEM_QTY },
    ]);
    expect(setQuoteItemQty(initial, 'batata-vinagrete', 0)).toEqual([]);
    expect(setQuoteItemQty(initial, 'batata-vinagrete', -2)).toEqual([]);
    expect(removeQuoteItem(initial, 'batata-vinagrete')).toEqual([]);
  });

  it('computes derived selectors and category summary ordered by category ordem', () => {
    const items = [
      { id: 'batata-vinagrete', qtd: 2 },
      { id: 'cebola-vinagrete', qtd: 1 },
      { id: 'amendoim-pimenta', qtd: 4 },
    ];
    const products = [
      { id: 'amendoim-pimenta', categoria: 'amendoim' },
      { id: 'batata-vinagrete', categoria: 'conservas' },
      { id: 'cebola-vinagrete', categoria: 'conservas' },
    ];
    const categories: ProductCategory[] = [
      { id: 'conservas', nome: 'Conservas a vinagrete', ordem: 2 },
      { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
      { id: 'ovos', nome: 'Ovos in natura', ordem: 4 },
    ];

    expect(selectDistinctCount(items)).toBe(3);
    expect(selectTotalUnits(items)).toBe(7);
    expect(selectItemQty(items, 'batata-vinagrete')).toBe(2);
    expect(selectItemQty(items, 'inexistente')).toBe(0);
    expect(selectCategorySummary(items, products, categories)).toEqual([
      {
        categoryId: 'amendoim',
        categoryName: 'Amendoim crocante',
        distinctCount: 1,
        totalUnits: 4,
      },
      {
        categoryId: 'conservas',
        categoryName: 'Conservas a vinagrete',
        distinctCount: 2,
        totalUnits: 3,
      },
    ]);
  });
});
