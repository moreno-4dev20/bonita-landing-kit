import { z } from 'zod';

export const ProductAllergenSchema = z.enum([
  'trigo/glúten',
  'corante tartrazina',
  'glutamato monossódico',
  'amendoim',
  'leite',
  'ovo',
  'soja',
  'castanha',
]);

export const ProductStatusSchema = z.enum(['ativo', 'confirmar', 'inativo']);

export const ProductCategorySchema = z.object({
  id: z.string(),
  nome: z.string(),
  ordem: z.number(),
});

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  nome: z.string().min(1),
  categoria: z.string().min(1),
  marca: z.string().min(1),
  sabor: z.string().nullable(),
  descricao_curta: z.string().nullable(),
  unidade_venda: z.string().nullable(),
  quantidade_texto: z.string().nullable(),
  peso_liquido_g: z.number().nullable(),
  peso_drenado_g: z.number().nullable(),
  unidades: z.number().nullable(),
  preco_centavos: z.number().nullable(),
  exibir_preco: z.boolean().default(false),
  imagem: z.string().nullable(),
  destaque: z.boolean().default(false),
  status: ProductStatusSchema,
  ingredientes: z.string().nullable(),
  alergicos: z.array(ProductAllergenSchema).nullable(),
  informacao_nutricional: z
    .object({
      fonte: z.string().nullable(),
      porcao: z.string().nullable(),
      porcoes_por_embalagem: z.number().nullable(),
      por_100g: z.record(z.number()).nullable(),
      por_porcao: z.record(z.number()).nullable(),
      selo_frontal: z.string().nullable(),
    })
    .nullable(),
  conservacao: z.string().nullable(),
  observacoes_internas: z.string().nullable(),
  ordem: z.number(),
});

export const ProductsDataSchema = z.object({
  _meta: z.object({
    marca: z.string(),
    contato: z.object({
      whatsapp_e164: z.string(),
      whatsapp_exibicao: z.string(),
      responsavel: z.string(),
      instagram: z.string(),
      instagram_url: z.string().url(),
    }),
    cnpj: z.string(),
    fonte_precos: z.string(),
    fonte_fotos: z.string(),
    observacao: z.string().nullable(),
    categorias: z.array(ProductCategorySchema).min(1, 'Pelo menos uma categoria é obrigatória'),
  }),
  produtos: z.array(ProductSchema),
});

export type Product = z.infer<typeof ProductSchema>;
export type ProductsData = z.infer<typeof ProductsDataSchema>;
export type ProductAllergen = z.infer<typeof ProductAllergenSchema>;
export type ProductCategory = z.infer<typeof ProductCategorySchema>;
