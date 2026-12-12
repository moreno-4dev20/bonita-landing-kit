import { landingContent } from '@/content/landing';
import { Reveal } from '@/components/ui/Reveal';

export function HowToOrder(): JSX.Element {
  const steps = landingContent.howToOrder.steps;

  return (
    <section id="como-pedir" className="bg-bonita-white px-4 py-20 md:py-32">
      <div className="container mx-auto">
        {/* Section header */}
        <div className="mb-16 text-center">
          <Reveal yOffset={30}>
            <h2 className="mb-4 text-3xl font-bold text-bonita-green-900 md:text-4xl">
              {landingContent.howToOrder.title}
            </h2>
          </Reveal>
          <Reveal yOffset={30} delay={100}>
            <p className="text-lg text-bonita-gray-700">{landingContent.howToOrder.subtitle}</p>
          </Reveal>
        </div>

        {/* Steps with staggered reveal */}
        <div className="relative">
          {/* Connector line (desktop only) */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-bonita-green-100 -translate-y-1/2 hidden lg:block">
            <div className="w-full h-full bg-bonita-green-700 origin-left animate-drawLine" />
          </div>

          <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal key={step.number} delay={i * 100} yOffset={30}>
                <div className="relative text-center">
                  {/* Step number circle */}
                  <div className="mb-6 flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bonita-green-700 font-bold text-bonita-white transition-transform duration-200 hover:scale-110">
                      {step.number}
                    </div>
                  </div>

                  {/* Step title */}
                  <h3 className="mb-3 text-xl font-bold text-bonita-green-700 transition-colors hover:text-bonita-green-900">
                    {step.title}
                  </h3>

                  {/* Step description */}
                  <p className="text-bonita-gray-700">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <Reveal yOffset={30} delay={400}>
            <p className="mb-6 text-lg font-medium text-bonita-ink">Pronto para começar?</p>
          </Reveal>
          <Reveal yOffset={30} delay={500}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="#categorias"
                className="inline-block rounded-lg bg-bonita-green-700 px-8 py-4 font-semibold text-bonita-white transition-all hover:bg-bonita-green-900 hover:shadow-lg active:scale-95 min-h-tap"
              >
                Ver produtos agora
              </a>
              <a
                href="https://wa.me/5571986125301"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-lg bg-bonita-red-600 px-8 py-4 font-semibold text-bonita-white transition-all hover:bg-bonita-red-700 hover:shadow-lg active:scale-95 min-h-tap"
              >
                Pedir no WhatsApp
                <span className="inline-block ml-1 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1">
                  →
                </span>
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      <style>{`
        @keyframes drawLine {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-drawLine {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
