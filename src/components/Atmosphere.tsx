import { useEffect, useRef } from 'react';
import { useMediaQuery, useReducedMotion } from '../hooks/useMediaQuery';

type Mote = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  frequency: number;
  color: string;
};

export function Atmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mobile = useMediaQuery('(max-width: 759px)');
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let previousTime = 0;
    let elapsed = 0;
    const motes: Mote[] = Array.from({ length: mobile ? 18 : 40 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.3 + Math.random() * 0.6,
      speed: 4 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
      frequency: 0.35 + Math.random() * 0.55,
      color: index % 3 === 0 ? '#d4b896' : '#f3efe6',
    }));

    const resize = () => {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (!nextWidth || !nextHeight) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(nextWidth * dpr);
      canvas.height = Math.round(nextHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const mote of motes) {
        mote.x *= nextWidth / (width || 1);
        mote.y *= nextHeight / (height || 1);
      }
      width = nextWidth;
      height = nextHeight;
    };

    const paint = (time: number) => {
      frame = 0;
      if (document.hidden) return;
      const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      elapsed += dt;
      context.clearRect(0, 0, width, height);
      for (const mote of motes) {
        const wave = elapsed * mote.frequency + mote.phase;
        mote.x += Math.sin(wave) * 5 * dt;
        mote.y -= mote.speed * dt;
        if (mote.x < -2) mote.x += width + 4;
        if (mote.x > width + 2) mote.x -= width + 4;
        if (mote.y < -2) mote.y += height + 4;
        context.globalAlpha = 0.135 + Math.sin(wave * 1.4 + mote.phase) * 0.085;
        context.fillStyle = mote.color;
        context.beginPath();
        context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(paint);
    };

    const updateVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
      } else if (!frame) {
        frame = requestAnimationFrame(paint);
      }
    };

    resize();
    updateVisibility();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [mobile, reduced]);

  return reduced ? null : <canvas className="atmosphere" ref={canvasRef} aria-hidden="true" />;
}
