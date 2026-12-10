import { describe, it, expect } from 'vitest';
import {
  clampQuantity,
  filterProducts,
  formatAllergenLabel,
  formatNutritionRows,
  formatPriceCents,
  getProductDisplayName,
  getProductImagePublicPath,
  getRelatedProducts,
  getVisibleBrandLabel,
  normalizeProductImagePath,
  normalizeSearchText,
  resolveValidCategoryId,
} from '@/lib/catalog';
import {
  getActiveProducts,
  getByCategory,
  getByIds,
  getBySlug,
  getCategories,
} from '@/lib/products';
import type { Product, ProductCategory } from '@/lib/product-schema';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    slug: 'prod-1',
    nome: 'Amendoim crocante — Pimenta',
    categoria: 'amendoim',
    marca: 'Bonita',
    sabor: 'Pimenta',
    descricao_curta: null,
    unidade_venda: 'pote',
    quantidade_texto: '2,1 kg',
    peso_liquido_g: 2100,
    peso_drenado_g: null,
    unidades: null,
    preco_centavos: 9000,
    exibir_preco: false,
    imagem: 'fotos/amendoim-pimenta.jpg',
    destaque: false,
    status: 'ativo',
    ingredientes: null,
    alergicos: null,
    informacao_nutricional: null,
    conservacao: null,
    observacoes_internas: null,
    ordem: 1,
    ...overrides,
  };
}

describe('catalog helpers', () => {
  it('normalizes accents, case, and whitespace for search', () => {
    expect(normalizeSearchText('  Linguiça Calabresa  ')).toBe('linguica calabresa');
    expect(normalizeSearchText('Jiló')).toBe('jilo');
  });

  it('returns visible brand label only for confirmed third-party brands', () => {
    expect(getVisibleBrandLabel('Bonita')).toBeNull();
    expect(getVisibleBrandLabel('confirmar')).toBeNull();
    expect(getVisibleBrandLabel('Jumirim')).toBe('Marca Jumirim');
  });

  it('avoids duplicating flavor when nome already includes sabor', () => {
    expect(getProductDisplayName({ nome: 'Amendoim crocante — Pimenta', sabor: 'Pimenta' })).toBe(
      'Amendoim crocante — Pimenta'
    );
    expect(getProductDisplayName({ nome: 'Amendoim crocante', sabor: 'Bacon' })).toBe(
      'Amendoim crocante — Bacon'
    );
    expect(getProductDisplayName({ nome: 'Batata a vinagrete', sabor: null })).toBe(
      'Batata a vinagrete'
    );
  });

  it('resolves only valid category IDs', () => {
    const categories: ProductCategory[] = [
      { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
      { id: 'conservas', nome: 'Conservas a vinagrete', ordem: 2 },
    ];

    expect(resolveValidCategoryId('amendoim', categories)).toBe('amendoim');
    expect(resolveValidCategoryId('inexistente', categories)).toBeUndefined();
    expect(resolveValidCategoryId(undefined, categories)).toBeUndefined();
  });

  it('filters only active products, by category and accent-insensitive query, sorted by ordem', () => {
    const products: Product[] = [
      makeProduct({
        id: 'p3',
        nome: 'Jiló a vinagrete',
        categoria: 'conservas',
        sabor: null,
        ordem: 11,
      }),
      makeProduct({
        id: 'p1',
        nome: 'Amendoim crocante — Pimenta',
        categoria: 'amendoim',
        ordem: 1,
      }),
      makeProduct({
        id: 'p2',
        nome: 'Linguiça tipo calabresa a vinagrete',
        categoria: 'petiscos',
        marca: 'Jumirim',
        sabor: null,
        ordem: 14,
      }),
      makeProduct({
        id: 'p4',
        nome: 'Biribiri em conserva',
        categoria: 'conservas',
        sabor: null,
        status: 'confirmar',
        ordem: 20,
      }),
    ];

    expect(filterProducts(products, {}).map((p) => p.id)).toEqual(['p1', 'p3', 'p2']);
    expect(filterProducts(products, { categoryId: 'conservas' }).map((p) => p.id)).toEqual(['p3']);
    expect(filterProducts(products, { query: 'jilo' }).map((p) => p.id)).toEqual(['p3']);
    expect(filterProducts(products, { query: 'jumirim' }).map((p) => p.id)).toEqual(['p2']);
    expect(filterProducts(products, { query: 'biribiri' })).toEqual([]);
  });

  it('does not match unconfirmed brand text in search', () => {
    const products = [
      makeProduct({
        id: 'p-280',
        nome: 'Salsicha a vinagrete (porção)',
        marca: 'confirmar',
        sabor: null,
      }),
    ];

    expect(filterProducts(products, { query: 'confirmar' })).toEqual([]);
  });

  it('formats cents in BRL', () => {
    expect(formatPriceCents(9000)).toContain('90,00');
  });

  it('normalizes product image paths and provides fallback for null images', () => {
    expect(normalizeProductImagePath('fotos/amendoim-pimenta.jpg')).toBe(
      '/images/amendoim-pimenta.jpg'
    );
    expect(getProductImagePublicPath('fotos/batata-vinagrete.jpg')).toBe(
      '/images/batata-vinagrete.jpg'
    );
    expect(getProductImagePublicPath(null)).toBe('/symbol.svg');
  });

  it('returns related active products in the same category excluding current product', () => {
    const products: Product[] = [
      makeProduct({ id: 'a1', categoria: 'amendoim', ordem: 1 }),
      makeProduct({ id: 'a2', categoria: 'amendoim', ordem: 2 }),
      makeProduct({ id: 'a3', categoria: 'amendoim', ordem: 3 }),
      makeProduct({ id: 'a4', categoria: 'amendoim', ordem: 4 }),
      makeProduct({ id: 'a5', categoria: 'amendoim', ordem: 5 }),
      makeProduct({ id: 'a6', categoria: 'amendoim', status: 'confirmar', ordem: 6 }),
      makeProduct({ id: 'c1', categoria: 'conservas', ordem: 9 }),
    ];

    const related = getRelatedProducts(products, products[0], 3);
    expect(related.map((p) => p.id)).toEqual(['a2', 'a3', 'a4']);
  });

  it('clamps item quantity between 1 and 99', () => {
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-5)).toBe(1);
    expect(clampQuantity(Number.NaN)).toBe(1);
    expect(clampQuantity(4.8)).toBe(4);
    expect(clampQuantity(150)).toBe(99);
  });

  it('formats allergen labels and nutrition rows in pt-BR', () => {
    expect(formatAllergenLabel('amendoim')).toBe('Amendoim');
    expect(formatAllergenLabel('trigo/glúten')).toBe('Trigo (contém glúten)');
    expect(formatAllergenLabel('ovo')).toBe('Ovos');

    const rows = formatNutritionRows({
      fonte: 'rótulo 18x9',
      porcao: '25 g',
      porcoes_por_embalagem: 200,
      por_100g: { valor_energetico_kcal: 521, acucares_totais_g: 9.7 },
      por_porcao: { valor_energetico_kcal: 130, acucares_totais_g: 2.4 },
      selo_frontal: 'ALTO EM GORDURA SATURADA',
    });

    expect(rows).toEqual([
      {
        key: 'valor_energetico_kcal',
        label: 'Valor energético',
        per100g: '521 kcal',
        perPortion: '130 kcal',
      },
      {
        key: 'acucares_totais_g',
        label: 'Açúcares totais',
        per100g: '9,7 g',
        perPortion: '2,4 g',
      },
    ]);
  });
});

describe('server product repository', () => {
  it('returns only active products sorted strictly by ordem', async () => {
    const active = await getActiveProducts();
    expect(active).toHaveLength(19);
    expect(active.every((p) => p.status === 'ativo')).toBe(true);

    const orders = active.map((p) => p.ordem);
    const sortedOrders = [...orders].sort((a, b) => a - b);
    expect(orders).toEqual(sortedOrders);
  });

  it('returns categories sorted by ordem', async () => {
    const categories = await getCategories();
    expect(categories.map((c) => c.id)).toEqual(['amendoim', 'conservas', 'petiscos', 'ovos']);
  });

  it('filters active products by category and slug', async () => {
    const petiscos = await getByCategory('petiscos');
    expect(petiscos.length).toBeGreaterThan(0);
    expect(petiscos.every((p) => p.categoria === 'petiscos' && p.status === 'ativo')).toBe(true);

    const activeSlug = await getBySlug('amendoim-pimenta');
    expect(activeSlug?.id).toBe('amendoim-pimenta');

    const unconfirmedSlug = await getBySlug('biribiri-conserva');
    expect(unconfirmedSlug).toBeNull();
  });

  it('returns active products by IDs preserving order and ignoring unknown/inactive IDs', async () => {
    const result = await getByIds([
      'ovos-caipira-duzia',
      'biribiri-conserva',
      'nao-existe',
      'amendoim-pimenta',
    ]);
    expect(result.map((p) => p.id)).toEqual(['ovos-caipira-duzia', 'amendoim-pimenta']);
  });
});
