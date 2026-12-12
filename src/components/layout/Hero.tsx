import Image from 'next/image';
import { landingContent } from '@/content/landing';

export function Hero(): JSX.Element {
  return (
    <section
      className="relative overflow-hidden py-16 md:py-32"
      style={{
        backgroundImage: 'url(/images/bonita-hero-bg.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#F47B20',
      }}
    >
      <div className="container relative z-10 mx-auto px-4">
        <div className="grid gap-12 md:grid-cols-2 md:items-center md:gap-16 lg:gap-20">
          {/* Left: Content */}
          <div className="text-center md:text-left">
            {/* Logo and brand */}
            <div className="mb-8 flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-4">
                {/* SVG Logo */}
                <div className="flex-shrink-0 bg-bonita-white rounded-xl p-3 shadow-lg">
                  <Image
                    src="/symbol.svg"
                    alt="Bonita Alimentos"
                    width={80}
                    height={80}
                    priority
                    className="drop-shadow-lg"
                  />
                </div>
                <div>
                  <h2 className="text-4xl font-bold text-bonita-white font-heading">Bonita</h2>
                  <p className="text-bonita-cream-100 text-lg">Alimentos</p>
                </div>
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-6 text-4xl font-bold text-bonita-white md:text-5xl lg:text-6xl drop-shadow-lg">
              {landingContent.hero.headline}
            </h1>

            {/* Badges (max 3) */}
            <div className="mb-8 flex flex-wrap gap-3 justify-center md:justify-start">
              {['Qualidade garantida', 'Ingredientes naturais', 'Desde 1990'].map((badge, i) => (
                <span
                  key={i}
                  className="inline-flex items-center rounded-full bg-bonita-red-600 px-4 py-2 text-sm font-bold text-bonita-white shadow-lg"
                >
                  {badge}
                </span>
              ))}
            </div>

            {/* Subheadline */}
            <p className="mb-10 text-lg text-bonita-cream-100 md:text-xl leading-relaxed drop-shadow">
              {landingContent.hero.subheadline}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <a
                href="#categorias"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-bonita-red-600 px-10 py-4 font-bold text-bonita-white shadow-2xl transition-all hover:shadow-3xl hover:scale-105 active:scale-95 text-lg drop-shadow-lg min-h-tap"
              >
                {landingContent.hero.cta}
                <span>→</span>
              </a>
              <a
                href="https://wa.me/5571986125301"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-bonita-green-700 px-10 py-4 font-bold text-bonita-white shadow-xl transition-all hover:shadow-2xl hover:scale-105 active:scale-95 text-lg drop-shadow-lg min-h-tap"
              >
                Pedir no WhatsApp
                <span>→</span>
              </a>
            </div>
          </div>

          {/* Right: Product image placeholder */}
          <div className="hidden md:flex items-center justify-center">
            <div className="w-full max-w-sm h-96 bg-bonita-cream-100 rounded-3xl shadow-2xl flex items-center justify-center border-4 border-bonita-white border-opacity-30">
              <p className="text-bonita-gray-700 font-semibold text-center px-4">
                [Espaço para imagem de produto — PNG sem fundo]
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
