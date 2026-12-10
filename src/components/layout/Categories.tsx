import Link from 'next/link';
import { Egg, Flame, Package, Utensils } from 'lucide-react';
import { getCategories } from '@/lib/products';
import { landingContent } from '@/content/landing';

function CategoryIcon({ categoryId }: { categoryId: string }): JSX.Element {
  switch (categoryId) {
    case 'amendoim':
      return <Flame aria-hidden="true" className="h-7 w-7" />;
    case 'conservas':
      return <Utensils aria-hidden="true" className="h-7 w-7" />;
    case 'ovos':
      return <Egg aria-hidden="true" className="h-7 w-7" />;
    default:
      return <Package aria-hidden="true" className="h-7 w-7" />;
  }
}

export async function Categories(): Promise<JSX.Element> {
  const categories = await getCategories();

  return (
    <section id="categorias" className="bg-bonita-white px-4 py-20 md:py-32">
      <div className="container mx-auto">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-bonita-green-900 md:text-4xl">
            {landingContent.categories.title}
          </h2>
          <p className="text-lg text-bonita-gray-700">{landingContent.categories.subtitle}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/catalogo?categoria=${category.id}`}
              className="group flex flex-col items-center gap-4 rounded-card bg-gradient-to-br from-bonita-green-100 to-bonita-cream-100 p-8 text-center transition-all hover:shadow-lg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bonita-green-700 text-bonita-white">
                <CategoryIcon categoryId={category.id} />
              </div>

              <h3 className="text-xl font-bold text-bonita-green-900 group-hover:text-bonita-green-700">
                {category.nome}
              </h3>

              <p className="text-sm font-semibold text-bonita-green-700">Ver produtos →</p>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/catalogo"
            className="inline-flex min-h-tap items-center justify-center rounded-pill bg-bonita-green-700 px-8 py-3 font-semibold text-bonita-white transition-all hover:bg-bonita-green-900 hover:shadow-lg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2 active:scale-95"
          >
            Ver catálogo completo
          </Link>
        </div>
      </div>
    </section>
  );
}
