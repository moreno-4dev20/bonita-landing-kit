import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from '@/components/layout/Header';
import { CatalogSection } from '@/components/catalog/CatalogSection';
import { ProductDetailsContent } from '@/components/catalog/ProductDetailsContent';
import { QuoteDrawer } from '@/components/quote/QuoteDrawer';
import { QuoteProvider } from '@/features/quote/QuoteProvider';
import { toQuoteCatalogProducts } from '@/features/quote/list';
import type { QuoteStorageAdapter } from '@/features/quote/storage';
import { createQuoteStore } from '@/features/quote/store';
import type { Product, ProductCategory } from '@/lib/product-schema';

const CATEGORIES: ProductCategory[] = [
  { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
  { id: 'conservas', nome: 'Conservas a vinagrete', ordem: 2 },
];

const PRODUCTS: Product[] = [
  {
    id: 'amendoim-pimenta',
    slug: 'amendoim-pimenta',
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
    destaque: true,
    status: 'ativo',
    ingredientes: null,
    alergicos: null,
    informacao_nutricional: null,
    conservacao: null,
    observacoes_internas: null,
    ordem: 1,
  },
  {
    id: 'batata-vinagrete',
    slug: 'batata-vinagrete',
    nome: 'Batata a vinagrete',
    categoria: 'conservas',
    marca: 'Bonita',
    sabor: null,
    descricao_curta: null,
    unidade_venda: 'balde',
    quantidade_texto: '3,8 kg líquido · 3,1 kg drenado',
    peso_liquido_g: 3800,
    peso_drenado_g: 3100,
    unidades: null,
    preco_centavos: 8000,
    exibir_preco: false,
    imagem: 'fotos/batata-vinagrete.jpg',
    destaque: true,
    status: 'ativo',
    ingredientes: null,
    alergicos: null,
    informacao_nutricional: null,
    conservacao: null,
    observacoes_internas: null,
    ordem: 9,
  },
];

function createMemoryStorage(): QuoteStorageAdapter {
  let saved: Array<{ id: string; qtd: number }> = [];
  return {
    read: () => saved,
    write: (items) => {
      saved = [...items];
    },
    subscribe: () => () => {},
  };
}

describe('Quote UI integration flow', () => {
  it('updates header counter, switches card button to stepper + Ver lista, and opens drawer', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({ storage });

    render(
      <QuoteProvider
        products={toQuoteCatalogProducts(PRODUCTS)}
        categories={CATEGORIES}
        store={store}
        storage={storage}
      >
        <Header />
        <CatalogSection products={PRODUCTS} categories={CATEGORIES} />
        <QuoteDrawer />
      </QuoteProvider>
    );

    const headerListButton = screen.getByRole('button', { name: /Abrir minha lista \(0 itens\)/i });
    expect(headerListButton).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Adicionar Amendoim crocante — Pimenta à lista' })
    );

    expect(
      screen.getByRole('button', { name: /Abrir minha lista \(1 item\)/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Amendoim crocante — Pimenta adicionado. 1 item na lista.'
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Aumentar quantidade de Amendoim crocante — Pimenta' })
    );
    expect(
      screen.getByRole('button', { name: /Abrir minha lista \(2 itens\)/i })
    ).toBeInTheDocument();

    const viewListButton = screen.getByRole('button', { name: 'Ver lista' });
    fireEvent.click(viewListButton);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('1 produto · 2 unidades');
  });

  it('adds selected quantity from ProductDetailsContent and toggles mobile menu in Header', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({ storage });

    render(
      <QuoteProvider
        products={toQuoteCatalogProducts(PRODUCTS)}
        categories={CATEGORIES}
        store={store}
        storage={storage}
      >
        <Header />
        <ProductDetailsContent product={PRODUCTS[1]} categoryName="Conservas a vinagrete" />
        <QuoteDrawer />
      </QuoteProvider>
    );

    const menuButton = screen.getByRole('button', { name: 'Abrir menu' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menuButton);
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('navigation', { name: 'Menu móvel' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: 'Menu móvel' })).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Aumentar quantidade de Batata a vinagrete' })
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Aumentar quantidade de Batata a vinagrete' })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar à lista' }));

    expect(screen.getByText('Na sua lista: 3 unidades')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Abrir minha lista \(3 itens\)/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ver lista' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('1 produto · 3 unidades');
  });
});
