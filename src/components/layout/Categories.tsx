import { landingContent } from '@/content/landing';

export function Categories(): JSX.Element {
  return (
    <section id="categorias" className="bg-bonita-white px-4 py-20 md:py-32">
      <div className="container mx-auto">
        {/* Section header */}
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-bonita-green-900 md:text-4xl">
            {landingContent.categories.title}
          </h2>
          <p className="text-lg text-bonita-gray-700">{landingContent.categories.subtitle}</p>
        </div>

        {/* Categories grid (placeholder) */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* This will be populated with real categories from B05 */}
          <div className="flex aspect-square items-center justify-center rounded-lg bg-bonita-green-100 text-center">
            <p className="text-sm font-semibold text-bonita-gray-700">
              Categorias carregadas em B05
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-sm text-bonita-gray-700">
            Acesse o catálogo completo para ver todos os produtos
          </p>
        </div>
      </div>
    </section>
  );
}
