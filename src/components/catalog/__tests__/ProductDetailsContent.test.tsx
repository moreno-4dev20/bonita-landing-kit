import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductDetailsContent } from '@/components/catalog/ProductDetailsContent';
import type { Product } from '@/lib/product-schema';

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
    ingredientes: 'Amendoim, farinha de trigo, sal.',
    alergicos: ['amendoim', 'trigo/glúten'],
    informacao_nutricional: {
      fonte: 'rótulo 18x9',
      porcao: '25 g (1/4 de xícara)',
      porcoes_por_embalagem: 200,
      por_100g: { valor_energetico_kcal: 521, gorduras_saturadas_g: 4.1 },
      por_porcao: { valor_energetico_kcal: 130, gorduras_saturadas_g: 1 },
      selo_frontal: 'ALTO EM GORDURA SATURADA (aparece no rótulo)',
    },
    conservacao: null,
    observacoes_internas: 'NOTA INTERNA SECRETA',
    ordem: 1,
    ...overrides,
  };
}

describe('ProductDetailsContent', () => {
  it('renders ingredients, allergens, nutrition table, and frontal seal when present, and hides observacoes_internas', () => {
    render(<ProductDetailsContent product={makeProduct()} categoryName="Amendoim crocante" />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Amendoim crocante — Pimenta' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Ingredientes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Alergênicos' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Informação nutricional' })
    ).toBeInTheDocument();
    expect(screen.getByText('Amendoim crocante')).toBeInTheDocument();
    expect(screen.getByText('Embalagem: pote · 2,1 kg')).toBeInTheDocument();
    expect(screen.getByText('Amendoim, farinha de trigo, sal.')).toBeInTheDocument();
    expect(screen.getByText('Contém: Amendoim, Trigo (contém glúten).')).toBeInTheDocument();
    expect(screen.getByText('ALTO EM GORDURA SATURADA')).toBeInTheDocument();
    expect(screen.getByText('521 kcal')).toBeInTheDocument();
    expect(screen.getByText('4,1 g')).toBeInTheDocument();
    expect(screen.queryByText('NOTA INTERNA SECRETA')).not.toBeInTheDocument();
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
  });

  it('omits optional sections when data is null and shows Jumirim brand badge', () => {
    const jumirimProduct = makeProduct({
      id: 'linguica-calabresa-1-3kg',
      slug: 'linguica-calabresa-1-3kg',
      nome: 'Linguiça tipo calabresa a vinagrete',
      categoria: 'petiscos',
      marca: 'Jumirim',
      sabor: null,
      quantidade_texto: '1,3 kg',
      ingredientes: null,
      alergicos: null,
      informacao_nutricional: null,
      conservacao: null,
    });

    render(<ProductDetailsContent product={jumirimProduct} headingLevel="h2" />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Linguiça tipo calabresa a vinagrete' })
    ).toBeInTheDocument();
    expect(screen.getByText('Marca Jumirim · Revenda autorizada')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Ingredientes' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Alergênicos' })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Informação nutricional' })
    ).not.toBeInTheDocument();
  });

  it('adjusts quantity within 1-99 and passes it to onAddToCart', () => {
    const handleAdd = vi.fn();
    const product = makeProduct();
    render(<ProductDetailsContent product={product} onAddToCart={handleAdd} />);

    const increaseBtn = screen.getByRole('button', {
      name: 'Aumentar quantidade de Amendoim crocante — Pimenta',
    });
    const decreaseBtn = screen.getByRole('button', {
      name: 'Diminuir quantidade de Amendoim crocante — Pimenta',
    });
    const qtyInput = screen.getByLabelText('Quantidade de Amendoim crocante — Pimenta');

    expect(decreaseBtn).toBeDisabled();
    fireEvent.click(increaseBtn);
    fireEvent.click(increaseBtn);
    expect(qtyInput).toHaveValue(3);

    fireEvent.change(qtyInput, { target: { value: '' } });
    expect(qtyInput).toHaveValue(null);
    fireEvent.blur(qtyInput);
    expect(qtyInput).toHaveValue(1);

    fireEvent.change(qtyInput, { target: { value: '150' } });
    expect(qtyInput).toHaveValue(99);
    expect(increaseBtn).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar à lista' }));
    expect(handleAdd).toHaveBeenCalledWith(product, 99);
  });

  it('shows price only when showPrices and exibir_preco are both true', () => {
    const product = makeProduct({ exibir_preco: true, preco_centavos: 9000 });
    render(<ProductDetailsContent product={product} showPrices />);

    expect(screen.getByText(/90,00/)).toBeInTheDocument();
    expect(screen.getByText('Valores sujeitos a alteração sem aviso prévio')).toBeInTheDocument();
  });
});
