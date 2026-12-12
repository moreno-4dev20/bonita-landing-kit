'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  once?: boolean;
}

/**
 * Componente de reveal por scroll - elementos entram com fade + translateY
 * Dispara UMA vez ao entrar na viewport
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  yOffset = 20,
  once = true,
}: RevealProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setVisible(true);
            if (once) observer.disconnect();
          }, delay);
        }
      },
      {
        threshold: 0.1,
        rootMargin: `0px 0px ${yOffset}px 0px`,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [yOffset, once, delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-[var(--anim-entry)] ease-[var(--ease-out)] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[var(--anim-y-entry)]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
