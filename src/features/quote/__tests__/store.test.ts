import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  MAX_ITEM_QTY,
  MAX_QUOTE_ITEMS,
  QUOTE_STORAGE_KEY,
  QUOTE_STORAGE_VERSION,
} from '@/features/quote/constants';
import { createBrowserQuoteStorage } from '@/features/quote/storage';
import { createQuoteStore } from '@/features/quote/store';

describe('quote store and storage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists versioned items in localStorage and removes unknown ids on hydrate', () => {
    window.localStorage.setItem(
      QUOTE_STORAGE_KEY,
      JSON.stringify({
        version: QUOTE_STORAGE_VERSION,
        items: [
          { id: 'amendoim-pimenta', qtd: 2 },
          { id: 'produto-removido', qtd: 5 },
          { id: 'batata-vinagrete', qtd: 150 },
        ],
      })
    );

    const store = createQuoteStore();
    const validIds = new Set(['amendoim-pimenta', 'batata-vinagrete']);

    store.getState().hydrate(validIds);

    expect(store.getState().hasHydrated).toBe(true);
    expect(store.getState().items).toEqual([
      { id: 'amendoim-pimenta', qtd: 2 },
      { id: 'batata-vinagrete', qtd: MAX_ITEM_QTY },
    ]);

    const saved = JSON.parse(window.localStorage.getItem(QUOTE_STORAGE_KEY) ?? '{}');
    expect(saved).toEqual({
      version: QUOTE_STORAGE_VERSION,
      items: [
        { id: 'amendoim-pimenta', qtd: 2 },
        { id: 'batata-vinagrete', qtd: MAX_ITEM_QTY },
      ],
    });
  });

  it('ignores unknown ids on add/setQty when catalog ids are known and enforces max 40 items', () => {
    const validIds = new Set(
      Array.from({ length: MAX_QUOTE_ITEMS + 5 }, (_, index) => `prod-${index + 1}`)
    );
    const store = createQuoteStore();
    store.getState().hydrate(validIds);

    store.getState().add('inativo-ou-desconhecido', 2);
    expect(store.getState().items).toEqual([]);

    for (let index = 1; index <= MAX_QUOTE_ITEMS + 3; index += 1) {
      store.getState().add(`prod-${index}`, 1);
    }

    expect(store.getState().items).toHaveLength(MAX_QUOTE_ITEMS);
    store.getState().setQty('prod-1', 120);
    expect(store.getState().items[0]).toEqual({ id: 'prod-1', qtd: MAX_ITEM_QTY });
  });

  it('works in memory when localStorage throws errors (private mode / blocked storage)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: storage disabled');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const store = createQuoteStore();
    store.getState().hydrate(new Set(['amendoim-pimenta', 'batata-vinagrete']));
    store.getState().add('amendoim-pimenta', 3);
    store.getState().setQty('batata-vinagrete', 2);

    expect(store.getState().items).toEqual([
      { id: 'amendoim-pimenta', qtd: 3 },
      { id: 'batata-vinagrete', qtd: 2 },
    ]);

    store.getState().remove('amendoim-pimenta');
    expect(store.getState().items).toEqual([{ id: 'batata-vinagrete', qtd: 2 }]);

    // Re-hydrating on route navigation must not wipe in-memory items when storage is blocked
    store.getState().hydrate(new Set(['amendoim-pimenta', 'batata-vinagrete']));
    expect(store.getState().items).toEqual([{ id: 'batata-vinagrete', qtd: 2 }]);
  });

  it('works in memory when window.localStorage getter throws', () => {
    const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Access denied');
      },
    });

    try {
      const store = createQuoteStore();
      store.getState().hydrate();
      store.getState().add('amendoim-pimenta', 1);
      expect(store.getState().items).toEqual([{ id: 'amendoim-pimenta', qtd: 1 }]);
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(window, 'localStorage', originalDescriptor);
      }
    }
  });

  it('recovers safely from corrupted JSON or wrong storage version', () => {
    window.localStorage.setItem(QUOTE_STORAGE_KEY, '{corrupted-json');
    const corruptedStore = createQuoteStore();
    corruptedStore.getState().hydrate();
    expect(corruptedStore.getState().items).toEqual([]);

    window.localStorage.setItem(
      QUOTE_STORAGE_KEY,
      JSON.stringify({ version: 999, items: [{ id: 'amendoim-pimenta', qtd: 2 }] })
    );
    const wrongVersionStore = createQuoteStore();
    wrongVersionStore.getState().hydrate();
    expect(wrongVersionStore.getState().items).toEqual([]);
  });

  it('supports clear and undoClear while keeping catalog sanitization', () => {
    const store = createQuoteStore();
    store.getState().hydrate(new Set(['amendoim-pimenta', 'batata-vinagrete']));
    store.getState().add('amendoim-pimenta', 2);
    store.getState().add('batata-vinagrete', 1);

    store.getState().clear();
    expect(store.getState().items).toEqual([]);

    store.getState().syncCatalog(new Set(['amendoim-pimenta']));
    store.getState().undoClear();
    expect(store.getState().items).toEqual([{ id: 'amendoim-pimenta', qtd: 2 }]);
  });

  it('synchronizes changes across browser tabs via storage event', () => {
    const storage = createBrowserQuoteStorage();
    const store = createQuoteStore({ storage });
    store.getState().hydrate(new Set(['amendoim-pimenta', 'batata-vinagrete']));

    const unsubscribe = storage.subscribe((rawItems) => {
      store.getState().syncFromRaw(rawItems);
    });

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: QUOTE_STORAGE_KEY,
        newValue: JSON.stringify({
          version: QUOTE_STORAGE_VERSION,
          items: [
            { id: 'batata-vinagrete', qtd: 4 },
            { id: 'inativo', qtd: 2 },
          ],
        }),
      })
    );

    expect(store.getState().items).toEqual([{ id: 'batata-vinagrete', qtd: 4 }]);

    window.dispatchEvent(new StorageEvent('storage', { key: null, newValue: null }));
    expect(store.getState().items).toEqual([]);

    unsubscribe();
  });
});
