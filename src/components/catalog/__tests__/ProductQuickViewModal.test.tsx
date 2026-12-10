import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductQuickViewModal } from '@/components/catalog/ProductQuickViewModal';
import type { Product } from '@/lib/product-schema';

const SAMPLE_PRODUCT: Product = {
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
  ingredientes: 'Batata, cebola, vinagre, água e sal.',
  alergicos: null,
  informacao_nutricional: null,
  conservacao: null,
  observacoes_internas: null,
  ordem: 9,
};

describe('ProductQuickViewModal', () => {
  it('renders nothing when product is null', () => {
    const { container } = render(<ProductQuickViewModal product={null} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders accessible dialog with product details and link to full page', () => {
    render(
      <ProductQuickViewModal
        product={SAMPLE_PRODUCT}
        categoryName="Conservas a vinagrete"
        onClose={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Fechar detalhes do produto' })).toHaveFocus();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Batata a vinagrete' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver página completa do produto/i })).toHaveAttribute(
      'href',
      '/produtos/batata-vinagrete'
    );
  });

  it('closes on Escape key and close button click', () => {
    const handleClose = vi.fn();
    render(<ProductQuickViewModal product={SAMPLE_PRODUCT} onClose={handleClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Fechar detalhes do produto' }));
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
