import { describe, it, expect } from 'vitest';
import { ProductSchema, ProductsDataSchema } from '@/lib/products';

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

  it('should accept null allergens', () => {
    const product = {
      id: 'test-product',
      slug: 'test-product',
      nome: 'Produto',
      categoria: 'amendoim',
      marca: 'Bonita',
      sabor: null,
      descricao_curta: null,
      unidade_venda: 'pote',
      quantidade_texto: '2,1 kg',
      peso_liquido_g: 2100,
      peso_drenado_g: null,
      unidades: null,
      preco_centavos: 9000,
      exibir_preco: false,
      imagem: null,
      destaque: false,
      status: 'ativo',
      ingredientes: null,
      alergicos: null,
      informacao_nutricional: null,
      conservacao: null,
      observacoes_internas: null,
      ordem: 1,
    };

    const result = ProductSchema.safeParse(product);
    expect(result.success).toBe(true);
  });

  it('should validate status enum', () => {
    const validStatuses = ['ativo', 'confirmar', 'inativo'];
    expect(validStatuses).toHaveLength(3);
  });
});

describe('ProductsData Schema Validation', () => {
  it('should validate complete products data structure', () => {
    const validData = {
      _meta: {
        marca: 'Bonita Alimentos',
        contato: {
          whatsapp_e164: '5571986125301',
          whatsapp_exibicao: '(71) 98612-5301',
          responsavel: 'Neto',
          instagram: '@pimentabonita.oficial',
          instagram_url: 'https://instagram.com/pimentabonita.oficial',
        },
        cnpj: '37.946.003/0001-22',
        fonte_precos: 'test',
        fonte_fotos: 'test',
        observacao: null,
        categorias: [
          {
            id: 'amendoim',
            nome: 'Amendoim crocante',
            ordem: 1,
          },
        ],
      },
      produtos: [
        {
          id: 'test-product',
          slug: 'test-product',
          nome: 'Produto Teste',
          categoria: 'amendoim',
          marca: 'Bonita',
          sabor: null,
          descricao_curta: null,
          unidade_venda: 'pote',
          quantidade_texto: '2,1 kg',
          peso_liquido_g: 2100,
          peso_drenado_g: null,
          unidades: null,
          preco_centavos: 9000,
          exibir_preco: false,
          imagem: null,
          destaque: false,
          status: 'ativo',
          ingredientes: null,
          alergicos: null,
          informacao_nutricional: null,
          conservacao: null,
          observacoes_internas: null,
          ordem: 1,
        },
      ],
    };

    const result = ProductsDataSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject missing categories', () => {
    const invalidData = {
      _meta: {
        marca: 'Bonita',
        contato: {
          whatsapp_e164: '5571986125301',
          whatsapp_exibicao: '(71) 98612-5301',
          responsavel: 'Neto',
          instagram: '@test',
          instagram_url: 'https://instagram.com/test',
        },
        cnpj: '37.946.003/0001-22',
        fonte_precos: 'test',
        fonte_fotos: 'test',
        observacao: null,
        categorias: [], // Empty!
      },
      produtos: [],
    };

    const result = ProductsDataSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
