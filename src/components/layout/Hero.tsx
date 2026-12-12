import { landingContent } from '@/content/landing';
import { Symbol } from '@/components/ui/Symbol';

export function Hero(): JSX.Element {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-bonita-green-50 via-bonita-white to-bonita-cream-50 py-12 md:py-20">
      {/* Decorative elements - top right */}
      <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-bonita-green-100 opacity-20 blur-3xl" />

      {/* Decorative elements - bottom left */}
      <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-bonita-red-100 opacity-15 blur-3xl" />

      {/* Animated food illustrations background */}
      <div className="absolute inset-0 opacity-5">
        <div className="grid h-full w-full grid-cols-4 md:grid-cols-6">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-center text-4xl"
              style={{
                animation: `float ${3 + (i % 3) * 0.5}s ease-in-out infinite`,
                animationDelay: `${i * 0.1}s`,
              }}
            >
              {i % 3 === 0 ? '🫙' : i % 3 === 1 ? '🥒' : '🌶️'}
            </div>
          ))}
        </div>
      </div>

      <div className="container relative mx-auto px-4">
        <div className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
          {/* Left: Logo and content */}
          <div className="text-center md:text-left">
            {/* Logo */}
            <div className="mb-8 flex justify-center md:justify-start">
              <div className="rounded-2xl bg-gradient-to-br from-bonita-green-700 to-bonita-green-900 p-6 shadow-xl">
                <Symbol size="lg" variant="branco" />
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-4 text-4xl font-bold text-bonita-green-900 md:text-5xl lg:text-6xl">
              {landingContent.hero.headline}
            </h1>

            {/* Badge */}
            <div className="mb-6 inline-block rounded-full bg-bonita-green-100 px-4 py-2 text-sm font-semibold text-bonita-green-900">
              ✨ Qualidade garantida desde 1990
            </div>

            {/* Subheadline */}
            <p className="mb-8 text-lg text-bonita-ink md:text-xl">
              {landingContent.hero.subheadline}
            </p>

            {/* CTA Button */}
            <a
              href="#categorias"
              className="inline-block rounded-lg bg-gradient-to-r from-bonita-green-700 to-bonita-green-900 px-8 py-4 font-semibold text-bonita-white shadow-lg transition-all hover:shadow-2xl hover:scale-105 active:scale-95"
            >
              {landingContent.hero.cta} →
            </a>
          </div>

          {/* Right: Product showcase grid */}
          <div className="hidden md:grid md:grid-cols-2 gap-6">
            {/* Large featured product card */}
            <div className="relative rounded-2xl bg-gradient-to-br from-bonita-cream-100 to-bonita-cream-50 p-8 shadow-lg col-span-2 overflow-hidden group">
              <div className="absolute top-0 right-0 h-32 w-32 bg-bonita-green-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform" />
              <div className="relative z-10 flex items-center gap-6">
                <div className="text-7xl">🫙</div>
                <div>
                  <h3 className="text-2xl font-bold text-bonita-green-900">
                    Alimentos em Conserva
                  </h3>
                  <p className="text-bonita-ink mt-1">
                    Feitos com ingredientes naturais
                  </p>
                </div>
              </div>
            </div>

            {/* Small product cards */}
            <div className="rounded-xl bg-gradient-to-br from-bonita-red-50 to-bonita-cream-50 p-6 shadow-md hover:shadow-lg transition-shadow text-center">
              <div className="text-5xl mb-2">🥒</div>
              <p className="font-semibold text-bonita-green-900">Vinagrete</p>
              <p className="text-sm text-bonita-ink">Tradicional</p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-bonita-green-50 to-bonita-cream-50 p-6 shadow-md hover:shadow-lg transition-shadow text-center">
              <div className="text-5xl mb-2">🌶️</div>
              <p className="font-semibold text-bonita-green-900">Pimenta</p>
              <p className="text-sm text-bonita-ink">Crocante</p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-bonita-cream-100 to-bonita-cream-50 p-6 shadow-md hover:shadow-lg transition-shadow text-center">
              <div className="text-5xl mb-2">🥚</div>
              <p className="font-semibold text-bonita-green-900">Ovos</p>
              <p className="text-sm text-bonita-ink">Caipira</p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-bonita-red-50 to-bonita-green-50 p-6 shadow-md hover:shadow-lg transition-shadow text-center">
              <div className="text-5xl mb-2">🌾</div>
              <p className="font-semibold text-bonita-green-900">Amendoim</p>
              <p className="text-sm text-bonita-ink">Crocante</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
      `}</style>
    </section>
  );
}
