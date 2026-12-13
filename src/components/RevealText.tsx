import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useReducedMotion } from '../hooks/useMediaQuery';

type RevealTextProps = {
  as: 'h1' | 'h2' | 'h3' | 'p';
  text: string;
  id?: string;
  className?: string;
  start?: boolean;
  accentFirst?: boolean;
  name?: boolean;
};

export function RevealText({
  as: Tag, text, id, className, start = true, accentFirst = false, name = false,
}: RevealTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [revealed, setRevealed] = useState(false);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !start || revealed || reduced) return;
    const inViewport = () => element.getBoundingClientRect().top < window.innerHeight;
    if (inViewport() || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting || entry.boundingClientRect.top <= 0) setRevealed(true);
    });
    const revealPassed = () => {
      if (inViewport()) setRevealed(true);
    };
    observer.observe(element);
    window.addEventListener('scroll', revealPassed, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', revealPassed);
    };
  }, [start, revealed, reduced]);

  let stagger = 0;
  const words = text.split(' ').map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className={accentFirst && index === 0 ? 'reveal-word reveal-accent' : 'reveal-word'} aria-hidden="true">
        {(name ? Array.from(word) : [word]).map((part, partIndex) => (
          <span className="reveal-unit" key={partIndex} data-glyph={part} style={{ '--reveal-delay': `${stagger++ * 45}ms` } as CSSProperties}>
            <span className="reveal-layout">{part}</span>
          </span>
        ))}
      </span>
    </Fragment>
  ));

  return (
    <Tag id={id} className={className} ref={ref} aria-label={Tag === 'p' ? undefined : text} data-text-reveal={reduced ? undefined : revealed ? 'visible' : 'pending'}>
      {Tag === 'p' && <span className="visually-hidden">{text}</span>}
      {name ? <>{words[0]}<em>{words.slice(1)}</em></> : words}
    </Tag>
  );
}
