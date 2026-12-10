import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CatalogSection } from '@/components/catalog/CatalogSection';
import type { Product, ProductCategory } from '@/lib/product-schema';

const CATEGORIES: ProductCategory[] = [
  { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
  { id: 'conservas', nome: 'Conservas a vinagrete', ordem: 2 },
  { id: 'petiscos', nome: 'Petiscos a vinagrete', ordem: 3 },
];

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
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
    ...overrides,
  };
}

const SAMPLE_PRODUCTS: Product[] = [
  makeProduct({
    id: 'linguica-calabresa-1-3kg',
    slug: 'linguica-calabresa-1-3kg',
    nome: 'Linguiça tipo calabresa a vinagrete',
    categoria: 'petiscos',
    marca: 'Jumirim',
    sabor: null,
    quantidade_texto: '1,3 kg',
    imagem: 'fotos/linguica-calabresa-vinagrete.jpg',
    ordem: 14,
  }),
  makeProduct({
    id: 'amendoim-pimenta',
    slug: 'amendoim-pimenta',
    nome: 'Amendoim crocante — Pimenta',
    categoria: 'amendoim',
    marca: 'Bonita',
    sabor: 'Pimenta',
    ordem: 1,
  }),
  makeProduct({
    id: 'salsicha-280g',
    slug: 'salsicha-280g',
    nome: 'Salsicha a vinagrete (porção)',
    categoria: 'petiscos',
    marca: 'confirmar',
    sabor: null,
    quantidade_texto: '280 g',
    imagem: null,
    ordem: 17,
  }),
  makeProduct({
    id: 'biribiri-conserva',
    slug: 'biribiri-conserva',
    nome: 'Biribiri em conserva',
    categoria: 'conservas',
    marca: 'Bonita',
    sabor: null,
    status: 'confirmar',
    imagem: null,
    ordem: 20,
  }),
];

describe('CatalogSection', () => {
  it('renders only active products sorted by ordem and shows Jumirim brand badge', () => {
    render(<CatalogSection products={SAMPLE_PRODUCTS} categories={CATEGORIES} />);

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'Amendoim crocante — Pimenta',
      'Linguiça tipo calabresa a vinagrete',
      'Salsicha a vinagrete (porção)',
    ]);

    expect(screen.queryByText('Biribiri em conserva')).not.toBeInTheDocument();
    expect(screen.getByText('Marca Jumirim')).toBeInTheDocument();
    expect(screen.queryByText('Marca confirmar')).not.toBeInTheDocument();
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
    expect(screen.getByText('3 produtos encontrados')).toBeInTheDocument();
  });

  it('filters products by category and updates aria-pressed', () => {
    render(<CatalogSection products={SAMPLE_PRODUCTS} categories={CATEGORIES} />);

    const petiscosButton = screen.getByRole('button', { name: 'Petiscos a vinagrete' });
    fireEvent.click(petiscosButton);

    expect(petiscosButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('2 produtos encontrados')).toBeInTheDocument();
    expect(screen.queryByText('Amendoim crocante — Pimenta')).not.toBeInTheDocument();
  });

  it('filters products by accent-insensitive search query and clears search', () => {
    render(<CatalogSection products={SAMPLE_PRODUCTS} categories={CATEGORIES} />);

    const searchInput = screen.getByLabelText('Buscar produto');
    fireEvent.change(searchInput, { target: { value: 'linguica' } });

    expect(screen.getByText('1 produto encontrado')).toBeInTheDocument();
    expect(screen.getByText('Linguiça tipo calabresa a vinagrete')).toBeInTheDocument();

    const clearSearchButton = screen.getByRole('button', { name: 'Limpar busca' });
    fireEvent.click(clearSearchButton);

    expect(screen.getByText('3 produtos encontrados')).toBeInTheDocument();
  });

  it('shows empty search state and resets filters on Limpar filtros click', () => {
    render(
      <CatalogSection
        products={SAMPLE_PRODUCTS}
        categories={CATEGORIES}
        initialCategory="conservas"
      />
    );

    expect(screen.getByText('Nenhum produto encontrado.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(screen.getByText('3 produtos encontrados')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows empty catalog state when there are no products', () => {
    render(<CatalogSection products={[]} categories={CATEGORIES} />);

    expect(screen.getByText('Nenhum produto disponível no momento.')).toBeInTheDocument();
  });

  it('calls onAddToCart with the selected product', () => {
    const handleAdd = vi.fn();
    render(
      <CatalogSection products={SAMPLE_PRODUCTS} categories={CATEGORIES} onAddToCart={handleAdd} />
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Adicionar Amendoim crocante — Pimenta à lista' })
    );

    expect(handleAdd).toHaveBeenCalledTimes(1);
    expect(handleAdd).toHaveBeenCalledWith(expect.objectContaining({ id: 'amendoim-pimenta' }), 1);
  });

  it('links product titles to /produtos/[slug] and opens quick view modal', () => {
    render(<CatalogSection products={SAMPLE_PRODUCTS} categories={CATEGORIES} />);

    expect(screen.getByRole('link', { name: 'Amendoim crocante — Pimenta' })).toHaveAttribute(
      'href',
      '/produtos/amendoim-pimenta'
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Visualização rápida de Amendoim crocante — Pimenta' })
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
