'use client';

import { useState, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { Product } from '@/lib/product-schema';
import {
  clampQuantity,
  formatAllergenLabel,
  formatNutritionRows,
  formatPriceCents,
  getProductDisplayName,
  getVisibleBrandLabel,
  MAX_ITEM_QUANTITY,
  MIN_ITEM_QUANTITY,
} from '@/lib/catalog';
import { ProductImage } from '@/components/ui/ProductImage';
import { selectItemQty } from '@/features/quote/list';
import { useOptionalQuoteUI, useQuoteStoreSelector } from '@/features/quote/QuoteProvider';
import { ProductNutritionTable } from './ProductNutritionTable';

interface ProductDetailsContentProps {
  product: Product;
  categoryName?: string;
  headingLevel?: 'h1' | 'h2';
  headingId?: string;
  onAddToCart?: (product: Product, quantity: number) => void;
  onBeforeOpenDrawer?: () => void;
  showPrices?: boolean;
  footerSlot?: ReactNode;
}

export function ProductDetailsContent({
  product,
  categoryName,
  headingLevel = 'h1',
  headingId,
  onAddToCart,
  onBeforeOpenDrawer,
  showPrices = process.env.NEXT_PUBLIC_SHOW_PRICES === 'true',
  footerSlot,
}: ProductDetailsContentProps): JSX.Element {
  const [quantity, setQuantity] = useState<number>(MIN_ITEM_QUANTITY);
  const [quantityInput, setQuantityInput] = useState<string>(String(MIN_ITEM_QUANTITY));
  const quoteUI = useOptionalQuoteUI();
  const storeQty = useQuoteStoreSelector((state) => selectItemQty(state.items, product.id));
  const itemQtyInList = quoteUI && !onAddToCart ? storeQty : 0;

  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);
  const shouldShowPrice = showPrices && product.exibir_preco && product.preco_centavos !== null;
  const hasAllergens = Boolean(product.alergicos && product.alergicos.length > 0);
  const hasNutrition = Boolean(
    product.informacao_nutricional && formatNutritionRows(product.informacao_nutricional).length > 0
  );
  const hasDetails = Boolean(
    product.ingredientes || hasAllergens || product.conservacao || hasNutrition
  );

  const HeadingTag = headingLevel;
  const SubheadingTag = headingLevel === 'h1' ? 'h2' : 'h3';

  const commitQuantity = (nextValue: number): void => {
    const clamped = clampQuantity(nextValue);
    setQuantity(clamped);
    setQuantityInput(String(clamped));
  };

  const handleInputChange = (rawValue: string): void => {
    if (rawValue === '') {
      setQuantityInput('');
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) {
      return;
    }
    commitQuantity(parsed);
  };

  const handleInputBlur = (): void => {
    commitQuantity(Number(quantityInput));
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2 md:items-start">
        <div className="mx-auto w-full max-w-md">
          <ProductImage
            src={product.imagem}
            alt={displayName}
            priority
            sizes="(max-width: 768px) 100vw, 448px"
          />
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {categoryName && (
              <span className="inline-flex rounded-pill bg-bonita-cream-100 px-3 py-1 text-xs font-semibold text-bonita-ink">
                {categoryName}
              </span>
            )}
            {brandLabel && (
              <span className="inline-flex rounded-pill bg-bonita-green-100 px-3 py-1 text-xs font-semibold text-bonita-green-900">
                {brandLabel} · Revenda autorizada
              </span>
            )}
          </div>

          <HeadingTag
            id={headingId}
            className="font-heading text-3xl font-bold text-bonita-green-900 md:text-4xl"
          >
            {displayName}
          </HeadingTag>

          {(product.quantidade_texto || product.unidade_venda) && (
            <p className="text-base font-medium text-bonita-gray-700">
              {product.unidade_venda ? `Embalagem: ${product.unidade_venda}` : ''}
              {product.unidade_venda && product.quantidade_texto ? ' · ' : ''}
              {product.quantidade_texto ?? ''}
            </p>
          )}

          {shouldShowPrice && product.preco_centavos !== null && (
            <div className="rounded-card bg-bonita-green-100 p-4">
              <p className="text-2xl font-bold text-bonita-green-900">
                {formatPriceCents(product.preco_centavos)}
              </p>
              <p className="text-xs text-bonita-gray-700">
                Valores sujeitos a alteração sem aviso prévio
              </p>
            </div>
          )}

          {product.descricao_curta && (
            <p className="text-base leading-relaxed text-bonita-ink">{product.descricao_curta}</p>
          )}

          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-pill border border-bonita-green-700 bg-bonita-white">
                <button
                  type="button"
                  onClick={() => commitQuantity(quantity - 1)}
                  disabled={quantity <= MIN_ITEM_QUANTITY}
                  aria-label={`Diminuir quantidade de ${displayName}`}
                  className="flex min-h-tap min-w-tap items-center justify-center rounded-l-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  <Minus aria-hidden="true" className="h-4 w-4" />
                </button>

                <input
                  type="number"
                  min={MIN_ITEM_QUANTITY}
                  max={MAX_ITEM_QUANTITY}
                  value={quantityInput}
                  onChange={(event) => handleInputChange(event.target.value)}
                  onBlur={handleInputBlur}
                  aria-label={`Quantidade de ${displayName}`}
                  className="min-h-tap w-14 bg-transparent text-center text-base font-bold text-bonita-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                />

                <button
                  type="button"
                  onClick={() => commitQuantity(quantity + 1)}
                  disabled={quantity >= MAX_ITEM_QUANTITY}
                  aria-label={`Aumentar quantidade de ${displayName}`}
                  className="flex min-h-tap min-w-tap items-center justify-center rounded-r-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextQty = clampQuantity(Number(quantityInput));
                  if (onAddToCart) {
                    onAddToCart(product, nextQty);
                    return;
                  }
                  quoteUI?.addProductToQuote(product, nextQty);
                }}
                className="min-h-tap flex-1 rounded-pill bg-bonita-green-700 px-6 py-3 text-base font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2 active:scale-95"
              >
                Adicionar à lista
              </button>
            </div>

            {itemQtyInList > 0 && quoteUI && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-bonita-green-100 px-4 py-3">
                <p className="text-sm font-semibold text-bonita-green-900">
                  Na sua lista: {itemQtyInList} {itemQtyInList === 1 ? 'unidade' : 'unidades'}
                </p>
                <button
                  type="button"
                  onClick={(event) => {
                    const trigger = event.currentTarget;
                    onBeforeOpenDrawer?.();
                    quoteUI.openDrawer(onBeforeOpenDrawer ? undefined : trigger);
                  }}
                  className="inline-flex min-h-tap items-center rounded-pill bg-bonita-white px-4 py-2 text-sm font-semibold text-bonita-green-900 ring-1 ring-bonita-green-700 transition-colors hover:bg-bonita-cream-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  Ver lista
                </button>
              </div>
            )}

            {footerSlot}
          </div>
        </div>
      </div>

      {hasDetails && (
        <div className="grid gap-6 border-t border-bonita-green-100 pt-8 md:grid-cols-2">
          <div className="space-y-6">
            {product.ingredientes && (
              <section aria-label="Ingredientes">
                <SubheadingTag className="mb-2 font-heading text-xl font-bold text-bonita-green-900">
                  Ingredientes
                </SubheadingTag>
                <p className="text-sm leading-relaxed text-bonita-ink">{product.ingredientes}</p>
              </section>
            )}

            {hasAllergens && product.alergicos && (
              <section
                aria-label="Alergênicos"
                className="rounded-card border border-bonita-red-700 bg-bonita-cream-100 p-4"
              >
                <SubheadingTag className="mb-1 font-heading text-lg font-bold text-bonita-red-700">
                  Alergênicos
                </SubheadingTag>
                <p className="text-sm font-semibold text-bonita-ink">
                  Contém: {product.alergicos.map(formatAllergenLabel).join(', ')}.
                </p>
              </section>
            )}

            {product.conservacao && (
              <section aria-label="Conservação">
                <SubheadingTag className="mb-2 font-heading text-xl font-bold text-bonita-green-900">
                  Conservação
                </SubheadingTag>
                <p className="text-sm leading-relaxed text-bonita-ink">{product.conservacao}</p>
              </section>
            )}
          </div>

          {product.informacao_nutricional && (
            <ProductNutritionTable
              nutrition={product.informacao_nutricional}
              headingLevel={SubheadingTag}
            />
          )}
        </div>
      )}
    </div>
  );
}
