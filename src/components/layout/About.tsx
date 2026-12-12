import { landingContent } from '@/content/landing';
import { Reveal } from '@/components/ui/Reveal';

export function About(): JSX.Element {
  return (
    <section id="sobre" className="bg-bonita-cream-100 px-4 py-20 md:py-32">
      <div className="container mx-auto max-w-2xl">
        {/* Section header */}
        <div className="mb-12 text-center">
          <Reveal yOffset={30}>
            <h2 className="mb-4 text-3xl font-bold text-bonita-green-900 md:text-4xl">
              {landingContent.about.title}
            </h2>
          </Reveal>
        </div>

        {/* Content paragraphs with staggered reveal */}
        <div className="space-y-6">
          {landingContent.about.paragraphs.map((paragraph, index) => (
            <Reveal key={index} delay={index * 100} yOffset={20}>
              <p className="text-lg leading-relaxed text-bonita-ink">{paragraph}</p>
            </Reveal>
          ))}
        </div>

        {/* TODO: Inconsistência de texto: "Qualidade garantida desde 1990" vs "mais de uma década" em landingContent.about.paragraphs[0] */}
      </div>
    </section>
  );
}
