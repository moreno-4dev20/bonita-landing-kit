import { landingContent } from '@/content/landing';

export function Hero(): JSX.Element {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-bonita-green-100 via-bonita-white to-bonita-cream-100 py-20 md:py-32">
      {/* Background pattern (decorative) */}
      <div className="absolute inset-0 opacity-10">
        <svg className="h-full w-full" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern
              id="geo-pattern"
              x="0"
              y="0"
              width="100"
              height="100"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
              <line x1="50" y1="20" x2="50" y2="80" stroke="currentColor" strokeWidth="1" />
              <line x1="20" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="1200" height="600" fill="url(#geo-pattern)" />
        </svg>
      </div>

      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          {/* Headline */}
          <h1 className="mb-6 text-4xl font-bold text-bonita-green-900 md:text-5xl lg:text-6xl">
            {landingContent.hero.headline}
          </h1>

          {/* Subheadline */}
          <p className="mb-8 text-lg text-bonita-ink md:text-xl">
            {landingContent.hero.subheadline}
          </p>

          {/* CTA Button */}
          <a
            href="#categorias"
            className="inline-block rounded-lg bg-bonita-green-700 px-8 py-4 font-semibold text-bonita-white transition-all hover:bg-bonita-green-900 hover:shadow-lg active:scale-95"
          >
            {landingContent.hero.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
