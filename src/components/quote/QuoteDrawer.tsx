'use client';

import { useId, useMemo, useRef } from 'react';
import Link from 'next/link';
import { Minus, Plus, RotateCcw, ShoppingBag, Trash2, X } from 'lucide-react';
import { getProductDisplayName, getVisibleBrandLabel } from '@/lib/catalog';
import { ProductImage } from '@/components/ui/ProductImage';
import { useDialogFocusTrap } from '@/components/ui/useDialogFocusTrap';
import { MAX_ITEM_QTY } from '@/features/quote/constants';
import {
  selectCategorySummary,
  selectDistinctCount,
  selectTotalUnits,
  type QuoteCatalogProduct,
  type QuoteItem,
} from '@/features/quote/list';
import { useQuoteStoreSelector, useQuoteUI } from '@/features/quote/QuoteProvider';

interface QuoteDrawerProps {
  onContinue?: () => void;
}

interface ResolvedQuoteItem {
  item: QuoteItem;
  product: QuoteCatalogProduct;
}

function formatUnitsLabel(units: number): string {
  return units === 1 ? '1 unidade' : `${units} unidades`;
}

function formatDistinctLabel(count: number): string {
  return count === 1 ? '1 produto' : `${count} produtos`;
}

export function QuoteDrawer({ onContinue }: QuoteDrawerProps): JSX.Element | null {
  const headingId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const {
    products,
    categories,
    isDrawerOpen,
    drawerTriggerElement,
    closeDrawer,
    updateProductQty,
    removeProductFromQuote,
    clearQuoteWithUndo,
    undoClearQuote,
  } = useQuoteUI();

  const items = useQuoteStoreSelector((state) => state.items);
  const lastClearedItems = useQuoteStoreSelector((state) => state.lastClearedItems);

  useDialogFocusTrap({
    isOpen: isDrawerOpen,
    dialogRef,
    initialFocusRef: closeButtonRef,
    returnFocusTo: drawerTriggerElement,
    onClose: closeDrawer,
  });

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products]
  );

  const resolvedItems = useMemo<ResolvedQuoteItem[]>(
    () =>
      items.flatMap((item) => {
        const product = productById.get(item.id);
        return product ? [{ item, product }] : [];
      }),
    [items, productById]
  );

  const categorySummary = useMemo(
    () => selectCategorySummary(items, products, categories),
    [items, products, categories]
  );

  const totalUnits = selectTotalUnits(items);
  const distinctCount = selectDistinctCount(items);
  const canUndoClear = Boolean(lastClearedItems && lastClearedItems.length > 0);

  if (!isDrawerOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-bonita-ink/60"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeDrawer();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="flex h-full w-full flex-col bg-bonita-white shadow-2xl sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-bonita-green-100 px-4 py-4 sm:px-6">
          <div>
            <h2 id={headingId} className="font-heading text-2xl font-bold text-bonita-green-900">
              Minha lista
            </h2>
            <p className="text-sm text-bonita-gray-700">
              {distinctCount === 0
                ? 'Nenhum item selecionado'
                : `${formatDistinctLabel(distinctCount)} · ${formatUnitsLabel(totalUnits)}`}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar minha lista"
            className="flex min-h-tap min-w-tap items-center justify-center rounded-pill border border-bonita-green-100 bg-bonita-white text-bonita-ink transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        {canUndoClear && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 border-b border-bonita-green-100 bg-bonita-green-100 px-4 py-3 sm:px-6"
          >
            <p className="text-sm font-semibold text-bonita-green-900">Lista limpa.</p>
            <button
              type="button"
              onClick={undoClearQuote}
              className="inline-flex min-h-tap items-center gap-1.5 rounded-pill bg-bonita-white px-4 py-2 text-sm font-semibold text-bonita-green-900 ring-1 ring-bonita-green-700 transition-colors hover:bg-bonita-cream-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Desfazer
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-card bg-bonita-cream-100 px-6 py-12 text-center">
              <ShoppingBag aria-hidden="true" className="mb-4 h-10 w-10 text-bonita-green-700" />
              <p className="mb-2 font-heading text-xl font-bold text-bonita-green-900">
                Sua lista está vazia.
              </p>
              <p className="mb-6 text-sm text-bonita-gray-700">
                Escolha os produtos no catálogo para montar seu pedido de orçamento.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/catalogo"
                  onClick={closeDrawer}
                  className="inline-flex min-h-tap items-center justify-center rounded-pill bg-bonita-green-700 px-6 py-3 text-sm font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  Ver catálogo
                </Link>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="inline-flex min-h-tap items-center justify-center rounded-pill border border-bonita-green-700 bg-bonita-white px-6 py-3 text-sm font-semibold text-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  Continuar escolhendo
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="space-y-4" aria-label="Itens na lista de orçamento">
                {resolvedItems.map(({ item, product }) => {
                  const displayName = getProductDisplayName(product);
                  const brandLabel = getVisibleBrandLabel(product.marca);

                  return (
                    <li
                      key={product.id}
                      className="flex gap-3 rounded-card border border-bonita-green-100 bg-bonita-white p-3"
                    >
                      <Link
                        href={`/produtos/${product.slug}`}
                        onClick={closeDrawer}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="w-16 shrink-0"
                      >
                        <ProductImage src={product.imagem} alt="" sizes="64px" />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {brandLabel && (
                              <span className="mb-1 inline-flex rounded-pill bg-bonita-green-100 px-2 py-0.5 text-xs font-semibold text-bonita-green-900">
                                {brandLabel}
                              </span>
                            )}
                            <h3 className="font-heading text-base font-bold text-bonita-ink">
                              <Link
                                href={`/produtos/${product.slug}`}
                                onClick={closeDrawer}
                                className="text-bonita-ink hover:text-bonita-green-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                              >
                                {displayName}
                              </Link>
                            </h3>
                            {product.quantidade_texto && (
                              <p className="text-xs text-bonita-gray-700">
                                {product.quantidade_texto}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => removeProductFromQuote(product)}
                            aria-label={`Remover ${displayName} da lista`}
                            className="flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-pill text-bonita-gray-700 transition-colors hover:bg-bonita-cream-100 hover:text-bonita-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-pill border border-bonita-green-700 bg-bonita-white">
                            <button
                              type="button"
                              onClick={() => updateProductQty(product, item.qtd - 1)}
                              aria-label={`Diminuir quantidade de ${displayName}`}
                              className="flex min-h-tap min-w-tap items-center justify-center rounded-l-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                            >
                              <Minus aria-hidden="true" className="h-4 w-4" />
                            </button>

                            <span
                              aria-label={`Quantidade de ${displayName}: ${item.qtd}`}
                              className="min-w-[2.25rem] text-center text-sm font-bold text-bonita-ink"
                            >
                              {item.qtd}
                            </span>

                            <button
                              type="button"
                              onClick={() => updateProductQty(product, item.qtd + 1)}
                              disabled={item.qtd >= MAX_ITEM_QTY}
                              aria-label={`Aumentar quantidade de ${displayName}`}
                              className="flex min-h-tap min-w-tap items-center justify-center rounded-r-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                            >
                              <Plus aria-hidden="true" className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {categorySummary.length > 0 && (
                <section
                  aria-label="Resumo por categoria"
                  className="rounded-card bg-bonita-cream-100 p-4"
                >
                  <h3 className="mb-2 font-heading text-base font-bold text-bonita-green-900">
                    Resumo por categoria
                  </h3>
                  <ul className="space-y-1 text-sm text-bonita-ink">
                    {categorySummary.map((summary) => (
                      <li key={summary.categoryId} className="flex justify-between gap-2">
                        <span>{summary.categoryName}</span>
                        <span className="font-semibold">
                          {formatDistinctLabel(summary.distinctCount)} (
                          {formatUnitsLabel(summary.totalUnits)})
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="space-y-3 border-t border-bonita-green-100 bg-bonita-white p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={clearQuoteWithUndo}
                className="inline-flex min-h-tap items-center gap-1.5 rounded-pill px-3 py-2 text-sm font-semibold text-bonita-red-700 transition-colors hover:bg-bonita-cream-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
                Limpar lista
              </button>

              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex min-h-tap items-center rounded-pill px-4 py-2 text-sm font-semibold text-bonita-green-700 underline hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                Continuar escolhendo
              </button>
            </div>

            {onContinue && (
              <button
                type="button"
                onClick={onContinue}
                className="min-h-tap w-full rounded-pill bg-bonita-green-700 px-6 py-3 text-base font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
              >
                Continuar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
