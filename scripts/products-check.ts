import fs from 'fs';
import path from 'path';
import { ProductsDataSchema } from '../src/lib/products';

const PRODUCTS_FILE = path.join(process.cwd(), 'data', 'products.json');
const ASSETS_DIR = path.join(process.cwd(), 'assets', 'fotos');

function validateProducts(): void {
  try {
    // Ler arquivo de produtos
    const rawData = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    const data = JSON.parse(rawData);

    // Validar contra schema Zod
    const result = ProductsDataSchema.safeParse(data);

    if (!result.success) {
      console.error('❌ Erro na validação do schema de produtos:');
      result.error.errors.forEach((error) => {
        console.error(`   ${error.path.join('.')} — ${error.message}`);
      });
      process.exit(1);
    }

    // Validar IDs únicos
    const ids = new Set<string>();
    const duplicateIds: string[] = [];

    result.data.produtos.forEach((produto) => {
      if (ids.has(produto.id)) {
        duplicateIds.push(produto.id);
      }
      ids.add(produto.id);
    });

    if (duplicateIds.length > 0) {
      console.error('❌ IDs duplicados encontrados:');
      duplicateIds.forEach((id) => console.error(`   - ${id}`));
      process.exit(1);
    }

    // Validar slugs únicos
    const slugs = new Set<string>();
    const duplicateSlugs: string[] = [];

    result.data.produtos.forEach((produto) => {
      if (slugs.has(produto.slug)) {
        duplicateSlugs.push(produto.slug);
      }
      slugs.add(produto.slug);
    });

    if (duplicateSlugs.length > 0) {
      console.error('❌ Slugs duplicados encontrados:');
      duplicateSlugs.forEach((slug) => console.error(`   - ${slug}`));
      process.exit(1);
    }

    // Validar categorias referenciadas existem
    const validCategoryIds = new Set(result.data._meta.categorias.map((c) => c.id));
    const invalidCategories: string[] = [];

    result.data.produtos.forEach((produto) => {
      if (!validCategoryIds.has(produto.categoria)) {
        invalidCategories.push(
          `${produto.id}: categoria "${produto.categoria}" não existe em _meta.categorias`
        );
      }
    });

    if (invalidCategories.length > 0) {
      console.error('❌ Produtos com categorias inválidas:');
      invalidCategories.forEach((p) => console.error(`   - ${p}`));
      process.exit(1);
    }

    // Validar imagens de produtos ativos
    const activeProducts = result.data.produtos.filter((p) => p.status === 'ativo');
    const missingImages: string[] = [];

    activeProducts.forEach((produto) => {
      if (produto.imagem) {
        const imagePath = path.join(ASSETS_DIR, path.basename(produto.imagem));
        if (!fs.existsSync(imagePath)) {
          missingImages.push(`${produto.id}: ${produto.imagem}`);
        }
      }
    });

    if (missingImages.length > 0) {
      console.warn('⚠️  Imagens faltantes em produtos ativos:');
      missingImages.forEach((img) => console.warn(`   - ${img}`));
    }

    // Validar campos obrigatórios em produtos ativos
    const invalidProducts: string[] = [];

    activeProducts.forEach((produto) => {
      if (!produto.nome || !produto.categoria || !produto.unidade_venda) {
        invalidProducts.push(`${produto.id}: faltam nome, categoria ou unidade_venda`);
      }
    });

    if (invalidProducts.length > 0) {
      console.error('❌ Produtos ativos com campos obrigatórios faltando:');
      invalidProducts.forEach((p) => console.error(`   - ${p}`));
      process.exit(1);
    }

    // Relatório de sucesso
    console.log('✅ Validação de produtos passou!');
    console.log(`   • Total de produtos: ${result.data.produtos.length}`);
    console.log(`   • Produtos ativos: ${activeProducts.length}`);
    console.log(
      `   • Produtos a confirmar: ${result.data.produtos.filter((p) => p.status === 'confirmar').length}`
    );
    console.log('');
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error('❌ Erro ao parsear JSON:', error.message);
    } else if (error instanceof Error) {
      console.error('❌ Erro:', error.message);
    } else {
      console.error('❌ Erro desconhecido');
    }
    process.exit(1);
  }
}

validateProducts();
