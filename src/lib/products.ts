import { z } from 'zod';
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  ProductsDataSchema,
  type Product,
  type ProductCategory,
  type ProductsData,
} from './product-schema';

export {
  ProductAllergenSchema,
  ProductCategorySchema,
  ProductSchema,
  ProductsDataSchema,
  ProductStatusSchema,
  type Product,
  type ProductAllergen,
  type ProductCategory,
  type ProductsData,
} from './product-schema';

let cachedData: ProductsData | null = null;

/**
 * Load and cache products from data/products.json.
 * Server-only: reads from the local filesystem.
 */
export async function loadProducts(): Promise<ProductsData> {
  if (cachedData) {
    return cachedData;
  }

  try {
    const dataPath = join(process.cwd(), 'data', 'products.json');
    const rawData = readFileSync(dataPath, 'utf-8');
    const data: unknown = JSON.parse(rawData);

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
 * Get all products with status = "ativo", sorted by ordem.
 */
export async function getActiveProducts(): Promise<Product[]> {
  const data = await loadProducts();
  return data.produtos.filter((p) => p.status === 'ativo').sort((a, b) => a.ordem - b.ordem);
}

/**
 * Get a single active product by slug; returns null if not found or not active.
 */
export async function getBySlug(slug: string): Promise<Product | null> {
  const data = await loadProducts();
  return data.produtos.find((p) => p.slug === slug && p.status === 'ativo') ?? null;
}

/**
 * Get multiple active products by IDs in requested order.
 * Unknown or inactive IDs are silently ignored.
 */
export async function getByIds(ids: string[]): Promise<Product[]> {
  const data = await loadProducts();
  const activeById = new Map(
    data.produtos.filter((p) => p.status === 'ativo').map((p) => [p.id, p])
  );

  return ids.map((id) => activeById.get(id)).filter((p): p is Product => p !== undefined);
}

/**
 * Get active products by category, sorted by ordem.
 */
export async function getByCategory(categoryId: string): Promise<Product[]> {
  const data = await loadProducts();
  return data.produtos
    .filter((p) => p.categoria === categoryId && p.status === 'ativo')
    .sort((a, b) => a.ordem - b.ordem);
}

/**
 * Get a category by ID.
 */
export async function getCategory(categoryId: string): Promise<ProductCategory | null> {
  const data = await loadProducts();
  return data._meta.categorias.find((c) => c.id === categoryId) ?? null;
}

/**
 * Get all categories sorted by ordem.
 */
export async function getCategories(): Promise<ProductCategory[]> {
  const data = await loadProducts();
  return [...data._meta.categorias].sort((a, b) => a.ordem - b.ordem);
}

/**
 * Get metadata (contact, CNPJ, etc.).
 */
export async function getMetadata(): Promise<ProductsData['_meta']> {
  const data = await loadProducts();
  return data._meta;
}
