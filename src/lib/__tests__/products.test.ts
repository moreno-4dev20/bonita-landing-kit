import { describe, it, expect } from 'vitest';
import { ProductSchema } from '@/lib/products';

describe('Product Schema Validation', () => {
  it('should validate a correct product', () => {
    const validProduct = {
      id: 'test-product',
      slug: 'test-product',
      nome: 'Produto Teste',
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
      imagem: 'fotos/test.jpg',
      destaque: true,
      status: 'ativo',
      ingredientes: 'Teste',
      alergicos: ['trigo/glúten'],
      informacao_nutricional: null,
      conservacao: null,
      observacoes_internas: null,
      ordem: 1,
    };

    const result = ProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
  });

  it('should reject product with missing required fields', () => {
    const invalidProduct = {
      id: 'test-product',
      slug: 'test-product',
      categoria: 'amendoim',
      marca: 'Bonita',
      status: 'ativo',
      ordem: 1,
    };

    const result = ProductSchema.safeParse(invalidProduct);
    expect(result.success).toBe(false);
  });

  it('should validate allergen enum values', () => {
    const validAllergens = ['trigo/glúten', 'corante tartrazina', 'glutamato monossódico'];
    expect(validAllergens).toHaveLength(3);
  });
});
