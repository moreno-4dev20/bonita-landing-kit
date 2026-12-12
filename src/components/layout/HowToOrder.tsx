'use client';

import { landingContent } from '@/content/landing';
import { Reveal } from '@/components/ui/Reveal';
import { Search, Plus, CheckCircle, MessageCircle } from 'lucide-react';

export function HowToOrder(): JSX.Element {
  const steps = landingContent.howToOrder.steps;

  const stepIcons = [
    { icon: Search, label: 'Descobrir produtos' },
    { icon: Plus, label: 'Adicionar à lista' },
    { icon: CheckCircle, label: 'Revisar pedido' },
    { icon: MessageCircle, label: 'Enviar no WhatsApp' },
  ];

  return (
    <section
      id="como-pedir"
      className="relative px-4 py-20 md:py-32"
      style={{ backgroundColor: '#f6efe4' }}
    >
      {/* Background geometric pattern (subtle triangles) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg
          className="absolute top-0 right-0 w-96 h-96 opacity-10"
          viewBox="0 0 400 400"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <polygon points="200,50 350,350 50,350" fill="#f47b20" />
          <polygon points="100,100 250,400 -50,400" fill="#c8102e" opacity="0.6" />
          <polygon points="300,0 400,200 200,200" fill="#f47b20" opacity="0.4" />
        </svg>
      </div>

      <div className="container mx-auto relative z-10">
        {/* Section header */}
        <div className="mb-20 text-center">
          <Reveal yOffset={30}>
            <h2 className="mb-4 text-4xl md:text-5xl font-bold text-bonita-ink">
              {landingContent.howToOrder.title}
            </h2>
          </Reveal>
          <Reveal yOffset={30} delay={100}>
            <p className="text-lg md:text-xl text-[#4a4a4a]">
              {landingContent.howToOrder.subtitle}
            </p>
          </Reveal>
        </div>

        {/* Desktop/Tablet: Grid layout with connector line */}
        <div className="hidden sm:block relative mb-20">
          {/* Connector line - positioned behind circles */}
          <div
            className="absolute top-8 left-0 right-0 h-1 hidden lg:block"
            style={{ backgroundColor: 'rgba(244, 123, 32, 0.3)' }}
          >
            {/* Dashed line effect via border-image */}
            <div
              className="w-full h-full"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #f47b20, #f47b20 20px, transparent 20px, transparent 40px)',
                opacity: 0.4,
              }}
            />
          </div>

          <ol className="grid gap-8 grid-cols-2 lg:grid-cols-4 list-decimal list-inside">
            {steps.map((step, i) => {
              const IconComponent = stepIcons[i]?.icon || Search;
              const isLastStep = i === steps.length - 1;
              const circleColor = isLastStep ? '#25d366' : '#c8102e';

              return (
                <Reveal key={step.number} delay={i * 100} yOffset={30}>
                  <li className="relative text-center list-none">
                    {/* Circle with icon and number badge */}
                    <div className="mb-8 flex justify-center">
                      <div className="relative inline-flex">
                        {/* Number badge - translucent background */}
                        <div
                          className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold opacity-10 z-0"
                          style={{ backgroundColor: circleColor, color: '#fff' }}
                        >
                          {step.number}
                        </div>

                        {/* Main circle with icon */}
                        <div
                          className="relative w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-transform duration-200 hover:scale-110 z-10"
                          style={{ backgroundColor: circleColor }}
                        >
                          <IconComponent size={28} strokeWidth={1.5} aria-hidden="true" />
                        </div>

                        {/* Cream ring to "cut" connector line */}
                        <div
                          className="absolute inset-0 rounded-full"
                          style={{
                            border: '6px solid #f6efe4',
                            pointerEvents: 'none',
                          }}
                        />
                      </div>
                    </div>

                    {/* Step title */}
                    <h3 className="mb-3 text-lg font-bold text-bonita-ink">{step.title}</h3>

                    {/* Step description */}
                    <p className="text-[15px] md:text-base text-[#4a4a4a] leading-relaxed">
                      {step.description}
                    </p>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>

        {/* Mobile: Vertical timeline */}
        <div className="sm:hidden relative mb-20 pl-10">
          {/* Vertical connector line on the left */}
          <div
            className="absolute left-5 top-0 bottom-0 w-0.5"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #f47b20, #f47b20 20px, transparent 20px, transparent 40px)',
              opacity: 0.4,
            }}
          />

          <ol className="space-y-8 list-decimal list-inside">
            {steps.map((step, i) => {
              const IconComponent = stepIcons[i]?.icon || Search;
              const isLastStep = i === steps.length - 1;
              const circleColor = isLastStep ? '#25d366' : '#c8102e';

              return (
                <Reveal key={step.number} delay={i * 100} yOffset={30}>
                  <li className="relative list-none">
                    <div className="flex gap-4">
                      {/* Circle with icon */}
                      <div className="relative flex-shrink-0">
                        <div
                          className="relative w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg"
                          style={{ backgroundColor: circleColor }}
                        >
                          <IconComponent size={24} strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div
                          className="absolute inset-0 rounded-full"
                          style={{
                            border: '4px solid #f6efe4',
                            pointerEvents: 'none',
                          }}
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pt-1">
                        <h3 className="text-base font-bold text-bonita-ink mb-1">{step.title}</h3>
                        <p className="text-sm text-[#4a4a4a] leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>

        {/* Bottom CTA */}
        <div className="text-center border-t pt-16" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
          <Reveal yOffset={30} delay={400}>
            <p className="mb-8 text-xl font-semibold text-bonita-ink">Pronto para começar?</p>
          </Reveal>
          <Reveal yOffset={30} delay={500}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center sm:gap-4">
              {/* Primary: WhatsApp */}
              <a
                href="https://wa.me/5571986125301"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3 font-semibold text-white transition-all duration-200 min-h-12 hover:shadow-lg active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#c8102e]"
                style={{ backgroundColor: '#c8102e' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#a30825')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#c8102e')}
              >
                <MessageCircle size={20} aria-hidden="true" />
                Pedir no WhatsApp
              </a>

              {/* Secondary: View products */}
              <a
                href="#categorias"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3 font-semibold transition-all duration-200 min-h-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0f8b7d]"
                style={{
                  color: '#0f8b7d',
                  borderWidth: '2px',
                  borderColor: '#0f8b7d',
                  backgroundColor: 'transparent',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(15, 139, 125, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Ver produtos
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
