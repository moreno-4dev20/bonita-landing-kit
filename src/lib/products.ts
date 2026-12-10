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
    categorias: z
      .array(
        z.object({
          id: z.string(),
          nome: z.string(),
          ordem: z.number(),
        })
      )
      .min(1, 'Pelo menos uma categoria é obrigatória'),
  }),
  produtos: z.array(ProductSchema),
});

export type Product = z.infer<typeof ProductSchema>;
export type ProductsData = z.infer<typeof ProductsDataSchema>;
export type ProductAllergen = z.infer<typeof ProductAllergenSchema>;

// In-memory cache for products data
let cachedData: ProductsData | null = null;

/**
 * Load and cache products from data/products.json
 * Validates against schema; throws if invalid
 */
export async function loadProducts(): Promise<ProductsData> {
  if (cachedData) {
    return cachedData;
  }

  try {
    const response = await fetch(new URL('../../../data/products.json', import.meta.url), {
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data = await response.json();
    const validated = ProductsDataSchema.parse(data);
    cachedData = validated;

    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(
        `Invalid products schema: ${error.errors.map((e) => `${e.path.join('.')} — ${e.message}`).join('; ')}`
      );
    }
    throw error;
  }
}

/**
 * Get all products with status = "ativo", sorted by categoria then ordem
 */
export async function getActiveProducts(): Promise<Product[]> {
  const data = await loadProducts();
  return data.produtos
    .filter((p) => p.status === 'ativo')
    .sort((a, b) => {
      if (a.categoria !== b.categoria) {
        return a.categoria.localeCompare(b.categoria);
      }
      return a.ordem - b.ordem;
    });
}

/**
 * Get a single product by slug; returns null if not found or not active
 */
export async function getBySlug(slug: string): Promise<Product | null> {
  const data = await loadProducts();
  return data.produtos.find((p) => p.slug === slug && p.status === 'ativo') || null;
}

/**
 * Get multiple products by IDs; returns only active products, in requested order
 * Unknown/inactive IDs are silently ignored
 */
export async function getByIds(ids: string[]): Promise<Product[]> {
  const data = await loadProducts();
  const idSet = new Set(ids);
  const products = data.produtos.filter((p) => idSet.has(p.id) && p.status === 'ativo');

  // Preserve order from input array
  return ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => p !== undefined);
}

/**
 * Get products by category, sorted by ordem
 */
export async function getByCategory(categoryId: string): Promise<Product[]> {
  const data = await loadProducts();
  return data.produtos
    .filter((p) => p.categoria === categoryId && p.status === 'ativo')
    .sort((a, b) => a.ordem - b.ordem);
}

/**
 * Get a category by ID
 */
export async function getCategory(
  categoryId: string
): Promise<ProductsData['_meta']['categorias'][number] | null> {
  const data = await loadProducts();
  return data._meta.categorias.find((c) => c.id === categoryId) || null;
}

/**
 * Get all categories
 */
export async function getCategories(): Promise<ProductsData['_meta']['categorias']> {
  const data = await loadProducts();
  return data._meta.categorias;
}

/**
 * Get metadata (contact, CNPJ, etc.)
 */
export async function getMetadata(): Promise<ProductsData['_meta']> {
  const data = await loadProducts();
  return data._meta;
}
