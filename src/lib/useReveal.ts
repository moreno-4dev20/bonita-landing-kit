'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Hook para reveal por scroll - elementos entram com fade + translateY
 * Usa IntersectionObserver para disparar UMA vez ao entrar na viewport
 */
export function useReveal(
  delay = 0,
  yOffset = 20,
  once = true
): {
  ref: React.RefObject<HTMLElement>;
  visible: boolean;
} {
  const ref = useRef<HTMLElement>(null);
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

  return { ref, visible };
}
