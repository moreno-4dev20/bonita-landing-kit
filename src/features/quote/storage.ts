import { QUOTE_STORAGE_KEY, QUOTE_STORAGE_VERSION } from './constants';
import { sanitizeQuoteItems, type QuoteItem } from './list';

interface PersistedQuotePayload {
  version: number;
  items: unknown;
}

export interface QuoteStorageAdapter {
  read: (validProductIds?: ReadonlySet<string>) => QuoteItem[];
  write: (items: readonly QuoteItem[]) => void;
  subscribe: (onSync: (rawItems: unknown) => void) => () => void;
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function parsePersistedQuotePayload(rawValue: string | null): unknown {
  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<PersistedQuotePayload>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      parsed.version !== QUOTE_STORAGE_VERSION ||
      !Array.isArray(parsed.items)
    ) {
      return [];
    }
    return parsed.items;
  } catch {
    return [];
  }
}

export function createBrowserQuoteStorage(storageKey = QUOTE_STORAGE_KEY): QuoteStorageAdapter {
  return {
    read(validProductIds) {
      const storage = getSafeLocalStorage();
      if (!storage) {
        return [];
      }

      try {
        const rawValue = storage.getItem(storageKey);
        const rawItems = parsePersistedQuotePayload(rawValue);
        return sanitizeQuoteItems(rawItems, validProductIds);
      } catch {
        return [];
      }
    },

    write(items) {
      const storage = getSafeLocalStorage();
      if (!storage) {
        return;
      }

      try {
        const payload: PersistedQuotePayload = {
          version: QUOTE_STORAGE_VERSION,
          items: [...items],
        };
        storage.setItem(storageKey, JSON.stringify(payload));
      } catch {
        // Fallback silencioso: a lista continua funcionando em memória
      }
    },

    subscribe(onSync) {
      if (typeof window === 'undefined') {
        return () => {};
      }

      const handleStorage = (event: StorageEvent): void => {
        if (event.key !== null && event.key !== storageKey) {
          return;
        }

        if (event.key === null) {
          onSync([]);
          return;
        }

        onSync(parsePersistedQuotePayload(event.newValue));
      };

      window.addEventListener('storage', handleStorage);
      return () => {
        window.removeEventListener('storage', handleStorage);
      };
    },
  };
}
