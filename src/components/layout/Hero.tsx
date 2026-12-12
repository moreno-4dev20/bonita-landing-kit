'use client';

import Image from 'next/image';
import { landingContent } from '@/content/landing';
import { Reveal } from '@/components/ui/Reveal';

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
            {/* Logo - 1st to enter */}
            <Reveal
              delay={0}
              yOffset={20}
              className="mb-8 flex flex-col items-center md:items-start gap-4"
            >
              <div className="flex items-center gap-4">
                <Image
                  src="/images/simbolo-branco.svg"
                  alt="Bonita Alimentos"
                  width={100}
                  height={100}
                  priority
                  className="drop-shadow-lg"
                />
                <div>
                  <h2 className="text-4xl font-bold text-bonita-white font-heading">Bonita</h2>
                  <p className="text-bonita-cream-100 text-lg">Alimentos</p>
                </div>
              </div>
            </Reveal>

            {/* Headline - 2nd */}
            <Reveal delay={100} yOffset={20}>
              <h1 className="mb-6 text-4xl font-bold text-bonita-white md:text-5xl lg:text-6xl drop-shadow-lg">
                {landingContent.hero.headline}
              </h1>
            </Reveal>

            {/* Badges - 3rd */}
            <Reveal delay={200} yOffset={20}>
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
            </Reveal>

            {/* Subheadline - 4th */}
            <Reveal delay={300} yOffset={20}>
              <p className="mb-10 text-lg text-bonita-cream-100 md:text-xl leading-relaxed drop-shadow">
                {landingContent.hero.subheadline}
              </p>
            </Reveal>

            {/* CTA Buttons - 5th */}
            <Reveal delay={400} yOffset={20}>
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
            </Reveal>
          </div>

          {/* Right: Product image - enters last with scale + float */}
          <div className="hidden md:flex items-center justify-center">
            <Reveal delay={500} yOffset={20} className="relative w-full max-w-[520px]">
              <div
                style={{
                  animation: 'floatImage 7s ease-in-out infinite',
                }}
              >
                <Image
                  src="/images/bonita-hero-produtos.png"
                  alt="Conservas Bonita: batata, cebola e jiló a vinagrete"
                  width={520}
                  height={347}
                  priority
                  style={{
                    filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.25))',
                    width: '100%',
                    height: 'auto',
                    objectFit: 'contain',
                  }}
                  className="rounded-none"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes floatImage {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-fade-in-up {
            animation: none;
            opacity: 1;
            transform: none;
          }
          [style*="animation: floatImage"] {
            animation: none;
          }
        }
        @media (max-width: 767px) {
          .animate-fade-in-up {
            max-width: 80%;
            margin: 0 auto;
          }
        }
      `}</style>
    </section>
  );
}
