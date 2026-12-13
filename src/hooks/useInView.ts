import { useEffect, useRef } from 'react';
import { useReducedMotion } from './useMediaQuery';

export function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = ref.current;
    if (!section || reduced || !('IntersectionObserver' in window)) return;

    const pending = new Set(section.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reveal = (element: HTMLElement) => {
      element.classList.remove('will-reveal');
      element.classList.add('is-in');
      pending.delete(element);
      observer.unobserve(element);
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (entry.isIntersecting || entry.boundingClientRect.top <= 0) reveal(element);
      }
    }, { threshold: 0.15 });

    for (const element of pending) {
      if (element.getBoundingClientRect().top < window.innerHeight) {
        pending.delete(element);
        element.classList.add('is-in');
      } else {
        element.classList.add('will-reveal');
        observer.observe(element);
      }
    }

    const revealPassed = () => {
      for (const element of pending) {
        if (element.getBoundingClientRect().top <= window.innerHeight * 0.85) reveal(element);
      }
    };
    window.addEventListener('scroll', revealPassed, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', revealPassed);
      for (const element of pending) element.classList.remove('will-reveal');
    };
  }, [reduced]);

  return ref;
}
