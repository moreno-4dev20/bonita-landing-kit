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
      className="relative px-4 py-20 md:py-32 overflow-hidden"
      style={{ backgroundColor: '#f6efe4' }}
    >
      {/* Background geometric pattern (subtle triangles) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <svg
          className="absolute top-0 right-0 w-80 h-80 opacity-10 hidden lg:block"
          viewBox="0 0 400 400"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Triangle 1 - large, top right */}
          <polygon points="400,0 400,250 150,250" fill="#f47b20" />
          {/* Triangle 2 - medium, offset */}
          <polygon points="350,150 350,400 50,400" fill="#c8102e" />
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

        {/* Desktop/Tablet: Grid layout with connector line and cards */}
        <div className="hidden sm:block relative mb-20">
          {/* Connector line - positioned behind circles, from center to center */}
          <div
            className="absolute hidden lg:block"
            style={{
              top: '64px',
              left: 'calc(12.5% + 32px)',
              right: 'calc(12.5% + 32px)',
              height: '2px',
              backgroundImage:
                'repeating-linear-gradient(90deg, #f47b20, #f47b20 20px, transparent 20px, transparent 40px)',
              opacity: 0.4,
              pointerEvents: 'none',
              zIndex: 5,
            }}
          />

          <ol className="grid gap-8 grid-cols-2 lg:grid-cols-4 list-decimal list-inside">
            {steps.map((step, i) => {
              const IconComponent = stepIcons[i]?.icon || Search;
              const isLastStep = i === steps.length - 1;
              const circleColor = isLastStep ? '#25d366' : '#c8102e';

              return (
                <Reveal key={step.number} delay={i * 100} yOffset={30}>
                  <li className="relative list-none">
                    {/* White card wrapper */}
                    <div
                      className="bg-white rounded-[16px] shadow-sm p-6 h-full flex flex-col items-center text-center"
                      style={{
                        minHeight: '340px',
                      }}
                    >
                      {/* Circle with icon and number badge */}
                      <div className="mb-6 flex justify-center">
                        <div className="relative inline-flex">
                          {/* Number badge - solid orange background, opaque */}
                          <div
                            className="absolute -top-3 -right-3 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white z-20"
                            style={{ backgroundColor: '#f47b20' }}
                            aria-hidden="true"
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
                              zIndex: 15,
                            }}
                          />
                        </div>
                      </div>

                      {/* Step title */}
                      <h3 className="mb-3 text-lg font-bold text-bonita-ink">{step.title}</h3>

                      {/* Step description */}
                      <p className="text-[15px] md:text-base text-[#4a4a4a] leading-relaxed flex-grow">
                        {step.description}
                      </p>

                      {/* Semantic step counter for screen readers */}
                      <span className="sr-only">
                        Passo {step.number} de {steps.length}
                      </span>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>

        {/* Mobile: Vertical timeline */}
        <div className="sm:hidden relative mb-20">
          {/* Vertical connector line on the left */}
          <div
            className="absolute left-7 top-0 bottom-0 w-0.5"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #f47b20, #f47b20 20px, transparent 20px, transparent 40px)',
              opacity: 0.4,
              zIndex: 5,
              pointerEvents: 'none',
            }}
          />

          <ol className="space-y-6 list-decimal list-inside">
            {steps.map((step, i) => {
              const IconComponent = stepIcons[i]?.icon || Search;
              const isLastStep = i === steps.length - 1;
              const circleColor = isLastStep ? '#25d366' : '#c8102e';

              return (
                <Reveal key={step.number} delay={i * 100} yOffset={30}>
                  <li className="relative list-none">
                    <div className="flex gap-4">
                      {/* Circle with icon and number badge */}
                      <div className="relative flex-shrink-0">
                        <div
                          className="relative w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg"
                          style={{ backgroundColor: circleColor, zIndex: 10 }}
                        >
                          <IconComponent size={24} strokeWidth={1.5} aria-hidden="true" />
                        </div>

                        {/* Number badge - solid orange background */}
                        <div
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: '#f47b20', zIndex: 20 }}
                          aria-hidden="true"
                        >
                          {step.number}
                        </div>

                        {/* Cream ring to "cut" connector line */}
                        <div
                          className="absolute inset-0 rounded-full"
                          style={{
                            border: '4px solid #f6efe4',
                            pointerEvents: 'none',
                            zIndex: 15,
                          }}
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pt-1">
                        <h3 className="text-base font-bold text-bonita-ink mb-1">{step.title}</h3>
                        <p className="text-sm text-[#4a4a4a] leading-relaxed">{step.description}</p>

                        {/* Semantic step counter for screen readers */}
                        <span className="sr-only">
                          Passo {step.number} de {steps.length}
                        </span>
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
              {/* Primary: WhatsApp - full width on mobile */}
              <a
                href="https://wa.me/5571986125301"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3 font-semibold text-white transition-all duration-200 min-h-12 hover:shadow-lg active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#c8102e] w-full sm:w-auto"
                style={{ backgroundColor: '#c8102e' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#a30825')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#c8102e')}
              >
                <MessageCircle size={20} aria-hidden="true" />
                Pedir no WhatsApp
              </a>

              {/* Secondary: View products - full width on mobile */}
              <a
                href="#categorias"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3 font-semibold transition-all duration-200 min-h-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0f8b7d] w-full sm:w-auto"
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
