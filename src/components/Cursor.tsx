import { useEffect, useRef } from 'react';
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery';

export function Cursor() {
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  const cursor = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const enabled = finePointer && !reduced;

  useEffect(() => {
    const element = cursor.current;
    const ringElement = ring.current;
    const dotElement = dot.current;
    if (!enabled || !element || !ringElement || !dotElement) return;

    const root = document.documentElement;
    let frame = 0;
    let x = 0;
    let y = 0;
    let ringX = 0;
    let ringY = 0;
    let visible = false;

    const render = () => {
      frame = 0;
      ringX += (x - ringX) * 0.23;
      ringY += (y - ringY) * 0.23;
      ringElement.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
      if (Math.hypot(x - ringX, y - ringY) > 0.12) frame = requestAnimationFrame(render);
    };
    const hide = () => {
      visible = false;
      element.classList.remove('is-visible', 'is-target');
      root.classList.remove('has-cursor');
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      dotElement.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (!visible) {
        visible = true;
        ringX = x;
        ringY = y;
        element.classList.add('is-visible');
        root.classList.add('has-cursor');
      }
      const target = event.target instanceof Element ? event.target.closest('a, button, [data-cursor]') : null;
      element.classList.toggle('is-target', Boolean(target && !target.matches(':disabled')));
      if (!frame) frame = requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      hide();
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div className="cursor" ref={cursor} aria-hidden="true">
      <div className="cursor-ring" ref={ring}><span /></div>
      <div className="cursor-dot" ref={dot}><span /></div>
    </div>
  );
}
