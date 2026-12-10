import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CatalogWithSearchParams } from '@/components/catalog/CatalogWithSearchParams';
import { getActiveProducts, getCategories } from '@/lib/products';

export const metadata: Metadata = {
  title: 'Catálogo — Bonita Alimentos',
  description:
    'Navegue nosso catálogo completo de amendoim crocante, conservas a vinagrete, petiscos e ovos frescos.',
};

function CatalogFallback(): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="aspect-[4/5] animate-pulse rounded-card bg-bonita-green-100" />
      ))}
    </div>
  );
}

export default async function CatalogPage(): Promise<JSX.Element> {
  const [products, categories] = await Promise.all([getActiveProducts(), getCategories()]);

  return (
    <>
      <Header />
      <main id="conteudo-principal" className="min-h-screen bg-bonita-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="mb-10">
            <h1 className="mb-3 text-4xl font-bold text-bonita-green-900">Catálogo</h1>
            <p className="text-lg text-bonita-gray-700">
              Escolha os produtos que você deseja e monte sua lista de orçamento.
            </p>
          </div>

          <Suspense fallback={<CatalogFallback />}>
            <CatalogWithSearchParams products={products} categories={categories} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
