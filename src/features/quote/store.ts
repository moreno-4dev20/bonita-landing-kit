import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import {
  addQuoteItem,
  removeQuoteItem,
  sanitizeQuoteItems,
  setQuoteItemQty,
  type QuoteItem,
} from './list';
import { createBrowserQuoteStorage, type QuoteStorageAdapter } from './storage';

export interface QuoteStoreState {
  items: QuoteItem[];
  lastClearedItems: QuoteItem[] | null;
  hasHydrated: boolean;
  validProductIds: ReadonlySet<string> | null;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  undoClear: () => void;
  hydrate: (validProductIds?: ReadonlySet<string>) => void;
  syncCatalog: (validProductIds: ReadonlySet<string>) => void;
  syncFromRaw: (rawItems: unknown) => void;
}

export interface CreateQuoteStoreOptions {
  storage?: QuoteStorageAdapter;
  initialItems?: readonly QuoteItem[];
}

function areItemsEqual(a: readonly QuoteItem[], b: readonly QuoteItem[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  return a.every((item, index) => item.id === b[index]?.id && item.qtd === b[index]?.qtd);
}

export function createQuoteStore(options: CreateQuoteStoreOptions = {}) {
  const storage = options.storage ?? createBrowserQuoteStorage();
  const initialItems = sanitizeQuoteItems(options.initialItems ?? []);

  return createStore<QuoteStoreState>((set, get) => ({
    items: initialItems,
    lastClearedItems: null,
    hasHydrated: false,
    validProductIds: null,

    add(id, qty) {
      const { items, validProductIds } = get();
      const normalizedId = id.trim();
      if (validProductIds && !validProductIds.has(normalizedId)) {
        return;
      }

      const nextItems = addQuoteItem(items, normalizedId, qty);
      if (areItemsEqual(items, nextItems)) {
        return;
      }

      storage.write(nextItems);
      set({ items: nextItems, lastClearedItems: null });
    },

    setQty(id, qty) {
      const { items, validProductIds } = get();
      const normalizedId = id.trim();
      if (validProductIds && !validProductIds.has(normalizedId)) {
        return;
      }

      const nextItems = setQuoteItemQty(items, normalizedId, qty);
      if (areItemsEqual(items, nextItems)) {
        return;
      }

      storage.write(nextItems);
      set({ items: nextItems, lastClearedItems: null });
    },

    remove(id) {
      const { items } = get();
      const nextItems = removeQuoteItem(items, id);
      if (areItemsEqual(items, nextItems)) {
        return;
      }

      storage.write(nextItems);
      set({ items: nextItems, lastClearedItems: null });
    },

    clear() {
      const { items } = get();
      if (items.length === 0) {
        return;
      }

      storage.write([]);
      set({ items: [], lastClearedItems: items });
    },

    undoClear() {
      const { lastClearedItems, validProductIds } = get();
      if (!lastClearedItems || lastClearedItems.length === 0) {
        return;
      }

      const restored = sanitizeQuoteItems(lastClearedItems, validProductIds ?? undefined);
      storage.write(restored);
      set({ items: restored, lastClearedItems: null });
    },

    hydrate(validProductIds) {
      const activeIds = validProductIds ?? get().validProductIds ?? undefined;
      const persistedItems = storage.read(activeIds);
      const rawWithoutFilter = storage.read();

      if (activeIds && !areItemsEqual(persistedItems, rawWithoutFilter)) {
        storage.write(persistedItems);
      }

      set({
        items: persistedItems,
        hasHydrated: true,
        validProductIds: activeIds ?? null,
      });
    },

    syncCatalog(validProductIds) {
      const { items, lastClearedItems } = get();
      const sanitizedItems = sanitizeQuoteItems(items, validProductIds);
      const sanitizedCleared = lastClearedItems
        ? sanitizeQuoteItems(lastClearedItems, validProductIds)
        : null;

      if (!areItemsEqual(items, sanitizedItems)) {
        storage.write(sanitizedItems);
      }

      set({
        items: sanitizedItems,
        lastClearedItems: sanitizedCleared && sanitizedCleared.length > 0 ? sanitizedCleared : null,
        validProductIds,
      });
    },

    syncFromRaw(rawItems) {
      const { validProductIds } = get();
      const nextItems = sanitizeQuoteItems(rawItems, validProductIds ?? undefined);
      set({ items: nextItems, lastClearedItems: null, hasHydrated: true });
    },
  }));
}

export const defaultQuoteStorage = createBrowserQuoteStorage();
export const quoteStore = createQuoteStore({ storage: defaultQuoteStorage });

export function useQuoteStore<T>(selector: (state: QuoteStoreState) => T): T {
  return useStore(quoteStore, selector);
}
