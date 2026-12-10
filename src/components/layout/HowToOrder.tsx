import { landingContent } from '@/content/landing';

export function HowToOrder(): JSX.Element {
  return (
    <section id="como-pedir" className="bg-bonita-white px-4 py-20 md:py-32">
      <div className="container mx-auto">
        {/* Section header */}
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-bonita-green-900 md:text-4xl">
            {landingContent.howToOrder.title}
          </h2>
          <p className="text-lg text-bonita-gray-700">{landingContent.howToOrder.subtitle}</p>
        </div>

        {/* Steps grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {landingContent.howToOrder.steps.map((step) => (
            <div key={step.number} className="text-center">
              {/* Step number circle */}
              <div className="mb-6 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bonita-green-700 font-bold text-bonita-white">
                  {step.number}
                </div>
              </div>

              {/* Step title */}
              <h3 className="mb-3 text-xl font-bold text-bonita-green-700">{step.title}</h3>

              {/* Step description */}
              <p className="text-bonita-gray-700">{step.description}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <p className="mb-6 text-lg font-medium text-bonita-ink">Pronto para começar?</p>
          <a
            href="#categorias"
            className="inline-block rounded-lg bg-bonita-green-700 px-8 py-4 font-semibold text-bonita-white transition-all hover:bg-bonita-green-900 hover:shadow-lg active:scale-95"
          >
            Ver produtos agora
          </a>
        </div>
      </div>
    </section>
  );
}
