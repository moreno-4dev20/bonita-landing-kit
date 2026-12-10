'use client';

import { useState, type ReactNode } from 'react';
import { AlertTriangle, Minus, Plus } from 'lucide-react';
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

interface ProductDetailsContentProps {
  product: Product;
  categoryName?: string;
  headingLevel?: 'h1' | 'h2';
  headingId?: string;
  onAddToCart?: (product: Product, quantity: number) => void;
  showPrices?: boolean;
  footerSlot?: ReactNode;
}

function formatFrontSealText(seal: string): string {
  return seal.replace(/\s*\(aparece no rótulo\)\s*/i, '').trim();
}

export function ProductDetailsContent({
  product,
  categoryName,
  headingLevel = 'h1',
  headingId,
  onAddToCart,
  showPrices = process.env.NEXT_PUBLIC_SHOW_PRICES === 'true',
  footerSlot,
}: ProductDetailsContentProps): JSX.Element {
  const [quantity, setQuantity] = useState<number>(MIN_ITEM_QUANTITY);

  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);
  const shouldShowPrice = showPrices && product.exibir_preco && product.preco_centavos !== null;
  const nutritionRows = product.informacao_nutricional
    ? formatNutritionRows(product.informacao_nutricional)
    : [];
  const frontSeal = product.informacao_nutricional?.selo_frontal
    ? formatFrontSealText(product.informacao_nutricional.selo_frontal)
    : null;

  const HeadingTag = headingLevel;

  const handleQuantityChange = (nextValue: number): void => {
    setQuantity(clampQuantity(nextValue));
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
                  onClick={() => handleQuantityChange(quantity - 1)}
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
                  value={quantity}
                  onChange={(event) => handleQuantityChange(Number(event.target.value))}
                  aria-label={`Quantidade de ${displayName}`}
                  className="min-h-tap w-14 bg-transparent text-center text-base font-bold text-bonita-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                />

                <button
                  type="button"
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= MAX_ITEM_QUANTITY}
                  aria-label={`Aumentar quantidade de ${displayName}`}
                  className="flex min-h-tap min-w-tap items-center justify-center rounded-r-pill text-bonita-green-700 transition-colors hover:bg-bonita-green-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart?.(product, quantity)}
                className="min-h-tap flex-1 rounded-pill bg-bonita-green-700 px-6 py-3 text-base font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2 active:scale-95"
              >
                Adicionar à lista
              </button>
            </div>

            {footerSlot}
          </div>
        </div>
      </div>

      {(product.ingredientes ||
        (product.alergicos && product.alergicos.length > 0) ||
        product.conservacao ||
        nutritionRows.length > 0) && (
        <div className="grid gap-6 border-t border-bonita-green-100 pt-8 md:grid-cols-2">
          <div className="space-y-6">
            {product.ingredientes && (
              <section aria-label="Ingredientes">
                <h3 className="mb-2 font-heading text-xl font-bold text-bonita-green-900">
                  Ingredientes
                </h3>
                <p className="text-sm leading-relaxed text-bonita-ink">{product.ingredientes}</p>
              </section>
            )}

            {product.alergicos && product.alergicos.length > 0 && (
              <section
                aria-label="Alergênicos"
                className="rounded-card border border-bonita-red-700 bg-bonita-cream-100 p-4"
              >
                <h3 className="mb-1 font-heading text-lg font-bold text-bonita-red-700">
                  Alergênicos
                </h3>
                <p className="text-sm font-semibold text-bonita-ink">
                  Contém: {product.alergicos.map(formatAllergenLabel).join(', ')}.
                </p>
              </section>
            )}

            {product.conservacao && (
              <section aria-label="Conservação">
                <h3 className="mb-2 font-heading text-xl font-bold text-bonita-green-900">
                  Conservação
                </h3>
                <p className="text-sm leading-relaxed text-bonita-ink">{product.conservacao}</p>
              </section>
            )}
          </div>

          {nutritionRows.length > 0 && product.informacao_nutricional && (
            <section
              aria-label="Informação nutricional"
              className="rounded-card border border-bonita-green-100 bg-bonita-white p-5"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-xl font-bold text-bonita-green-900">
                    Informação nutricional
                  </h3>
                  {product.informacao_nutricional.porcao && (
                    <p className="text-sm text-bonita-gray-700">
                      Porção: {product.informacao_nutricional.porcao}
                    </p>
                  )}
                </div>

                {frontSeal && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border-2 border-bonita-ink bg-bonita-white px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-bonita-ink">
                    <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>{frontSeal}</span>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-bonita-green-100 text-bonita-green-900">
                      <th scope="col" className="py-2 pr-3 font-bold">
                        Nutriente
                      </th>
                      <th scope="col" className="py-2 px-3 text-right font-bold">
                        100 g
                      </th>
                      <th scope="col" className="py-2 pl-3 text-right font-bold">
                        Porção
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {nutritionRows.map((row) => (
                      <tr key={row.key} className="border-b border-bonita-green-100 last:border-0">
                        <th scope="row" className="py-2 pr-3 font-medium text-bonita-ink">
                          {row.label}
                        </th>
                        <td className="py-2 px-3 text-right text-bonita-gray-700">{row.per100g}</td>
                        <td className="py-2 pl-3 text-right text-bonita-gray-700">
                          {row.perPortion}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
