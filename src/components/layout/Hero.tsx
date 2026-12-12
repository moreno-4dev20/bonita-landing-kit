import Image from 'next/image';
import { landingContent } from '@/content/landing';

export function Hero(): JSX.Element {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-bonita-green-900 via-bonita-green-800 to-bonita-green-700 py-16 md:py-32">
      {/* Background SVG pattern - jars and food */}
      <div className="absolute inset-0 opacity-10">
        <svg className="h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1200 800">
          <defs>
            <pattern id="jars" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
              {/* Jar outline */}
              <rect x="40" y="20" width="120" height="160" rx="8" fill="none" stroke="white" strokeWidth="2" />
              <rect x="60" y="10" width="80" height="15" rx="4" fill="none" stroke="white" strokeWidth="2" />
              {/* Contents */}
              <circle cx="100" cy="80" r="8" fill="white" opacity="0.6" />
              <circle cx="85" cy="100" r="6" fill="white" opacity="0.5" />
              <circle cx="110" cy="95" r="7" fill="white" opacity="0.5" />
            </pattern>
          </defs>
          <rect width="1200" height="800" fill="url(#jars)" />
        </svg>
      </div>

      {/* Animated floating elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating jars */}
        {[...Array(8)].map((_, i) => (
          <div
            key={`jar-${i}`}
            className="absolute text-6xl"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + (i % 3) * 20}%`,
              animation: `float-jar ${4 + i * 0.3}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
              opacity: 0.15,
            }}
          >
            🫙
          </div>
        ))}
        {/* Floating vegetables */}
        {[...Array(6)].map((_, i) => (
          <div
            key={`veg-${i}`}
            className="absolute text-5xl"
            style={{
              left: `${15 + i * 15}%`,
              top: `${60 + (i % 2) * 15}%`,
              animation: `float-veg ${3.5 + i * 0.2}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
              opacity: 0.1,
            }}
          >
            {i % 3 === 0 ? '🥒' : i % 3 === 1 ? '🥬' : '🌶️'}
          </div>
        ))}
      </div>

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
                  <h2 className="text-4xl font-bold text-bonita-white font-heading">
                    Bonita
                  </h2>
                  <p className="text-bonita-cream-100 text-lg">Alimentos</p>
                </div>
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-6 text-4xl font-bold text-bonita-white md:text-5xl lg:text-6xl drop-shadow-lg">
              {landingContent.hero.headline}
            </h1>

            {/* Quality badge */}
            <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bonita-red-600 to-bonita-red-700 px-6 py-3 text-sm font-bold text-bonita-white shadow-lg">
              <span className="text-lg">✨</span>
              Qualidade garantida desde 1990
            </div>

            {/* Subheadline */}
            <p className="mb-10 text-lg text-bonita-cream-100 md:text-xl leading-relaxed drop-shadow">
              {landingContent.hero.subheadline}
            </p>

            {/* Features list */}
            <div className="mb-10 space-y-3">
              {[
                { emoji: '🫙', text: 'Alimentos em conserva naturais' },
                { emoji: '🥒', text: 'Vinagrete com vegetais frescos' },
                { emoji: '🥚', text: 'Ovos caipira de qualidade' },
                { emoji: '🥜', text: 'Amendoim crocante premium' },
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-bonita-cream-100 drop-shadow">
                  <span className="text-2xl">{feature.emoji}</span>
                  <span className="text-lg font-medium">{feature.text}</span>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <a
              href="#categorias"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-bonita-red-600 to-bonita-red-700 px-10 py-4 font-bold text-bonita-white shadow-2xl transition-all hover:shadow-3xl hover:scale-110 active:scale-95 text-lg drop-shadow-lg"
            >
              {landingContent.hero.cta}
              <span className="text-2xl">→</span>
            </a>
          </div>

          {/* Right: Visual showcase */}
          <div className="hidden md:block relative">
            {/* Large jar card - main focus */}
            <div className="relative mb-8 rounded-3xl bg-gradient-to-br from-bonita-red-500 to-bonita-red-600 p-8 shadow-2xl overflow-hidden group">
              <div className="absolute -top-32 -right-32 h-80 w-80 bg-bonita-cream-100 rounded-full opacity-10 group-hover:scale-110 transition-transform duration-300" />
              <div className="relative z-10">
                <div className="text-center mb-6">
                  <div className="text-9xl mb-4 drop-shadow-xl">🫙</div>
                  <h3 className="text-3xl font-bold text-bonita-white font-heading">
                    Alimentos em Conserva
                  </h3>
                  <p className="text-bonita-cream-100 mt-2 text-lg">
                    Receitas tradicionais com ingredientes naturais
                  </p>
                </div>
                <div className="bg-bonita-white bg-opacity-20 rounded-xl p-4 backdrop-blur-sm border border-bonita-cream-200">
                  <p className="text-bonita-cream-100 text-center">
                    Vinagrete, ovos, amendoim, conservas e muito mais!
                  </p>
                </div>
              </div>
            </div>

            {/* Product cards grid - 2x2 */}
            <div className="grid grid-cols-2 gap-6">
              {/* Vinagrete */}
              <div className="group rounded-2xl bg-gradient-to-br from-bonita-green-400 to-bonita-green-500 p-6 shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
                <div className="text-6xl mb-3 group-hover:scale-125 transition-transform origin-center">🥒</div>
                <h4 className="font-bold text-bonita-white text-lg">Vinagrete</h4>
                <p className="text-bonita-cream-100 text-sm">Vegetais frescos</p>
              </div>

              {/* Ovos */}
              <div className="group rounded-2xl bg-gradient-to-br from-bonita-cream-300 to-bonita-cream-400 p-6 shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
                <div className="text-6xl mb-3 group-hover:scale-125 transition-transform origin-center">🥚</div>
                <h4 className="font-bold text-bonita-green-900 text-lg">Ovos Caipira</h4>
                <p className="text-bonita-green-700 text-sm">Naturais e frescos</p>
              </div>

              {/* Amendoim */}
              <div className="group rounded-2xl bg-gradient-to-br from-bonita-red-400 to-bonita-red-500 p-6 shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
                <div className="text-6xl mb-3 group-hover:scale-125 transition-transform origin-center">🥜</div>
                <h4 className="font-bold text-bonita-white text-lg">Amendoim</h4>
                <p className="text-bonita-cream-100 text-sm">Crocante premium</p>
              </div>

              {/* Linguiça & Petiscos */}
              <div className="group rounded-2xl bg-gradient-to-br from-bonita-red-600 to-bonita-red-700 p-6 shadow-lg hover:shadow-2xl transition-all hover:scale-105 cursor-pointer">
                <div className="text-6xl mb-3 group-hover:scale-125 transition-transform origin-center">🌶️</div>
                <h4 className="font-bold text-bonita-white text-lg">Petiscos</h4>
                <p className="text-bonita-cream-100 text-sm">Variados e saborosos</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float-jar {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(5deg); }
        }
        @keyframes float-veg {
          0%, 100% { transform: translateX(0px) rotate(0deg); }
          50% { transform: translateX(20px) rotate(-5deg); }
        }
      `}</style>
    </section>
  );
}
