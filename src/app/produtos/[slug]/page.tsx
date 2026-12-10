import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ProductCard } from '@/components/catalog/ProductCard';
import { ProductDetailsContent } from '@/components/catalog/ProductDetailsContent';
import {
  getProductDisplayName,
  getProductImagePublicPath,
  getRelatedProducts,
  getVisibleBrandLabel,
} from '@/lib/catalog';
import { getActiveProducts, getBySlug, getCategory } from '@/lib/products';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const products = await getActiveProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getBySlug(slug);

  if (!product) {
    return {
      title: 'Produto não encontrado — Bonita Alimentos',
    };
  }

  const displayName = getProductDisplayName(product);
  const brandLabel = getVisibleBrandLabel(product.marca);
  const imageUrl = getProductImagePublicPath(product.imagem);
  const measurePart = product.quantidade_texto ? ` (${product.quantidade_texto})` : '';
  const brandPart = brandLabel ? ` — ${brandLabel}` : '';
  const description = `${displayName}${measurePart}${brandPart}. Peça seu orçamento pelo WhatsApp com a Bonita Alimentos.`;

  return {
    title: `${displayName} — Bonita Alimentos`,
    description,
    alternates: {
      canonical: `/produtos/${product.slug}`,
    },
    openGraph: {
      title: `${displayName} — Bonita Alimentos`,
      description,
      type: 'website',
      images: [
        {
          url: imageUrl,
          alt: displayName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayName} — Bonita Alimentos`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps): Promise<JSX.Element> {
  const { slug } = await params;
  const product = await getBySlug(slug);

  if (!product) {
    notFound();
  }

  const [allProducts, category] = await Promise.all([
    getActiveProducts(),
    getCategory(product.categoria),
  ]);

  const displayName = getProductDisplayName(product);
  const relatedProducts = getRelatedProducts(allProducts, product, 4);

  return (
    <>
      <Header />
      <main id="conteudo-principal" className="min-h-screen bg-bonita-white">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <nav aria-label="Navegação estrutural" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-bonita-gray-700">
              <li>
                <Link href="/" className="hover:text-bonita-green-700">
                  Início
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/catalogo" className="hover:text-bonita-green-700">
                  Catálogo
                </Link>
              </li>
              {category && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      href={`/catalogo?categoria=${category.id}`}
                      className="hover:text-bonita-green-700"
                    >
                      {category.nome}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-bonita-ink">
                {displayName}
              </li>
            </ol>
          </nav>

          <ProductDetailsContent
            product={product}
            categoryName={category?.nome}
            headingLevel="h1"
          />

          {relatedProducts.length > 0 && (
            <section
              aria-labelledby="related-products-heading"
              className="mt-16 border-t border-bonita-green-100 pt-12"
            >
              <h2
                id="related-products-heading"
                className="mb-6 font-heading text-2xl font-bold text-bonita-green-900 md:text-3xl"
              >
                Produtos relacionados
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                {relatedProducts.map((related) => (
                  <ProductCard key={related.id} product={related} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
