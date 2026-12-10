'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useStore, type StoreApi } from 'zustand';
import type { Product, ProductCategory } from '@/lib/product-schema';
import { getProductDisplayName } from '@/lib/catalog';
import { formatQuoteItemsCount, selectTotalUnits, type QuoteCatalogProduct } from './list';
import type { QuoteStorageAdapter } from './storage';
import { defaultQuoteStorage, quoteStore, type QuoteStoreState } from './store';

const UNDO_TIMEOUT_MS = 8000;

export interface QuoteUIContextValue {
  store: StoreApi<QuoteStoreState>;
  products: readonly QuoteCatalogProduct[];
  categories: readonly ProductCategory[];
  isDrawerOpen: boolean;
  drawerTriggerElement: HTMLElement | null;
  announcement: string;
  openDrawer: (triggerElement?: HTMLElement | null) => void;
  closeDrawer: () => void;
  addProductToQuote: (product: Pick<Product, 'id' | 'nome' | 'sabor'>, quantity?: number) => void;
  updateProductQty: (product: Pick<Product, 'id' | 'nome' | 'sabor'>, quantity: number) => void;
  removeProductFromQuote: (product: Pick<Product, 'id' | 'nome' | 'sabor'>) => void;
  clearQuoteWithUndo: () => void;
  undoClearQuote: () => void;
}

const QuoteUIContext = createContext<QuoteUIContextValue | null>(null);

interface QuoteProviderProps {
  products: readonly QuoteCatalogProduct[];
  categories: readonly ProductCategory[];
  store?: StoreApi<QuoteStoreState>;
  storage?: QuoteStorageAdapter;
  children: ReactNode;
}

export function QuoteProvider({
  products,
  categories,
  store = quoteStore,
  storage = defaultQuoteStorage,
  children,
}: QuoteProviderProps): JSX.Element {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTriggerElement, setDrawerTriggerElement] = useState<HTMLElement | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const validProductIds = useMemo(() => new Set(products.map((product) => product.id)), [products]);

  const clearUndoTimer = useCallback(() => {
    if (undoTimerRef.current !== null) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    store.getState().hydrate(validProductIds);
    const unsubscribe = storage.subscribe((rawItems) => {
      store.getState().syncFromRaw(rawItems);
    });

    return () => {
      unsubscribe();
      clearUndoTimer();
    };
  }, [store, storage, validProductIds, clearUndoTimer]);

  const openDrawer = useCallback((triggerElement?: HTMLElement | null) => {
    if (triggerElement) {
      setDrawerTriggerElement(triggerElement);
    } else if (document.activeElement instanceof HTMLElement) {
      setDrawerTriggerElement(document.activeElement);
    }
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const addProductToQuote = useCallback(
    (product: Pick<Product, 'id' | 'nome' | 'sabor'>, quantity = 1) => {
      clearUndoTimer();
      store.getState().add(product.id, quantity);
      const totalUnits = selectTotalUnits(store.getState().items);
      const displayName = getProductDisplayName(product);
      setAnnouncement(`${displayName} adicionado. ${formatQuoteItemsCount(totalUnits)}.`);
    },
    [store, clearUndoTimer]
  );

  const updateProductQty = useCallback(
    (product: Pick<Product, 'id' | 'nome' | 'sabor'>, quantity: number) => {
      clearUndoTimer();
      store.getState().setQty(product.id, quantity);
      const totalUnits = selectTotalUnits(store.getState().items);
      const displayName = getProductDisplayName(product);
      if (quantity < 1) {
        setAnnouncement(`${displayName} removido. ${formatQuoteItemsCount(totalUnits)}.`);
        return;
      }
      setAnnouncement(
        `Quantidade de ${displayName} atualizada. ${formatQuoteItemsCount(totalUnits)}.`
      );
    },
    [store, clearUndoTimer]
  );

  const removeProductFromQuote = useCallback(
    (product: Pick<Product, 'id' | 'nome' | 'sabor'>) => {
      clearUndoTimer();
      store.getState().remove(product.id);
      const totalUnits = selectTotalUnits(store.getState().items);
      const displayName = getProductDisplayName(product);
      setAnnouncement(`${displayName} removido. ${formatQuoteItemsCount(totalUnits)}.`);
    },
    [store, clearUndoTimer]
  );

  const clearQuoteWithUndo = useCallback(() => {
    if (store.getState().items.length === 0) {
      return;
    }
    clearUndoTimer();
    store.getState().clear();
    setAnnouncement('Lista limpa. Você pode desfazer esta ação.');
    undoTimerRef.current = setTimeout(() => {
      store.setState({ lastClearedItems: null });
      undoTimerRef.current = null;
    }, UNDO_TIMEOUT_MS);
  }, [store, clearUndoTimer]);

  const undoClearQuote = useCallback(() => {
    clearUndoTimer();
    store.getState().undoClear();
    const totalUnits = selectTotalUnits(store.getState().items);
    setAnnouncement(`Lista restaurada. ${formatQuoteItemsCount(totalUnits)}.`);
  }, [store, clearUndoTimer]);

  const value = useMemo<QuoteUIContextValue>(
    () => ({
      store,
      products,
      categories,
      isDrawerOpen,
      drawerTriggerElement,
      announcement,
      openDrawer,
      closeDrawer,
      addProductToQuote,
      updateProductQty,
      removeProductFromQuote,
      clearQuoteWithUndo,
      undoClearQuote,
    }),
    [
      store,
      products,
      categories,
      isDrawerOpen,
      drawerTriggerElement,
      announcement,
      openDrawer,
      closeDrawer,
      addProductToQuote,
      updateProductQty,
      removeProductFromQuote,
      clearQuoteWithUndo,
      undoClearQuote,
    ]
  );

  return (
    <QuoteUIContext.Provider value={value}>
      {children}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </QuoteUIContext.Provider>
  );
}

export function useOptionalQuoteUI(): QuoteUIContextValue | null {
  return useContext(QuoteUIContext);
}

export function useQuoteUI(): QuoteUIContextValue {
  const context = useContext(QuoteUIContext);
  if (!context) {
    throw new Error('useQuoteUI must be used within a QuoteProvider');
  }
  return context;
}

export function useQuoteStoreSelector<T>(selector: (state: QuoteStoreState) => T): T {
  const context = useOptionalQuoteUI();
  return useStore(context?.store ?? quoteStore, selector);
}
