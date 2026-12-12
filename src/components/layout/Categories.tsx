import Link from 'next/link';
import { Egg, Flame, Package, Utensils } from 'lucide-react';
import { getCategories } from '@/lib/products';
import { landingContent } from '@/content/landing';
import { Reveal } from '@/components/ui/Reveal';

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
        {/* Section header */}
        <div className="mb-16 text-center">
          <Reveal yOffset={30}>
            <h2 className="mb-4 text-3xl font-bold text-bonita-green-900 md:text-4xl">
              {landingContent.categories.title}
            </h2>
          </Reveal>
          <Reveal yOffset={30} delay={100}>
            <p className="text-lg text-bonita-gray-700">{landingContent.categories.subtitle}</p>
          </Reveal>
        </div>

        {/* Categories grid with staggered reveal */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, i) => (
            <Reveal key={category.id} delay={i * 80} yOffset={30}>
              <Link
                href={`/catalogo?categoria=${category.id}`}
                className="group flex flex-col items-center gap-4 rounded-card bg-gradient-to-br from-bonita-green-100 to-bonita-cream-100 p-8 text-center transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bonita-green-700 text-bonita-white transition-transform duration-200 group-hover:scale-110">
                  <CategoryIcon categoryId={category.id} />
                </div>

                <h3 className="text-xl font-bold text-bonita-green-900 group-hover:text-bonita-green-700 transition-colors">
                  {category.nome}
                </h3>

                <p className="text-sm font-semibold text-bonita-green-700 transition-transform duration-200 group-hover:translate-x-1">
                  Ver produtos →
                </p>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center">
          <Reveal yOffset={30} delay={300}>
            <Link
              href="/catalogo"
              className="inline-flex min-h-tap items-center justify-center rounded-pill bg-bonita-green-700 px-8 py-3 font-semibold text-bonita-white transition-all hover:bg-bonita-green-900 hover:shadow-lg hover:text-bonita-white active:scale-95"
            >
              Ver catálogo completo
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
